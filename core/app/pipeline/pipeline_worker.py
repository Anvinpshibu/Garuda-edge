"""Async inference loop worker — YOLO + analytics + ingestion per camera."""
from __future__ import annotations

import asyncio
import time
from loguru import logger

from app.pipeline.config import settings
from app.pipeline.frame_grabber import FrameGrabber
from app.pipeline.metrics_tracker import MetricsTracker
from app.pipeline.pipeline_registry import CameraConfig, PipelineRecord, PipelineState
from app.pipeline.reconnect_manager import ReconnectManager
from app.pipeline.snapshot import draw_boxes, save_snapshot
from app.pipeline.yolo_service import get_model_info, load_model, run_inference
from app.services.alert_sender import AlertSender
from app.services.analytics_engine import AnalyticsEngine
from app.services.event_sender import EventSender
from app.services.payload_builders import (
    build_detection_event,
    build_intrusion_alert,
    build_ppe_alert,
    build_smoke_alert,
)


class PipelineWorker:
    """Runs the continuous frame → inference → ingestion loop for one camera."""

    def __init__(
        self,
        config: CameraConfig,
        record: PipelineRecord,
        grabber: FrameGrabber,
        reconnect: ReconnectManager,
    ):
        self.config = config
        self.record = record
        self.grabber = grabber
        self.reconnect = reconnect
        self.metrics = MetricsTracker()
        self.analytics = AnalyticsEngine()
        self.events = EventSender()
        self.alerts = AlertSender()
        self._task: asyncio.Task | None = None
        self._running = False
        self._last_detection_at: dict[str, float] = {}

    @property
    def inference_interval_sec(self) -> float:
        if self.config.target_fps and self.config.target_fps > 0:
            return 1.0 / self.config.target_fps
        interval_ms = self.config.inference_interval_ms or settings.inference_interval_ms
        return interval_ms / 1000.0

    @property
    def detection_cooldown_sec(self) -> float:
        return self.config.detection_cooldown_sec or settings.detection_cooldown_sec

    def _scope(self) -> tuple[str, str, str]:
        return (
            self.config.organization_id or settings.organization_id,
            self.config.branch_id or settings.branch_id,
            self.config.edge_node_id or settings.edge_node_id,
        )

    async def start(self):
        if self._running:
            return
        load_model()
        self.grabber.start()
        self._running = True
        self.record.state = PipelineState.CONNECTING
        self._task = asyncio.create_task(self._loop(), name=f"worker-{self.config.camera_id}")
        logger.info(f"Pipeline worker started: {self.config.camera_id}")

    async def stop(self):
        self._running = False
        self.record.state = PipelineState.STOPPING
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
            self._task = None
        self.grabber.stop()
        self.record.state = PipelineState.OFFLINE

    async def _loop(self):
        interval = self.inference_interval_sec
        while self._running:
            frame = self.grabber.get_frame(timeout=2.0)
            grabber_state = self.grabber.state

            self.record.grabber_state = grabber_state
            self.record.reconnect_count = self.grabber.reconnect_count
            self.record.state = self.reconnect.state_for_grabber(grabber_state, self.config.camera_id)

            if frame is None:
                if self.reconnect.should_restart_pipeline(
                    self.config.camera_id, grabber_state, self.record.last_frame_at
                ):
                    self.record.last_error = "Stream stalled — awaiting manager restart"
                    self.record.state = PipelineState.FAILED
                await asyncio.sleep(0.5)
                continue

            self.reconnect.mark_live(self.config.camera_id)
            self.metrics.record_capture()
            self.record.last_frame_at = time.time()
            self.record.state = PipelineState.LIVE

            h, w = frame.shape[:2]
            detections, latency_ms = run_inference(frame)
            self.metrics.record_inference(latency_ms, len(detections))
            self.record.last_inference_at = time.time()
            self.record.metrics = self.metrics.to_dict(grabber_state, self.record.state.value)

            runtime_metrics = {
                **self.metrics.to_dict(grabber_state, self.record.state.value),
                "model": settings.model_path,
                "frame_latency_ms": latency_ms,
            }
            model_info = get_model_info()
            analytics = self.analytics.analyze_detections(
                detections,
                crowd_analysis=model_info.get("last_analysis"),
            )

            periodic_events = self.analytics.build_periodic_events(
                camera_id=self.config.camera_id,
                analytics=analytics,
                runtime_metrics=runtime_metrics,
                grabber_state=grabber_state,
            )
            if periodic_events:
                await self.events.send_many(periodic_events)

            await self._emit_detections(frame, detections, w, h, latency_ms)
            await asyncio.sleep(interval)

    async def _emit_detections(self, frame, detections, w, h, latency_ms):
        now = time.time()
        org, branch, edge = self._scope()

        for det in detections:
            label = det["label"]
            dedupe_key = f"{label}:{det.get('detection_type', 'generic')}"
            last = self._last_detection_at.get(dedupe_key, 0)
            if now - last < self.detection_cooldown_sec:
                continue
            self._last_detection_at[dedupe_key] = now

            bbox = [{
                "x": det["x"], "y": det["y"],
                "width": det["width"], "height": det["height"],
                "label": det["label"], "confidence": det["confidence"],
            }]

            snapshot_path = save_snapshot(draw_boxes(frame, [det]), self.config.camera_id)
            if not snapshot_path:
                continue

            detection_event = build_detection_event(
                organization_id=org,
                branch_id=branch,
                edge_node_id=edge,
                camera_id=self.config.camera_id,
                detection_type=det.get("detection_type", "intrusion"),
                label=label,
                confidence=det["confidence"],
                severity=det.get("severity", "medium"),
                bounding_boxes=bbox,
                snapshot_path=snapshot_path,
                camera_name=self.config.camera_name,
                location=self.config.location,
                latency_ms=latency_ms,
                frame_width=w,
                frame_height=h,
                pipeline_id=settings.pipeline_id,
            )
            await self.events.send(detection_event)

            alert_payload = None
            if label == "smoke":
                alert_payload = build_smoke_alert(
                    organization_id=org, branch_id=branch, edge_node_id=edge,
                    camera_id=self.config.camera_id, confidence=det["confidence"],
                    storage_path=snapshot_path,
                )
            elif label == "helmet":
                alert_payload = build_ppe_alert(
                    organization_id=org, branch_id=branch, edge_node_id=edge,
                    camera_id=self.config.camera_id, label=label,
                    confidence=det["confidence"], storage_path=snapshot_path,
                )
            elif label in ("person", "vehicle") and det.get("severity") in ("medium", "high", "critical"):
                alert_payload = build_intrusion_alert(
                    organization_id=org, branch_id=branch, edge_node_id=edge,
                    camera_id=self.config.camera_id, label=label,
                    confidence=det["confidence"], storage_path=snapshot_path,
                    bounding_boxes=bbox,
                )

            if alert_payload:
                await self.alerts.send(alert_payload)

    def diagnostics(self) -> dict:
        return {
            **self.record.to_dict(),
            "model": get_model_info(),
            "grabber": self.grabber.capture_stats(),
            "ingestion": {
                "edge_api_url": settings.edge_api_url,
                "ingest_key_configured": bool(settings.edge_ingest_api_key),
            },
            "inference_interval_ms": int(self.inference_interval_sec * 1000),
            "detection_cooldown_sec": self.detection_cooldown_sec,
        }
