import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from loguru import logger

from app.pipeline.manager import (
    get_manager,
    get_pipeline_status,
    get_session,
    list_sessions,
    restart_pipeline,
    start_pipeline,
    stop_all,
    stop_pipeline,
)
from app.pipeline.yolo_service import load_model, get_model_info
from app.pipeline.config import settings


class PipelineStartRequest(BaseModel):
    camera_id: str
    rtsp_url: str
    camera_name: str = ""
    location: str = ""
    organization_id: str = ""
    branch_id: str = ""
    edge_node_id: str = ""
    inference_interval_ms: Optional[int] = None
    detection_cooldown_sec: Optional[float] = None
    target_fps: Optional[float] = None


class PipelineStopRequest(BaseModel):
    camera_id: str


class PipelineRestartRequest(BaseModel):
    camera_id: str


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(settings.snapshot_dir, exist_ok=True)
    load_model()
    logger.info("GARUDA EDGE Inference Service ready — multi-camera pipeline manager active")
    yield
    await stop_all()


app = FastAPI(
    title="GARUDA EDGE Inference Service",
    description="Multi-camera YOLOv8 RTSP pipeline with live ingestion",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if os.path.isdir(settings.snapshot_dir):
    app.mount("/inference/snapshots", StaticFiles(directory=settings.snapshot_dir), name="snapshots")


@app.get("/")
async def root():
    return {"service": "garuda-edge-inference", "status": "online", "version": "2.0.0"}


@app.get("/health")
async def health():
    model = get_model_info()
    status = get_pipeline_status()
    return {
        "status": "online",
        "inference_engine": "yolov8",
        "model_loaded": model["loaded"],
        "active_sessions": status["active_sessions"],
        "live_sessions": status.get("live_sessions", 0),
        "ingestion_active": status["active_sessions"] > 0,
        "health_monitor_active": status.get("health_monitor_active", False),
    }


@app.get("/pipeline/status")
async def pipeline_status():
    return get_pipeline_status()


@app.get("/pipeline/list")
async def pipeline_list():
    return {
        "success": True,
        "count": len(list_sessions()),
        "sessions": list_sessions(),
    }


@app.post("/pipeline/start")
async def pipeline_start(body: PipelineStartRequest):
    if not body.camera_id or not body.rtsp_url:
        raise HTTPException(status_code=400, detail="camera_id and rtsp_url required")
    try:
        result = await start_pipeline(
            camera_id=body.camera_id,
            rtsp_url=body.rtsp_url,
            camera_name=body.camera_name,
            location=body.location,
            organization_id=body.organization_id,
            branch_id=body.branch_id,
            edge_node_id=body.edge_node_id,
            inference_interval_ms=body.inference_interval_ms,
            detection_cooldown_sec=body.detection_cooldown_sec,
            target_fps=body.target_fps or settings.pipeline_target_fps,
        )
    except ValueError as exc:
        raise HTTPException(status_code=429, detail=str(exc)) from exc
    return {"success": True, "session": result}


@app.post("/pipeline/stop")
async def pipeline_stop_body(body: PipelineStopRequest):
    if not body.camera_id:
        raise HTTPException(status_code=400, detail="camera_id required")
    result = await stop_pipeline(body.camera_id)
    return {"success": True, **result}


@app.post("/pipeline/stop/{camera_id}")
async def pipeline_stop_path(camera_id: str):
    result = await stop_pipeline(camera_id)
    return {"success": True, **result}


@app.post("/pipeline/restart")
async def pipeline_restart(body: PipelineRestartRequest):
    if not body.camera_id:
        raise HTTPException(status_code=400, detail="camera_id required")
    try:
        result = await restart_pipeline(body.camera_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {"success": True, "session": result}


@app.get("/pipeline/diagnostics/{camera_id}")
async def pipeline_diagnostics(camera_id: str):
    session = get_session(camera_id)
    if not session:
        raise HTTPException(status_code=404, detail="No active session for camera")
    diag = session.diagnostics()
    diag["grabber"] = session.grabber.capture_stats()
    return diag


if __name__ == "__main__":
    import uvicorn
    host = os.getenv("INFERENCE_HOST", "0.0.0.0")
    port = int(os.getenv("INFERENCE_PORT", "8000"))
    reload = os.getenv("NODE_ENV", "development") != "production"
    uvicorn.run("app.main:app", host=host, port=port, reload=reload)
