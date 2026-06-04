"""Camera session lifecycle — start, stop, restart for a single RTSP pipeline."""
from __future__ import annotations

from loguru import logger

from app.pipeline.frame_grabber import FrameGrabber
from app.pipeline.pipeline_registry import CameraConfig, PipelineRecord, PipelineRegistry, PipelineState
from app.pipeline.pipeline_worker import PipelineWorker
from app.pipeline.reconnect_manager import ReconnectManager


class CameraSession:
    """Owns one camera's grabber + worker for the full pipeline lifecycle."""

    def __init__(
        self,
        config: CameraConfig,
        registry: PipelineRegistry,
        reconnect: ReconnectManager,
    ):
        self.config = config
        self.registry = registry
        self.reconnect = reconnect
        self.record = registry.register(config)
        self.grabber = FrameGrabber(config.rtsp_url, name=config.camera_id)
        self.worker = PipelineWorker(config, self.record, self.grabber, reconnect)

    @property
    def camera_id(self) -> str:
        return self.config.camera_id

    async def start(self) -> dict:
        self.record.state = PipelineState.CONNECTING
        await self.worker.start()
        logger.info(f"Camera session started: {self.camera_id}")
        return self.diagnostics()

    async def stop(self) -> dict:
        self.record.state = PipelineState.STOPPING
        await self.worker.stop()
        self.reconnect.clear(self.camera_id)
        self.registry.remove(self.camera_id)
        logger.info(f"Camera session stopped: {self.camera_id}")
        return {"camera_id": self.camera_id, "stopped": True}

    async def restart(self) -> dict:
        logger.info(f"Camera session restarting: {self.camera_id}")
        await self.worker.stop()
        self.reconnect.clear(self.camera_id)
        self.record = self.registry.register(self.config)
        self.grabber = FrameGrabber(self.config.rtsp_url, name=self.config.camera_id)
        self.worker = PipelineWorker(self.config, self.record, self.grabber, self.reconnect)
        await self.worker.start()
        return self.diagnostics()

    def diagnostics(self) -> dict:
        return self.worker.diagnostics()
