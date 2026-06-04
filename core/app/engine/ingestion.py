import cv2
from loguru import logger
import threading
import queue
import time

class VideoIngestor:
    """
    Handles hardware-accelerated video ingestion using GStreamer on Jetson.
    """
    def __init__(self, stream_url: str, name: str = "default"):
        self.stream_url = stream_url
        self.name = name
        self.frame_queue = queue.Queue(maxsize=30)
        self.running = False
        self.cap = None
        self.thread = None

    def _get_gstreamer_pipeline(self):
        # Optimized pipeline for Jetson Nano
        # Using nvv4l2decoder for HW acceleration
        return (
            f"rtspsrc location={self.stream_url} latency=0 ! "
            "rtph264depay ! h264parse ! nvv4l2decoder ! "
            "nvvidconv ! video/x-raw, format=BGRx ! videoconvert ! "
            "video/x-raw, format=BGR ! appsink drop=true sync=false"
        )

    def start(self):
        if self.running:
            return
        
        self.running = True
        # On non-jetson devices, this will fallback to standard OpenCV RTSP
        # In a real scenario, we'd detect the platform
        pipeline = self._get_gstreamer_pipeline()
        logger.info(f"Starting ingestion for {self.name} with pipeline: {pipeline}")
        
        self.cap = cv2.VideoCapture(pipeline, cv2.CAP_GSTREAMER)
        if not self.cap.isOpened():
            logger.warning("GStreamer pipeline failed. Falling back to standard capture.")
            self.cap = cv2.VideoCapture(self.stream_url)

        self.thread = threading.Thread(target=self._capture_loop, daemon=True)
        self.thread.start()

    def _capture_loop(self):
        while self.running:
            ret, frame = self.cap.read()
            if not ret:
                logger.error(f"Failed to read frame from {self.name}. Reconnecting...")
                time.sleep(2)
                self.cap.open(self.stream_url)
                continue

            if not self.frame_queue.full():
                self.frame_queue.put(frame)
            else:
                # Drop oldest frame if queue is full (real-time processing)
                try:
                    self.frame_queue.get_nowait()
                    self.frame_queue.put(frame)
                except queue.Empty:
                    pass

    def stop(self):
        self.running = False
        if self.thread:
            self.thread.join()
        if self.cap:
            self.cap.release()
        logger.info(f"Stopped ingestion for {self.name}")

    def get_frame(self):
        try:
            return self.frame_queue.get(timeout=1.0)
        except queue.Empty:
            return None
