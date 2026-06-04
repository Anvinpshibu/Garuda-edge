"""Frame preprocessing for YOLOv8."""
import cv2
import numpy as np


def preprocess_frame(frame: np.ndarray, target_size: int = 640) -> tuple[np.ndarray, float, float]:
    """Resize frame preserving aspect ratio; return scale factors."""
    h, w = frame.shape[:2]
    scale = min(target_size / w, target_size / h)
    new_w, new_h = int(w * scale), int(h * scale)
    resized = cv2.resize(frame, (new_w, new_h), interpolation=cv2.INTER_LINEAR)
    return resized, w / new_w, h / new_h


def normalize_frame(frame: np.ndarray) -> np.ndarray:
    return frame.astype(np.float32) / 255.0
