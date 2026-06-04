"""Asynchronous event processing — forwards AI events to GARUDA EDGE ingestion APIs."""
import asyncio
from loguru import logger
from typing import Any

from app.pipeline.config import settings
from app.services.event_sender import EventSender
from app.services.alert_sender import AlertSender
from app.services.payload_builders import build_detection_event, build_intrusion_alert


class EventProcessor:
    def __init__(self):
        self.queue: asyncio.Queue = asyncio.Queue()
        self.running = False
        self.rules: list[dict] = []
        self.events = EventSender()
        self.alerts = AlertSender()

    def add_rule(self, condition: str, action: str):
        self.rules.append({"condition": condition, "action": action})
        logger.info(f"Added rule: {condition} -> {action}")

    async def start(self):
        self.running = True
        logger.info("Event Processing Engine started (ingestion-backed).")
        while self.running:
            event = await self.queue.get()
            try:
                await self._process_event(event)
            except Exception as exc:
                logger.error(f"Error processing event: {exc}")
            finally:
                self.queue.task_done()

    async def _process_event(self, event: dict[str, Any]):
        detections = event.get("detections", [])
        camera_id = event.get("camera_id", "unknown")
        snapshot_path = event.get("snapshot_path")

        for detection in detections:
            for rule in self.rules:
                if rule["condition"] in detection.get("class", detection.get("label", "")):
                    await self._trigger_alert(rule["action"], detection, camera_id, snapshot_path)

            await self.events.send(
                build_detection_event(
                    organization_id=settings.organization_id,
                    branch_id=settings.branch_id,
                    edge_node_id=settings.edge_node_id,
                    camera_id=camera_id,
                    detection_type=detection.get("detection_type", "intrusion"),
                    label=detection.get("label", detection.get("class", "unknown")),
                    confidence=float(detection.get("confidence", detection.get("score", 0))),
                    severity=detection.get("severity", "medium"),
                    bounding_boxes=detection.get("bounding_boxes", []),
                    snapshot_path=snapshot_path,
                )
            )

    async def _trigger_alert(
        self,
        action: str,
        detection: dict[str, Any],
        camera_id: str,
        snapshot_path: str | None,
    ):
        label = detection.get("label", detection.get("class", "unknown"))
        logger.warning(f"ALERT [{camera_id}]: {action} triggered by {label}")

        if not snapshot_path:
            return

        await self.alerts.send(
            build_intrusion_alert(
                organization_id=settings.organization_id,
                branch_id=settings.branch_id,
                edge_node_id=settings.edge_node_id,
                camera_id=camera_id,
                label=label,
                confidence=float(detection.get("confidence", detection.get("score", 0))),
                storage_path=snapshot_path,
                bounding_boxes=detection.get("bounding_boxes", []),
            )
        )

    async def emit(self, event: dict[str, Any]):
        await self.queue.put(event)

    def stop(self):
        self.running = False
        logger.info("Event Processing Engine stopping.")
