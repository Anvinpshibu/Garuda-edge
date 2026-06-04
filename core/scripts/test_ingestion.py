#!/usr/bin/env python3
"""Verify GARUDA EDGE AI runtime → ingestion API connectivity."""
import asyncio
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.pipeline.config import settings
from app.services.event_sender import EventSender
from app.services.alert_sender import AlertSender
from app.services.payload_builders import (
    build_headcount_event,
    build_crowd_event,
    build_device_health_event,
    build_intrusion_alert,
)


async def main():
    print("=== GARUDA EDGE Ingestion Test ===\n")
    print(f"API URL: {settings.edge_api_url}")
    print(f"Ingest key configured: {bool(settings.edge_ingest_api_key)}\n")

    events = EventSender()
    alerts = AlertSender()
    org = settings.organization_id
    branch = settings.branch_id
    edge = settings.edge_node_id

    checks = []

    checks.append(await events.send(
        build_headcount_event(
            organization_id=org,
            branch_id=branch,
            edge_node_id=edge,
            count=21,
            camera_id="cam_test_01",
            zone="entry",
        )
    ))

    checks.append(await events.send(
        build_crowd_event(
            organization_id=org,
            branch_id=branch,
            edge_node_id=edge,
            density=0.72,
            occupancy=120,
            camera_id="cam_test_01",
            person_count=18,
        )
    ))

    checks.append(await events.send(
        build_device_health_event(
            organization_id=org,
            branch_id=branch,
            edge_node_id=edge,
            health_state="healthy",
            cpu_usage=42.0,
            ram_usage=58.0,
            source="test_ingestion",
        )
    ))

    checks.append(await alerts.send(
        build_intrusion_alert(
            organization_id=org,
            branch_id=branch,
            edge_node_id=edge,
            camera_id="cam_test_01",
            label="person",
            confidence=0.91,
            storage_path="/inference/snapshots/test_intrusion.jpg",
            bounding_boxes=[{"x": 10, "y": 20, "width": 80, "height": 120, "label": "person", "confidence": 0.91}],
        )
    ))

    passed = sum(1 for ok in checks if ok)
    print(f"\nResults: {passed}/{len(checks)} ingestion calls succeeded")
    if passed != len(checks):
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
