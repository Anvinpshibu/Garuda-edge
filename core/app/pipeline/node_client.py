"""HTTP client for legacy inference bridge endpoints (deprecated — use app.services.ingestion_client)."""
import httpx
from loguru import logger
from app.pipeline.config import settings


class NodeClient:
    """Deprecated. GARUDA EDGE now ingests via POST /api/edge/event and /api/edge/alert."""

    def __init__(self):
        self.base_url = settings.edge_api_url.rstrip("/")
        self.headers = {"Content-Type": "application/json"}
        if settings.inference_api_key:
            self.headers["X-Inference-Key"] = settings.inference_api_key

    async def post_frame(self, payload: dict) -> bool:
        logger.debug("post_frame skipped — use EventSender for live ingestion")
        return False

    async def post_detection(self, payload: dict) -> bool:
        logger.debug("post_detection skipped — use EventSender/AlertSender")
        return False

    async def post_metrics(self, payload: dict) -> bool:
        logger.debug("post_metrics skipped — use runtime-health events")
        return False

    async def post_snapshot(self, payload: dict) -> bool:
        logger.debug("post_snapshot skipped — snapshots attached to /api/edge/alert")
        return False
