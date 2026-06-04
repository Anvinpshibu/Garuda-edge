"""Pipeline recovery — delegates to pipeline_manager restart."""
import asyncio
from loguru import logger

from app.pipeline.pipeline_manager import get_manager, restart_pipeline, stop_pipeline


class RecoveryManager:
    def __init__(self, max_retries: int = 5, retry_delay_sec: float = 5.0):
        self.max_retries = max_retries
        self.retry_delay_sec = retry_delay_sec
        self._retry_counts: dict[str, int] = {}

    async def check_and_recover(self, camera_id: str, rtsp_url: str = "", camera_name: str = "", location: str = ""):
        session = get_manager().get_session(camera_id)
        if not session:
            return

        record = session.record
        if record.state.value in ("live", "connecting"):
            self._retry_counts[camera_id] = 0
            return

        retries = self._retry_counts.get(camera_id, 0)
        if retries >= self.max_retries:
            logger.error(f"Recovery exhausted for {camera_id}")
            return

        self._retry_counts[camera_id] = retries + 1
        logger.warning(f"Recovering pipeline for {camera_id} (attempt {retries + 1})")

        await stop_pipeline(camera_id)
        await asyncio.sleep(self.retry_delay_sec)

        if rtsp_url:
            from app.pipeline.pipeline_manager import start_pipeline
            await start_pipeline(camera_id, rtsp_url, camera_name, location)
        else:
            await restart_pipeline(camera_id)
