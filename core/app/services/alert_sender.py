"""Send alert + media payloads to POST /api/edge/alert."""
from __future__ import annotations

from typing import Any

from loguru import logger

from app.services.ingestion_client import IngestionClient


class AlertSender:
    def __init__(self, client: IngestionClient | None = None):
        self.client = client or IngestionClient()

    async def send(self, payload: dict[str, Any]) -> bool:
        result = await self.client.post_alert(payload)
        if result is None:
            feature_key = (payload.get("feature_log") or {}).get("feature_key")
            logger.warning(f"Alert ingest failed: {feature_key}")
            return False
        logger.info(
            f"Alert ingested: log={result.get('log_id')} media={result.get('media_id')}"
        )
        return True
