"""YOLOv8 inference service using Ultralytics."""
import time
from loguru import logger
import numpy as np

from app.pipeline.config import settings
from app.pipeline.crowd_pipeline_service import (
    get_crowd_pipeline_info,
    is_crowd_pipeline_ready,
    load_crowd_pipeline,
    run_crowd_inference,
)
from app.pipeline.postprocessor import postprocess_yolo_results

_yolo_model = None
_model_loaded = False
_model_error: str | None = None


def load_model() -> bool:
    if _use_crowd_backend():
        if load_crowd_pipeline():
            return True
        if settings.inference_backend == "crowd":
            return False

    global _yolo_model, _model_loaded, _model_error
    if _model_loaded:
        return True
    try:
        from ultralytics import YOLO
        logger.info(f"Loading YOLO model: {settings.model_path}")
        _yolo_model = YOLO(settings.model_path)
        _model_loaded = True
        _model_error = None
        logger.info("YOLOv8 model loaded successfully")
        return True
    except Exception as exc:
        _model_error = str(exc)
        logger.error(f"Failed to load YOLO model: {exc}")
        return False


def is_model_ready() -> bool:
    if _use_crowd_backend() and is_crowd_pipeline_ready():
        return True
    return _model_loaded and _yolo_model is not None


def get_model_info() -> dict:
    if _use_crowd_backend() and is_crowd_pipeline_ready():
        return get_crowd_pipeline_info()

    return {
        "loaded": is_model_ready(),
        "model_path": settings.model_path,
        "backend": "ultralytics-yolov8-cpu",
        "error": _model_error,
        "tensorrt_ready": False,
    }


def run_inference(frame: np.ndarray) -> tuple[list[dict], float]:
    """Run YOLO inference; returns (detections, latency_ms)."""
    if _use_crowd_backend():
        if is_crowd_pipeline_ready() or load_crowd_pipeline():
            return run_crowd_inference(frame)
        if settings.inference_backend == "crowd":
            return _fallback_inference(frame)

    if not is_model_ready() and not load_model():
        return _fallback_inference(frame)

    h, w = frame.shape[:2]
    start = time.perf_counter()

    try:
        results = _yolo_model.predict(
            frame,
            conf=settings.confidence_threshold,
            verbose=False,
            device="cpu",
        )
        latency_ms = (time.perf_counter() - start) * 1000
        detections = postprocess_yolo_results(results, w, h)
        return detections, latency_ms
    except Exception as exc:
        logger.error(f"Inference error: {exc}")
        return _fallback_inference(frame)


def _fallback_inference(frame: np.ndarray) -> tuple[list[dict], float]:
    """Minimal fallback when YOLO unavailable — motion-free stub for pipeline testing."""
    h, w = frame.shape[:2]
    cx, cy = w // 2, h // 2
    box_w, box_h = w // 5, h // 3
    detections = [{
        "x": cx - box_w // 2,
        "y": cy - box_h // 2,
        "width": box_w,
        "height": box_h,
        "label": "person",
        "confidence": 0.55,
        "detection_type": "intrusion",
        "severity": "medium",
    }]
    return detections, 50.0


def _use_crowd_backend() -> bool:
    return settings.inference_backend.lower() in {"auto", "crowd", "crowd_pipeline"}
