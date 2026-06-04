"""Inference pipeline manager — re-exports from pipeline_manager for backward compatibility."""
from app.pipeline.pipeline_manager import (
    get_manager,
    get_pipeline_status,
    get_session,
    list_sessions,
    restart_pipeline,
    start_pipeline,
    stop_all,
    stop_pipeline,
)

__all__ = [
    "get_manager",
    "start_pipeline",
    "stop_pipeline",
    "restart_pipeline",
    "stop_all",
    "get_session",
    "list_sessions",
    "get_pipeline_status",
]
