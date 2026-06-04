"""Multi-camera pipeline orchestrator with health monitoring and graceful shutdown."""
from __future__ import annotations

import asyncio
from loguru import logger

from app.pipeline.config import settings
from app.pipeline.pipeline_registry import CameraConfig, PipelineRegistry, PipelineState
from app.pipeline.reconnect_manager import ReconnectManager
from app.pipeline.session_manager import CameraSession
from app.pipeline.yolo_service import get_model_info, load_model


class PipelineManager:
    """Central orchestrator for all live RTSP camera pipelines."""

    def __init__(self):
        self.registry = PipelineRegistry()
        self.reconnect = ReconnectManager()
        self._sessions: dict[str, CameraSession] = {}
        self._health_task: asyncio.Task | None = None
        self._shutdown = False

    async def start_camera(self, config: CameraConfig) -> dict:
        if config.camera_id in self._sessions:
            await self.stop_camera(config.camera_id)

        if len(self._sessions) >= settings.pipeline_max_cameras:
            raise ValueError(
                f"Maximum concurrent cameras ({settings.pipeline_max_cameras}) reached"
            )

        config = self._apply_defaults(config)
        load_model()
        session = CameraSession(config, self.registry, self.reconnect)
        self._sessions[config.camera_id] = session
        result = await session.start()
        self._ensure_health_monitor()
        return result

    async def stop_camera(self, camera_id: str) -> dict:
        session = self._sessions.pop(camera_id, None)
        if session:
            return await session.stop()
        self.registry.remove(camera_id)
        self.reconnect.clear(camera_id)
        return {"camera_id": camera_id, "stopped": True, "was_running": False}

    async def restart_camera(self, camera_id: str) -> dict:
        session = self._sessions.get(camera_id)
        if not session:
            raise KeyError(f"No active pipeline for camera {camera_id}")
        return await session.restart()

    async def stop_all(self):
        self._shutdown = True
        if self._health_task:
            self._health_task.cancel()
            try:
                await self._health_task
            except asyncio.CancelledError:
                pass
            self._health_task = None

        for camera_id in list(self._sessions.keys()):
            await self.stop_camera(camera_id)
        logger.info("All pipeline sessions stopped")

    def get_session(self, camera_id: str) -> CameraSession | None:
        return self._sessions.get(camera_id)

    def list_sessions(self) -> list[dict]:
        return [s.diagnostics() for s in self._sessions.values()]

    def get_status(self) -> dict:
        summary = self.registry.summary()
        return {
            **summary,
            "model": get_model_info(),
            "max_cameras": settings.pipeline_max_cameras,
            "health_monitor_active": self._health_task is not None and not self._health_task.done(),
        }

    def _apply_defaults(self, config: CameraConfig) -> CameraConfig:
        if not config.organization_id:
            config.organization_id = settings.organization_id
        if not config.branch_id:
            config.branch_id = settings.branch_id
        if not config.edge_node_id:
            config.edge_node_id = settings.edge_node_id
        return config

    def _ensure_health_monitor(self):
        if self._health_task and not self._health_task.done():
            return
        self._health_task = asyncio.create_task(self._health_monitor(), name="pipeline-health")

    async def _health_monitor(self):
        """Periodically restart stalled pipelines and sync registry state."""
        logger.info("Pipeline health monitor started")
        while not self._shutdown and self._sessions:
            await asyncio.sleep(settings.pipeline_health_interval_sec)
            for camera_id, session in list(self._sessions.items()):
                record = session.record
                grabber_state = session.grabber.state
                record.grabber_state = grabber_state
                record.reconnect_count = session.grabber.reconnect_count
                record.metrics = session.worker.metrics.to_dict(
                    grabber_state, record.state.value
                )

                if self.reconnect.should_restart_pipeline(
                    camera_id, grabber_state, record.last_frame_at
                ):
                    logger.warning(f"Health monitor restarting stalled pipeline: {camera_id}")
                    try:
                        await session.restart()
                    except Exception as exc:
                        record.state = PipelineState.FAILED
                        record.last_error = str(exc)
                        logger.error(f"Health restart failed for {camera_id}: {exc}")

        logger.info("Pipeline health monitor stopped")


_manager = PipelineManager()


def get_manager() -> PipelineManager:
    return _manager


async def start_pipeline(
    camera_id: str,
    rtsp_url: str,
    camera_name: str = "",
    location: str = "",
    organization_id: str = "",
    branch_id: str = "",
    edge_node_id: str = "",
    inference_interval_ms: int | None = None,
    detection_cooldown_sec: float | None = None,
    target_fps: float | None = None,
) -> dict:
    config = CameraConfig(
        camera_id=camera_id,
        rtsp_url=rtsp_url,
        camera_name=camera_name,
        location=location,
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        inference_interval_ms=inference_interval_ms,
        detection_cooldown_sec=detection_cooldown_sec,
        target_fps=target_fps,
    )
    return await _manager.start_camera(config)


async def stop_pipeline(camera_id: str) -> dict:
    return await _manager.stop_camera(camera_id)


async def restart_pipeline(camera_id: str) -> dict:
    return await _manager.restart_camera(camera_id)


async def stop_all() -> None:
    await _manager.stop_all()


def get_session(camera_id: str) -> CameraSession | None:
    return _manager.get_session(camera_id)


def list_sessions() -> list[dict]:
    return _manager.list_sessions()


def get_pipeline_status() -> dict:
    return _manager.get_status()
