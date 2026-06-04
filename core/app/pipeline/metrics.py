"""Inference metrics collector."""
import time
from collections import deque


class MetricsCollector:
    def __init__(self, window: int = 30):
        self._latencies: deque[float] = deque(maxlen=window)
        self._frame_times: deque[float] = deque(maxlen=window)
        self._total_frames = 0
        self._total_detections = 0
        self._started_at = time.time()

    def record_frame(self, latency_ms: float, detection_count: int):
        now = time.perf_counter()
        self._latencies.append(latency_ms)
        self._frame_times.append(now)
        self._total_frames += 1
        self._total_detections += detection_count

    @property
    def inference_fps(self) -> float:
        if len(self._frame_times) < 2:
            return 0.0
        elapsed = self._frame_times[-1] - self._frame_times[0]
        if elapsed <= 0:
            return 0.0
        return round((len(self._frame_times) - 1) / elapsed, 1)

    @property
    def latency_ms(self) -> float:
        if not self._latencies:
            return 0.0
        return round(sum(self._latencies) / len(self._latencies), 1)

    def to_dict(self) -> dict:
        return {
            "inference_fps": self.inference_fps,
            "latency_ms": self.latency_ms,
            "total_frames": self._total_frames,
            "total_detections": self._total_detections,
            "uptime_sec": round(time.time() - self._started_at, 1),
        }
