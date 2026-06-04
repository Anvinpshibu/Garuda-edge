"""In-memory registry of active pipeline state and camera configuration."""
from __future__ import annotations

import time
from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class PipelineState(str, Enum):
    OFFLINE = "offline"
    CONNECTING = "connecting"
    LIVE = "live"
    RECONNECTING = "reconnecting"
    STOPPING = "stopping"
    FAILED = "failed"


@dataclass
class CameraConfig:
    camera_id: str
    rtsp_url: str
    camera_name: str = ""
    location: str = ""
    organization_id: str = ""
    branch_id: str = ""
    edge_node_id: str = ""
    inference_interval_ms: int | None = None
    detection_cooldown_sec: float | None = None
    target_fps: float | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "camera_id": self.camera_id,
            "rtsp_url": self._mask_url(self.rtsp_url),
            "camera_name": self.camera_name,
            "location": self.location,
            "organization_id": self.organization_id,
            "branch_id": self.branch_id,
            "edge_node_id": self.edge_node_id,
            "inference_interval_ms": self.inference_interval_ms,
            "detection_cooldown_sec": self.detection_cooldown_sec,
            "target_fps": self.target_fps,
        }

    @staticmethod
    def _mask_url(url: str) -> str:
        if not url:
            return ""
        return url[:24] + "..." if len(url) > 24 else url


@dataclass
class PipelineRecord:
    config: CameraConfig
    state: PipelineState = PipelineState.OFFLINE
    grabber_state: str = "offline"
    started_at: float | None = None
    last_frame_at: float | None = None
    last_inference_at: float | None = None
    last_error: str | None = None
    reconnect_count: int = 0
    metrics: dict[str, Any] = field(default_factory=dict)

    def uptime_sec(self) -> float:
        if not self.started_at:
            return 0.0
        return round(time.time() - self.started_at, 1)

    def to_dict(self) -> dict[str, Any]:
        return {
            **self.config.to_dict(),
            "state": self.state.value,
            "grabber_state": self.grabber_state,
            "uptime_sec": self.uptime_sec(),
            "last_frame_at": self.last_frame_at,
            "last_inference_at": self.last_inference_at,
            "last_error": self.last_error,
            "reconnect_count": self.reconnect_count,
            "metrics": self.metrics,
        }


class PipelineRegistry:
    """Thread-safe-enough registry for asyncio single-event-loop usage."""

    def __init__(self):
        self._records: dict[str, PipelineRecord] = {}

    def register(self, config: CameraConfig) -> PipelineRecord:
        record = PipelineRecord(config=config, started_at=time.time(), state=PipelineState.CONNECTING)
        self._records[config.camera_id] = record
        return record

    def get(self, camera_id: str) -> PipelineRecord | None:
        return self._records.get(camera_id)

    def remove(self, camera_id: str) -> PipelineRecord | None:
        return self._records.pop(camera_id, None)

    def list_all(self) -> list[PipelineRecord]:
        return list(self._records.values())

    def list_ids(self) -> list[str]:
        return list(self._records.keys())

    def count(self) -> int:
        return len(self._records)

    def update_state(self, camera_id: str, state: PipelineState, **fields: Any) -> None:
        record = self._records.get(camera_id)
        if not record:
            return
        record.state = state
        for key, value in fields.items():
            if hasattr(record, key):
                setattr(record, key, value)

    def summary(self) -> dict[str, Any]:
        records = self.list_all()
        live = sum(1 for r in records if r.state == PipelineState.LIVE)
        reconnecting = sum(1 for r in records if r.state == PipelineState.RECONNECTING)
        return {
            "active_sessions": len(records),
            "live_sessions": live,
            "reconnecting_sessions": reconnecting,
            "sessions": [r.to_dict() for r in records],
        }
