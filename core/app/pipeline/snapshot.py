"""Snapshot generation from detection frames."""
import os
import time
import cv2
from loguru import logger
from app.pipeline.config import settings


def ensure_snapshot_dir():
    os.makedirs(settings.snapshot_dir, exist_ok=True)


def save_snapshot(frame, camera_id: str) -> str | None:
    if frame is None:
        return None
    ensure_snapshot_dir()
    filename = f"{camera_id}_{int(time.time() * 1000)}.jpg"
    path = os.path.join(settings.snapshot_dir, filename)
    try:
        cv2.imwrite(path, frame)
        return f"/inference/snapshots/{filename}"
    except Exception as exc:
        logger.error(f"Snapshot save failed: {exc}")
        return None


def draw_boxes(frame, boxes: list[dict]) -> "cv2.Mat":
    annotated = frame.copy()
    for box in boxes:
        x, y = int(box["x"]), int(box["y"])
        w, h = int(box["width"]), int(box["height"])
        label = f"{box['label']} {box['confidence']:.2f}"
        cv2.rectangle(annotated, (x, y), (x + w, y + h), (0, 140, 255), 2)
        cv2.putText(annotated, label, (x, max(y - 6, 12)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 140, 255), 1)
    return annotated
