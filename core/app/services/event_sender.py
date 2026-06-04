"""Send structured events to POST /api/edge/event."""
from __future__ import annotations

from typing import Any

from loguru import logger

from app.services.ingestion_client import IngestionClient


class EventSender:
    def __init__(self, client: IngestionClient | None = None):
        self.client = client or IngestionClient()

    async def send(self, payload: dict[str, Any]) -> bool:
        result = await self.client.post_event(payload)
        if result is None:
            logger.warning(f"Event ingest failed: {payload.get('feature_key')} — {payload.get('message')}")
            return False
        logger.debug(f"Event ingested: {result.get('log_id')} ({payload.get('feature_key')})")
        return True

    async def send_many(self, payloads: list[dict[str, Any]]) -> int:
        success = 0
        for payload in payloads:
            if await self.send(payload):
                success += 1
        return success
