"""Adapter for the external dristi crowd_pipeline package."""
from __future__ import annotations

import sys
import time
from pathlib import Path
from typing import Any

import numpy as np
from loguru import logger

from app.pipeline.config import settings

_pipeline = None
_loaded = False
_load_status: dict[str, Any] = {}
_error: str | None = None
_last_analysis: dict[str, Any] | None = None


def load_crowd_pipeline(camera_id: str | None = None) -> bool:
    """Load the external CrowdPipeline once and keep it hot for frame inference."""
    global _pipeline, _loaded, _load_status, _error
    if _loaded and _pipeline is not None:
        return True

    try:
        pipeline_path = Path(settings.crowd_pipeline_path).expanduser().resolve()
        if not pipeline_path.exists():
            raise FileNotFoundError(f"Crowd pipeline path not found: {pipeline_path}")

        path_str = str(pipeline_path)
        if path_str not in sys.path:
            sys.path.insert(0, path_str)

        from core import CrowdPipeline

        logger.info(f"Loading Garuda CrowdPipeline from {pipeline_path}")
        pipeline = CrowdPipeline()
        _load_status = pipeline.prepare(
            enable_gender=settings.crowd_enable_gender,
            enable_density=settings.crowd_enable_density,
            enable_shoplifting=settings.crowd_enable_shoplifting,
            enable_pose=settings.crowd_enable_pose,
            enable_objects=settings.crowd_enable_objects,
            enable_reid=settings.crowd_enable_reid,
            enable_vehicle=settings.crowd_enable_vehicle,
            enable_ppe=settings.crowd_enable_ppe,
            enable_smoking=settings.crowd_enable_smoking,
            enable_unauthorized_access=settings.crowd_enable_unauthorized_access,
            enable_active_learning=settings.crowd_enable_active_learning,
            camera_id=camera_id or settings.edge_node_id,
        )
        if not settings.crowd_enable_tracking:
            _patch_headcount_predict_mode(pipeline)
            _load_status["tracking"] = False
        _pipeline = pipeline
        _loaded = True
        _error = None
        logger.info(f"Garuda CrowdPipeline loaded: {_load_status}")
        return True
    except Exception as exc:
        _pipeline = None
        _loaded = False
        _error = str(exc)
        logger.error(f"Failed to load Garuda CrowdPipeline: {exc}")
        return False


def is_crowd_pipeline_ready() -> bool:
    return _loaded and _pipeline is not None


def get_crowd_pipeline_info() -> dict:
    return {
        "loaded": is_crowd_pipeline_ready(),
        "model_path": settings.crowd_pipeline_path,
        "backend": "garuda-crowd-pipeline",
        "error": _error,
        "modules": _load_status,
        "last_analysis": _last_analysis,
        "tensorrt_ready": False,
    }


def run_crowd_inference(frame: np.ndarray) -> tuple[list[dict], float]:
    """Run CrowdPipeline inference and return edge-compatible detections."""
    global _last_analysis
    if not is_crowd_pipeline_ready() and not load_crowd_pipeline():
        return [], 0.0

    start = time.perf_counter()
    try:
        result = _pipeline.analyze(frame)
        latency_ms = float(getattr(result, "latency_ms", 0.0)) or (time.perf_counter() - start) * 1000
        detections = _result_to_detections(result)
        _last_analysis = _analysis_summary(result, detections)
        return detections, latency_ms
    except Exception as exc:
        logger.error(f"CrowdPipeline inference error: {exc}")
        return [], (time.perf_counter() - start) * 1000


def _result_to_detections(result) -> list[dict]:
    detections: list[dict] = []

    for track_id, bbox in getattr(result, "person_bboxes", {}).items():
        detections.append(_bbox_detection(bbox, "person", 0.9, "intrusion", "medium", track_id=track_id))

    if getattr(result, "object_detections", None):
        for hit in result.object_detections.detections:
            label = _normalize_label(hit.class_name)
            detections.append(
                _bbox_detection(
                    hit.bbox,
                    label,
                    hit.confidence,
                    _detection_type_for_label(label),
                    _severity_for_label(label),
                    class_id=hit.class_id,
                    source="objects",
                )
            )

    if getattr(result, "vehicle_result", None):
        for vehicle in result.vehicle_result.vehicles:
            severity = "high" if getattr(vehicle, "overstay", False) else "medium"
            detections.append(
                _bbox_detection(
                    vehicle.bbox,
                    "vehicle",
                    getattr(vehicle, "confidence", 0.8),
                    "intrusion",
                    severity,
                    track_id=getattr(vehicle, "track_id", None),
                    source="vehicle",
                )
            )

    if getattr(result, "ppe_results", None):
        for ppe in result.ppe_results:
            if ppe.compliant:
                continue
            bbox = result.person_bboxes.get(ppe.track_id)
            if bbox:
                detections.append(
                    _bbox_detection(
                        bbox,
                        "helmet",
                        ppe.confidence or 0.75,
                        "ppe",
                        "high",
                        track_id=ppe.track_id,
                        missing=ppe.missing,
                        source="ppe",
                    )
                )

    if getattr(result, "smoking_results", None):
        for smoking in result.smoking_results:
            if not getattr(smoking, "is_smoking", False):
                continue
            bbox = result.person_bboxes.get(smoking.track_id)
            if bbox:
                detections.append(
                    _bbox_detection(
                        bbox,
                        "smoke",
                        smoking.confidence,
                        "smoking",
                        "critical",
                        track_id=smoking.track_id,
                        source="smoking",
                    )
                )

    if getattr(result, "unauthorized_access_results", None):
        for access in result.unauthorized_access_results:
            if not getattr(access, "in_zone", False):
                continue
            bbox = result.person_bboxes.get(access.track_id)
            if bbox:
                detections.append(
                    _bbox_detection(
                        bbox,
                        "person",
                        0.95,
                        "intrusion",
                        "critical",
                        track_id=access.track_id,
                        zone=getattr(access, "zone_name", None),
                        source="unauthorized_access",
                    )
                )

    return _dedupe_detections(detections)


