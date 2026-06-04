"""Pipeline metrics — FPS, latency, detection counts, and health scoring."""
from __future__ import annotations

import time
from collections import deque


class MetricsTracker:
    def __init__(self, window: int = 30):
        self._window = window
        self._inference_latencies: deque[float] = deque(maxlen=window)
        self._inference_times: deque[float] = deque(maxlen=window)
        self._capture_times: deque[float] = deque(maxlen=window)
        self._total_frames = 0
        self._total_inferences = 0
        self._total_detections = 0
        self._started_at = time.time()
        self._last_frame_at: float | None = None
        self._last_inference_at: float | None = None

    def record_capture(self):
        now = time.perf_counter()
        self._capture_times.append(now)
        self._last_frame_at = time.time()
        self._total_frames += 1

    def record_inference(self, latency_ms: float, detection_count: int):
        now = time.perf_counter()
        self._inference_latencies.append(latency_ms)
        self._inference_times.append(now)
        self._last_inference_at = time.time()
        self._total_inferences += 1
        self._total_detections += detection_count

    @staticmethod
    def _fps_from_times(times: deque[float]) -> float:
        if len(times) < 2:
            return 0.0
        elapsed = times[-1] - times[0]
        if elapsed <= 0:
            return 0.0
        return round((len(times) - 1) / elapsed, 1)

    @property
    def capture_fps(self) -> float:
        return self._fps_from_times(self._capture_times)

    @property
    def inference_fps(self) -> float:
        return self._fps_from_times(self._inference_times)

    @property
    def latency_ms(self) -> float:
        if not self._inference_latencies:
            return 0.0
        return round(sum(self._inference_latencies) / len(self._inference_latencies), 1)

    @property
    def latency_p95_ms(self) -> float:
        if not self._inference_latencies:
            return 0.0
        sorted_vals = sorted(self._inference_latencies)
        idx = min(len(sorted_vals) - 1, int(len(sorted_vals) * 0.95))
        return round(sorted_vals[idx], 1)

    def health_score(self, grabber_state: str, pipeline_state: str) -> str:
        if pipeline_state in ("offline", "failed", "stopping"):
            return "critical"
        if grabber_state in ("offline", "failed"):
            return "critical"
        if grabber_state == "reconnecting" or pipeline_state == "reconnecting":
            return "degraded"
        if self.inference_fps <= 0 and self._total_inferences > 5:
            return "degraded"
        if self.latency_ms > 500:
            return "degraded"
        return "healthy"

    def to_dict(self, grabber_state: str = "offline", pipeline_state: str = "offline") -> dict:
        return {
            "capture_fps": self.capture_fps,
            "inference_fps": self.inference_fps,
            "latency_ms": self.latency_ms,
            "latency_p95_ms": self.latency_p95_ms,
            "total_frames": self._total_frames,
            "total_inferences": self._total_inferences,
            "total_detections": self._total_detections,
            "uptime_sec": round(time.time() - self._started_at, 1),
            "last_frame_at": self._last_frame_at,
            "last_inference_at": self._last_inference_at,
            "health": self.health_score(grabber_state, pipeline_state),
        }
