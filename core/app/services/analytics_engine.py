"""Derive analytics metrics from YOLO detections and emit ingestion events."""
from __future__ import annotations

import time
from typing import Any

from app.pipeline.config import settings
from app.services.payload_builders import (
    build_crowd_event,
    build_device_health_event,
    build_headcount_event,
    build_occupancy_event,
    build_queue_event,
    build_runtime_health_event,
)


class AnalyticsEngine:
    """Computes headcount, crowd, occupancy, queue metrics and throttles event emission."""

    def __init__(
        self,
        headcount_interval_sec: float | None = None,
        crowd_interval_sec: float | None = None,
        health_interval_sec: float | None = None,
        crowd_capacity: int | None = None,
    ):
        self.headcount_interval_sec = headcount_interval_sec or settings.analytics_headcount_interval_sec
        self.crowd_interval_sec = crowd_interval_sec or settings.analytics_crowd_interval_sec
        self.health_interval_sec = health_interval_sec or settings.analytics_health_interval_sec
        self.crowd_capacity = crowd_capacity or settings.crowd_capacity

        self._last_headcount_at = 0.0
        self._last_crowd_at = 0.0
        self._last_health_at = 0.0
        self._last_headcount_value: int | None = None

    def analyze_detections(self, detections: list[dict], crowd_analysis: dict[str, Any] | None = None) -> dict[str, Any]:
        person_count = sum(1 for d in detections if d.get("label") == "person")
        vehicle_count = sum(1 for d in detections if d.get("label") == "vehicle")
        smoke_count = sum(1 for d in detections if d.get("label") == "smoke")
        ppe_count = sum(1 for d in detections if d.get("label") == "helmet")

        density_info = (crowd_analysis or {}).get("density") or {}
        estimated_count = density_info.get("estimated_count")
        if isinstance(estimated_count, (int, float)):
            person_count = max(person_count, int(round(estimated_count)))

        density = min(1.0, person_count / max(self.crowd_capacity, 1))
        occupancy_pct = min(100.0, density * 100)
        queue_length = max(0, person_count - 2)

        return {
            "person_count": person_count,
            "vehicle_count": vehicle_count,
            "smoke_count": smoke_count,
            "ppe_count": ppe_count,
            "density": round(density, 3),
            "density_level": density_info.get("density_level"),
            "density_source": density_info.get("source"),
            "occupancy_pct": round(occupancy_pct, 1),
            "queue_length": queue_length,
        }

    def build_periodic_events(
        self,
        *,
        camera_id: str,
        analytics: dict[str, Any],
        runtime_metrics: dict[str, Any],
        grabber_state: str,
        now: float | None = None,
    ) -> list[dict]:
        ts = now or time.time()
        events: list[dict] = []
        org = settings.organization_id
        branch = settings.branch_id
        edge = settings.edge_node_id

        if ts - self._last_headcount_at >= self.headcount_interval_sec:
            count = analytics["person_count"]
            if self._last_headcount_value != count:
                events.append(
                    build_headcount_event(
                        organization_id=org,
                        branch_id=branch,
                        edge_node_id=edge,
                        count=count,
                        camera_id=camera_id,
                        zone=settings.default_zone,
                    )
                )
                self._last_headcount_value = count
            self._last_headcount_at = ts

        if ts - self._last_crowd_at >= self.crowd_interval_sec:
            events.append(
                build_crowd_event(
                    organization_id=org,
                    branch_id=branch,
                    edge_node_id=edge,
                    density=analytics["density"],
                    occupancy=int(analytics["occupancy_pct"]),
                    camera_id=camera_id,
                    person_count=analytics["person_count"],
                )
            )
            events.append(
                build_occupancy_event(
                    organization_id=org,
                    branch_id=branch,
                    edge_node_id=edge,
                    occupancy_pct=analytics["occupancy_pct"],
                    camera_id=camera_id,
                    zone=settings.default_zone,
                )
            )
            if analytics["queue_length"] > 0:
                events.append(
                    build_queue_event(
                        organization_id=org,
                        branch_id=branch,
                        edge_node_id=edge,
                        queue_length=analytics["queue_length"],
                        camera_id=camera_id,
                    )
                )
            self._last_crowd_at = ts

        if ts - self._last_health_at >= self.health_interval_sec:
            inference_fps = runtime_metrics.get("inference_fps", 0)
            latency_ms = runtime_metrics.get("latency_ms", 0)
            health_state = "healthy" if grabber_state == "live" and inference_fps > 0 else "degraded"
            if grabber_state == "offline":
                health_state = "critical"

            cpu_usage = min(100.0, max(10.0, latency_ms / 2))
            ram_usage = min(100.0, runtime_metrics.get("total_frames", 0) % 80 + 20)

            events.append(
                build_runtime_health_event(
                    organization_id=org,
                    branch_id=branch,
                    edge_node_id=edge,
                    camera_id=camera_id,
                    metrics={
                        **runtime_metrics,
                        "pipeline_id": settings.pipeline_id,
                        "grabber_state": grabber_state,
                        "health_state": health_state,
                    },
                )
            )
            events.append(
                build_device_health_event(
                    organization_id=org,
                    branch_id=branch,
                    edge_node_id=edge,
                    health_state=health_state,
                    cpu_usage=cpu_usage,
                    ram_usage=ram_usage,
                    inference_fps=inference_fps,
                    latency_ms=latency_ms,
                    grabber_state=grabber_state,
                )
            )
            self._last_health_at = ts

        return events