def _bbox_detection(bbox, label: str, confidence: float, detection_type: str, severity: str, **metadata) -> dict:
    x1, y1, x2, y2 = [float(v) for v in bbox]
    return {
        "x": round(x1, 1),
        "y": round(y1, 1),
        "width": round(max(0.0, x2 - x1), 1),
        "height": round(max(0.0, y2 - y1), 1),
        "label": label,
        "confidence": round(float(confidence or 0.0), 3),
        "detection_type": detection_type,
        "severity": severity,
        "metadata": {k: v for k, v in metadata.items() if v is not None},
    }


def _normalize_label(label: str) -> str:
    name = (label or "object").strip().lower().replace(" ", "_")
    if name in {"car", "truck", "bus", "motorcycle", "bicycle"}:
        return "vehicle"
    if name in {"cigarette", "smoking", "smoke"}:
        return "smoke"
    if name in {"hardhat", "helmet", "safety_helmet"}:
        return "helmet"
    return name


def _detection_type_for_label(label: str) -> str:
    if label == "smoke":
        return "smoking"
    if label == "helmet":
        return "ppe"
    return "intrusion"


def _severity_for_label(label: str) -> str:
    if label == "smoke":
        return "critical"
    if label == "vehicle":
        return "high"
    if label == "helmet":
        return "low"
    return "medium"


def _dedupe_detections(detections: list[dict]) -> list[dict]:
    seen: set[tuple] = set()
    unique: list[dict] = []
    for det in detections:
        key = (
            det["label"],
            det.get("detection_type"),
            round(det["x"] / 8),
            round(det["y"] / 8),
            round(det["width"] / 8),
            round(det["height"] / 8),
        )
        if key in seen:
            continue
        seen.add(key)
        unique.append(det)
    return unique


def _analysis_summary(result, detections: list[dict]) -> dict:
    density = getattr(result, "density", None)
    return {
        "frame_idx": getattr(result, "frame_idx", None),
        "headcount": getattr(result, "headcount", 0),
        "density": density.to_dict() if density and hasattr(density, "to_dict") else None,
        "events": [getattr(event, "event_type", str(event)) for event in getattr(result, "events", [])],
        "detections": len(detections),
        "latency_ms": round(float(getattr(result, "latency_ms", 0.0)), 1),
    }


def _patch_headcount_predict_mode(pipeline) -> None:
    """Avoid Ultralytics ByteTrack hangs by using plain person detection for headcount."""
    detector = getattr(pipeline, "headcount_detector", None)
    model = getattr(detector, "_model", None)
    if detector is None or model is None:
        return

    try:
        from core.headcount_detector import HeadcountResult
        from core.config import YOLO_CONFIDENCE_THRESHOLD, YOLO_IOU_THRESHOLD, YOLO_PERSON_CLASS_ID
    except Exception as exc:
        logger.warning(f"Unable to install predict-mode headcount fallback: {exc}")
        return

    def analyze_predict(frame_bgr: np.ndarray, frame_idx: int = 0):
        try:
            results = model.predict(
                source=frame_bgr,
                classes=[YOLO_PERSON_CLASS_ID],
                conf=YOLO_CONFIDENCE_THRESHOLD,
                iou=YOLO_IOU_THRESHOLD,
                verbose=False,
            )
            person_bboxes = {}
            confidences = {}
            if results and results[0].boxes is not None:
                boxes = results[0].boxes
                xyxy_coords = boxes.xyxy.cpu().numpy()
                conf_scores = boxes.conf.cpu().numpy()
                for idx, (xyxy, conf) in enumerate(zip(xyxy_coords, conf_scores), start=1):
                    person_bboxes[idx] = tuple(int(v) for v in xyxy)
                    confidences[idx] = float(conf)

            headcount = len(person_bboxes)
            previous = getattr(detector, "_prev_count", 0)
            detector._prev_count = headcount
            detector._peak_count = max(getattr(detector, "_peak_count", 0), headcount)
            if hasattr(detector, "_count_history"):
                detector._count_history.append(headcount)
                avg = sum(detector._count_history) / len(detector._count_history)
            else:
                avg = float(headcount)

            return HeadcountResult(
                headcount=headcount,
                person_bboxes=person_bboxes,
                confidences=confidences,
                frame_idx=frame_idx,
                delta=headcount - previous,
                avg_headcount=avg,
            )
        except Exception as exc:
            logger.error(f"Predict-mode headcount error: {exc}")
            return HeadcountResult(headcount=0, person_bboxes={}, confidences={}, frame_idx=frame_idx)

    detector.analyze = analyze_predict
    logger.info("CrowdPipeline headcount patched to predict mode (tracking disabled)")
