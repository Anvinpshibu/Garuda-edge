"""RTSP reconnect policy and pipeline-level recovery decisions."""
from __future__ import annotations

import asyncio
import time
from loguru import logger

from app.pipeline.config import settings
from app.pipeline.pipeline_registry import PipelineState


class ReconnectManager:
    """Tracks reconnect attempts and decides when to restart a stalled pipeline."""

    def __init__(
        self,
        max_attempts: int | None = None,
        base_delay_sec: float | None = None,
        stall_timeout_sec: float | None = None,
    ):
        self.max_attempts = max_attempts if max_attempts is not None else settings.pipeline_max_reconnect_attempts
        self.base_delay_sec = base_delay_sec if base_delay_sec is not None else settings.pipeline_reconnect_delay_sec
        self.stall_timeout_sec = stall_timeout_sec if stall_timeout_sec is not None else settings.pipeline_stall_timeout_sec
        self._attempts: dict[str, int] = {}
        self._last_live_at: dict[str, float] = {}

    def mark_live(self, camera_id: str):
        self._attempts[camera_id] = 0
        self._last_live_at[camera_id] = time.time()

    def record_reconnect(self, camera_id: str) -> int:
        count = self._attempts.get(camera_id, 0) + 1
        self._attempts[camera_id] = count
        return count

    def attempts(self, camera_id: str) -> int:
        return self._attempts.get(camera_id, 0)

    def exhausted(self, camera_id: str) -> bool:
        return self.attempts(camera_id) >= self.max_attempts

    def backoff_delay(self, camera_id: str) -> float:
        attempt = max(1, self.attempts(camera_id))
        return min(self.base_delay_sec * attempt, 30.0)

    def is_stalled(self, camera_id: str, grabber_state: str, last_frame_at: float | None) -> bool:
        if grabber_state == "live":
            return False
        if last_frame_at is None:
            last = self._last_live_at.get(camera_id)
            if last and time.time() - last > self.stall_timeout_sec:
                return True
            return False
        return time.time() - last_frame_at > self.stall_timeout_sec

    def should_restart_pipeline(self, camera_id: str, grabber_state: str, last_frame_at: float | None) -> bool:
        if grabber_state in ("live", "connecting"):
            return False
        if self.exhausted(camera_id):
            logger.error(f"Reconnect exhausted for {camera_id} — pipeline restart required")
            return True
        return self.is_stalled(camera_id, grabber_state, last_frame_at)

    async def wait_before_reconnect(self, camera_id: str):
        delay = self.backoff_delay(camera_id)
        logger.warning(f"Reconnect backoff for {camera_id}: {delay:.1f}s (attempt {self.attempts(camera_id)})")
        await asyncio.sleep(delay)

    def clear(self, camera_id: str):
        self._attempts.pop(camera_id, None)
        self._last_live_at.pop(camera_id, None)

    def state_for_grabber(self, grabber_state: str, camera_id: str) -> PipelineState:
        if grabber_state == "live":
            return PipelineState.LIVE
        if grabber_state == "connecting":
            return PipelineState.CONNECTING
        if grabber_state == "reconnecting":
            self.record_reconnect(camera_id)
            return PipelineState.RECONNECTING
        if grabber_state == "failed" and self.exhausted(camera_id):
            return PipelineState.FAILED
        if grabber_state in ("reconnecting", "failed", "offline"):
            return PipelineState.RECONNECTING
        return PipelineState.CONNECTING
