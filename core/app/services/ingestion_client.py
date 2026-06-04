"""HTTP client for GARUDA EDGE ingestion APIs with retry and timeout."""
from __future__ import annotations

import asyncio
from typing import Any

import httpx
from loguru import logger

from app.pipeline.config import settings


class IngestionClient:
    def __init__(
        self,
        base_url: str | None = None,
        api_key: str | None = None,
        timeout_sec: float | None = None,
        max_retries: int | None = None,
        retry_backoff_sec: float | None = None,
    ):
        self.base_url = (base_url or settings.edge_api_url).rstrip("/")
        self.api_key = api_key if api_key is not None else settings.edge_ingest_api_key
        self.timeout_sec = timeout_sec if timeout_sec is not None else settings.ingest_timeout_sec
        self.max_retries = max_retries if max_retries is not None else settings.ingest_max_retries
        self.retry_backoff_sec = (
            retry_backoff_sec if retry_backoff_sec is not None else settings.ingest_retry_backoff_sec
        )

    def _headers(self) -> dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["X-Edge-Ingest-Key"] = self.api_key
        return headers

    async def post_json(self, path: str, payload: dict[str, Any]) -> dict[str, Any] | None:
        url = f"{self.base_url}{path}"
        last_error: Exception | None = None

        for attempt in range(1, self.max_retries + 1):
            try:
                async with httpx.AsyncClient(timeout=self.timeout_sec) as client:
                    response = await client.post(url, json=payload, headers=self._headers())
                    if response.status_code >= 300:
                        body = response.text[:500]
                        raise httpx.HTTPStatusError(
                            f"Ingestion failed ({response.status_code}): {body}",
                            request=response.request,
                            response=response,
                        )
                    data = response.json()
                    if isinstance(data, dict) and data.get("success") is False:
                        err = data.get("error") or {}
                        raise RuntimeError(err.get("message") or "Ingestion API returned success=false")
                    return data.get("data") if isinstance(data, dict) else data
            except Exception as exc:
                last_error = exc
                if attempt >= self.max_retries:
                    break
                delay = self.retry_backoff_sec * attempt
                logger.warning(f"Ingestion retry {attempt}/{self.max_retries} for {path}: {exc}")
                await asyncio.sleep(delay)

        logger.error(f"Ingestion exhausted retries for {path}: {last_error}")
        return None

    async def post_event(self, payload: dict[str, Any]) -> dict[str, Any] | None:
        return await self.post_json("/edge/event", payload)

    async def post_alert(self, payload: dict[str, Any]) -> dict[str, Any] | None:
        return await self.post_json("/edge/alert", payload)
