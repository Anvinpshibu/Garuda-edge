"""Per-camera inference session — backward-compatible alias for CameraSession."""
from app.pipeline.session_manager import CameraSession

InferenceSession = CameraSession

__all__ = ["InferenceSession", "CameraSession"]
