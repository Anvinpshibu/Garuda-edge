"""Detection postprocessing and confidence filtering."""
from typing import Any
from app.pipeline.config import (
    COCO_TO_TARGET,
    TARGET_SEVERITY,
    TARGET_TO_DETECTION_TYPE,
    SUPPORTED_TARGETS,
    settings,
)


def filter_by_confidence(detections: list[dict], threshold: float | None = None) -> list[dict]:
    thresh = threshold if threshold is not None else settings.confidence_threshold
    return [d for d in detections if d.get("confidence", 0) >= thresh]


def map_class_to_target(class_id: int, class_name: str) -> str | None:
    if class_id in COCO_TO_TARGET:
        return COCO_TO_TARGET[class_id]
    name = (class_name or "").lower()
    if name in SUPPORTED_TARGETS:
        return name
    return None


def to_bounding_box(xyxy: list[float], label: str, confidence: float) -> dict:
    x1, y1, x2, y2 = xyxy
    return {
        "x": round(x1, 1),
        "y": round(y1, 1),
        "width": round(x2 - x1, 1),
        "height": round(y2 - y1, 1),
        "label": label,
        "confidence": round(confidence, 3),
    }


def postprocess_yolo_results(results, frame_width: int, frame_height: int) -> list[dict]:
    """Convert ultralytics Results to normalized detection list."""
    detections = []

    if results is None:
        return detections

    for result in results:
        boxes = getattr(result, "boxes", None)
        if boxes is None:
            continue
        for box in boxes:
            cls_id = int(box.cls[0].item()) if hasattr(box, "cls") else -1
            conf = float(box.conf[0].item()) if hasattr(box, "conf") else 0.0
            names = result.names or {}
            class_name = names.get(cls_id, str(cls_id))
            target = map_class_to_target(cls_id, class_name)
            if not target:
                continue
            xyxy = box.xyxy[0].tolist()
            detections.append({
                **to_bounding_box(xyxy, target, conf),
                "detection_type": TARGET_TO_DETECTION_TYPE.get(target, "intrusion"),
                "severity": TARGET_SEVERITY.get(target, "medium"),
            })

    return filter_by_confidence(detections)


def build_overlay_metadata(detections: list[dict], frame_width: int, frame_height: int, metrics: dict) -> dict:
    counts: dict[str, int] = {}
    for d in detections:
        counts[d["label"]] = counts.get(d["label"], 0) + 1

    return {
        "frame_width": frame_width,
        "frame_height": frame_height,
        "boxes": detections,
        "counts": counts,
        "inference_fps": metrics.get("inference_fps", 0),
        "latency_ms": metrics.get("latency_ms", 0),
        "model": metrics.get("model", settings.model_path),
        "pipeline_id": settings.pipeline_id,
    }
