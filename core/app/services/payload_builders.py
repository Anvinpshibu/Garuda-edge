"""Structured payload builders for GARUDA EDGE ingestion APIs."""
from __future__ import annotations

from typing import Any


def scope_payload(
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
) -> dict[str, str]:
    return {
        "organization_id": organization_id,
        "branch_id": branch_id,
        "edge_node_id": edge_node_id,
    }


def build_event_payload(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    feature_key: str,
    message: str,
    log_level: str = "info",
    payload: dict[str, Any] | None = None,
    source: str = "garuda.inference",
    correlation_id: str | None = None,
) -> dict[str, Any]:
    body = {
        **scope_payload(organization_id, branch_id, edge_node_id),
        "feature_key": feature_key,
        "message": message,
        "log_level": log_level,
        "payload": payload or {},
        "source": source,
    }
    if correlation_id:
        body["correlation_id"] = correlation_id
    return body


def build_headcount_event(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    count: int,
    camera_id: str,
    zone: str = "default",
    **extra: Any,
) -> dict[str, Any]:
    return build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key="headcount",
        message=f"Headcount updated: {count}",
        payload={"count": count, "zone": zone, "camera_id": camera_id, **extra},
    )


def build_crowd_event(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    density: float,
    occupancy: int,
    camera_id: str,
    person_count: int,
    **extra: Any,
) -> dict[str, Any]:
    level = "warn" if density >= 0.75 else "info"
    return build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key="crowd",
        message=f"Crowd density {density:.2f} ({person_count} persons)",
        log_level=level,
        payload={
            "density": round(density, 3),
            "occupancy": occupancy,
            "count": person_count,
            "camera_id": camera_id,
            **extra,
        },
    )


def build_occupancy_event(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    occupancy_pct: float,
    camera_id: str,
    zone: str,
    **extra: Any,
) -> dict[str, Any]:
    return build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key="occupancy",
        message=f"Zone occupancy {occupancy_pct:.1f}%",
        payload={"occupancy": round(occupancy_pct, 1), "zone": zone, "camera_id": camera_id, **extra},
    )


def build_queue_event(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    queue_length: int,
    camera_id: str,
    zone: str = "queue_lane",
    **extra: Any,
) -> dict[str, Any]:
    return build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key="queue",
        message=f"Queue length {queue_length}",
        payload={"queue_length": queue_length, "zone": zone, "camera_id": camera_id, **extra},
    )


def build_detection_event(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    camera_id: str,
    detection_type: str,
    label: str,
    confidence: float,
    severity: str,
    bounding_boxes: list[dict],
    snapshot_path: str | None = None,
    **extra: Any,
) -> dict[str, Any]:
    log_level = "error" if severity in ("critical", "high") else "warn" if severity == "medium" else "info"
    return build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key="detection",
        message=f"{label} detected ({detection_type})",
        log_level=log_level,
        payload={
            "camera_id": camera_id,
            "detection_type": detection_type,
            "label": label,
            "confidence": confidence,
            "severity": severity,
            "bounding_boxes": bounding_boxes,
            "snapshot_path": snapshot_path,
            **extra,
        },
        correlation_id=f"{camera_id}:{detection_type}:{label}",
    )


def build_runtime_health_event(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    metrics: dict[str, Any],
    camera_id: str | None = None,
) -> dict[str, Any]:
    return build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key="runtime-health",
        message="Runtime health heartbeat",
        log_level="info",
        payload={"camera_id": camera_id, **metrics},
        source="garuda.runtime",
    )


def build_device_health_event(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    health_state: str,
    cpu_usage: float,
    ram_usage: float,
    **extra: Any,
) -> dict[str, Any]:
    log_level = "error" if health_state == "critical" else "warn" if health_state in ("degraded", "warning") else "info"
    return build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key="device-health",
        message=f"Device health: {health_state}",
        log_level=log_level,
        payload={
            "health_state": health_state,
            "cpu_usage": round(cpu_usage, 1),
            "ram_usage": round(ram_usage, 1),
            **extra,
        },
        source="garuda.diagnostics",
    )


def build_alert_payload(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    alert_feature_key: str,
    message: str,
    log_level: str,
    alert_payload: dict[str, Any],
    storage_path: str,
    camera_id: str,
    media_type: str = "snapshot",
    mime_type: str = "image/jpeg",
    detection_type: str | None = None,
) -> dict[str, Any]:
    feature_log = build_event_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        feature_key=alert_feature_key,
        message=message,
        log_level=log_level,
        payload={
            **alert_payload,
            "camera_id": camera_id,
            "detection_type": detection_type,
        },
        source="garuda.alert",
    )

    return {
        "feature_log": feature_log,
        "media": {
            "media_type": media_type,
            "storage_path": storage_path,
            "mime_type": mime_type,
            "metadata": {
                "camera_id": camera_id,
                "detection_type": detection_type,
                "alert_feature_key": alert_feature_key,
            },
        },
    }


def build_intrusion_alert(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    camera_id: str,
    label: str,
    confidence: float,
    storage_path: str,
    bounding_boxes: list[dict],
) -> dict[str, Any]:
    return build_alert_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        alert_feature_key="intrusion",
        message=f"Intrusion alert: {label}",
        log_level="warn",
        alert_payload={"label": label, "confidence": confidence, "bounding_boxes": bounding_boxes},
        storage_path=storage_path,
        camera_id=camera_id,
        detection_type="intrusion",
    )


def build_smoke_alert(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    camera_id: str,
    confidence: float,
    storage_path: str,
) -> dict[str, Any]:
    return build_alert_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        alert_feature_key="smoke",
        message="Smoke detected",
        log_level="error",
        alert_payload={"confidence": confidence, "label": "smoke"},
        storage_path=storage_path,
        camera_id=camera_id,
        detection_type="smoking",
    )


def build_ppe_alert(
    *,
    organization_id: str,
    branch_id: str,
    edge_node_id: str,
    camera_id: str,
    label: str,
    confidence: float,
    storage_path: str,
) -> dict[str, Any]:
    return build_alert_payload(
        organization_id=organization_id,
        branch_id=branch_id,
        edge_node_id=edge_node_id,
        alert_feature_key="detection",
        message=f"PPE violation: {label}",
        log_level="warn",
        alert_payload={"label": label, "confidence": confidence, "ppe": True},
        storage_path=storage_path,
        camera_id=camera_id,
        detection_type="ppe",
    )
