"""RTSP / OpenCV frame grabber with reconnect support."""
import time
import threading
import queue
import cv2
from loguru import logger

from app.pipeline.config import settings


class FrameGrabber:
    def __init__(self, stream_url: str, name: str = "camera"):
        self.stream_url = stream_url
        self.name = name
        self._queue: queue.Queue = queue.Queue(maxsize=2)
        self._running = False
        self._thread: threading.Thread | None = None
        self._cap: cv2.VideoCapture | None = None
        self.frame_width = 0
        self.frame_height = 0
        self.state = "offline"
        self.reconnect_count = 0
        self._reconnect_delay = settings.pipeline_reconnect_delay_sec
        self._frames_captured = 0
        self._capture_started_at: float | None = None

    def start(self) -> bool:
        if self._running:
            return True
        self._running = True
        self.state = "connecting"
        self._thread = threading.Thread(target=self._loop, daemon=True, name=f"grabber-{self.name}")
        self._thread.start()
        return True

    def _open_capture(self) -> bool:
        if self._cap:
            self._cap.release()

        url = self.stream_url
        # Local HLS manifest from stream gateway (test pattern / fallback)
        if url and (url.endswith('.m3u8') or url.replace('\\', '/').endswith('.m3u8')):
            self._cap = cv2.VideoCapture(url, cv2.CAP_FFMPEG)
        else:
            self._cap = cv2.VideoCapture(url, cv2.CAP_FFMPEG)
            if not self._cap.isOpened():
                self._cap = cv2.VideoCapture(url)
        if self._cap.isOpened():
            self.frame_width = int(self._cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 1280)
            self.frame_height = int(self._cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 720)
            self.state = "live"
            return True
        self.state = "failed"
        return False

    def _loop(self):
        while self._running:
            if not self._cap or not self._cap.isOpened():
                if not self._open_capture():
                    self.state = "reconnecting"
                    self.reconnect_count += 1
                    time.sleep(self._reconnect_delay)
                    continue

            ret, frame = self._cap.read()
            if not ret or frame is None:
                self.state = "reconnecting"
                self.reconnect_count += 1
                time.sleep(self._reconnect_delay)
                self._open_capture()
                continue

            self.state = "live"
            self._frames_captured += 1
            if self._capture_started_at is None:
                self._capture_started_at = time.perf_counter()
            if self._queue.full():
                try:
                    self._queue.get_nowait()
                except queue.Empty:
                    pass
            self._queue.put(frame)

    def get_frame(self, timeout: float = 1.0):
        try:
            return self._queue.get(timeout=timeout)
        except queue.Empty:
            return None

    def capture_stats(self) -> dict:
        elapsed = 0.0
        if self._capture_started_at:
            elapsed = max(time.perf_counter() - self._capture_started_at, 0.001)
        return {
            "frames_captured": self._frames_captured,
            "capture_fps_estimate": round(self._frames_captured / elapsed, 1) if elapsed > 0 else 0.0,
            "reconnect_count": self.reconnect_count,
            "state": self.state,
        }

    def stop(self):
        self._running = False
        if self._thread:
            self._thread.join(timeout=3)
        if self._cap:
            self._cap.release()
        self.state = "offline"
        logger.info(f"Frame grabber stopped: {self.name}")
