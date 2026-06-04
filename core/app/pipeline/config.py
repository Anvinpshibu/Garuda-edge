"""GARUDA EDGE inference pipeline configuration."""
from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore",
        protected_namespaces=(),
    )

    node_api_url: str = Field(default="http://localhost:5000/api", validation_alias="NODE_API_URL")
    inference_api_key: str = Field(default="garuda_inference_dev_key", validation_alias="INFERENCE_API_KEY")
    model_path: str = Field(default="yolov8n.pt", validation_alias="YOLO_MODEL_PATH")
    inference_backend: str = Field(default="auto", validation_alias="INFERENCE_BACKEND")
    confidence_threshold: float = Field(default=0.45, validation_alias="INFERENCE_CONFIDENCE")
    inference_interval_ms: int = Field(default=200, validation_alias="INFERENCE_INTERVAL_MS")
    frame_width: int = Field(default=1280, validation_alias="INFERENCE_FRAME_WIDTH")
    frame_height: int = Field(default=720, validation_alias="INFERENCE_FRAME_HEIGHT")
    pipeline_id: str = Field(default="pipe_yolov8_nano", validation_alias="INFERENCE_PIPELINE_ID")
    organization_id: str = Field(default="org_garuda_001", validation_alias="INFERENCE_ORG_ID")
    branch_id: str = Field(default="branch_hq_001", validation_alias="INFERENCE_BRANCH_ID")
    edge_node_id: str = Field(default="edge_node_001", validation_alias="INFERENCE_EDGE_NODE_ID")
    snapshot_dir: str = Field(default="data/snapshots", validation_alias="INFERENCE_SNAPSHOT_DIR")
    detection_cooldown_sec: float = Field(default=3.0, validation_alias="DETECTION_COOLDOWN_SEC")

    edge_api_url: str | None = Field(default=None, validation_alias="EDGE_API_URL")
    edge_ingest_api_key: str = Field(default="", validation_alias="EDGE_INGEST_API_KEY")
    ingest_timeout_sec: float = Field(default=8.0, validation_alias="EDGE_INGEST_TIMEOUT_SEC")
    ingest_max_retries: int = Field(default=3, validation_alias="EDGE_INGEST_MAX_RETRIES")
    ingest_retry_backoff_sec: float = Field(default=0.5, validation_alias="EDGE_INGEST_RETRY_BACKOFF_SEC")

    analytics_headcount_interval_sec: float = Field(default=5.0, validation_alias="ANALYTICS_HEADCOUNT_INTERVAL_SEC")
    analytics_crowd_interval_sec: float = Field(default=10.0, validation_alias="ANALYTICS_CROWD_INTERVAL_SEC")
    analytics_health_interval_sec: float = Field(default=30.0, validation_alias="ANALYTICS_HEALTH_INTERVAL_SEC")
    crowd_capacity: int = Field(default=20, validation_alias="CROWD_CAPACITY")
    default_zone: str = Field(default="entry_gate", validation_alias="DEFAULT_ANALYTICS_ZONE")

    crowd_pipeline_path: str = Field(
        default=r"C:\Users\anvin\Documents\GitHub\dristi_avarna_cam\dristi_models\crowd_pipeline",
        validation_alias="CROWD_PIPELINE_PATH",
    )
    crowd_enable_gender: bool = Field(default=False, validation_alias="CROWD_ENABLE_GENDER")
    crowd_enable_density: bool = Field(default=False, validation_alias="CROWD_ENABLE_DENSITY")
    crowd_enable_shoplifting: bool = Field(default=False, validation_alias="CROWD_ENABLE_SHOPLIFTING")
    crowd_enable_pose: bool = Field(default=False, validation_alias="CROWD_ENABLE_POSE")
    crowd_enable_objects: bool = Field(default=True, validation_alias="CROWD_ENABLE_OBJECTS")
    crowd_enable_tracking: bool = Field(default=False, validation_alias="CROWD_ENABLE_TRACKING")
    crowd_enable_reid: bool = Field(default=False, validation_alias="CROWD_ENABLE_REID")
    crowd_enable_vehicle: bool = Field(default=False, validation_alias="CROWD_ENABLE_VEHICLE")
    crowd_enable_ppe: bool = Field(default=True, validation_alias="CROWD_ENABLE_PPE")
    crowd_enable_smoking: bool = Field(default=False, validation_alias="CROWD_ENABLE_SMOKING")
    crowd_enable_unauthorized_access: bool = Field(default=True, validation_alias="CROWD_ENABLE_UNAUTHORIZED_ACCESS")
    crowd_enable_active_learning: bool = Field(default=False, validation_alias="CROWD_ENABLE_ACTIVE_LEARNING")

    pipeline_max_cameras: int = Field(default=8, validation_alias="PIPELINE_MAX_CAMERAS")
    pipeline_reconnect_delay_sec: float = Field(default=2.0, validation_alias="PIPELINE_RECONNECT_DELAY_SEC")
    pipeline_max_reconnect_attempts: int = Field(default=10, validation_alias="PIPELINE_MAX_RECONNECT_ATTEMPTS")
    pipeline_stall_timeout_sec: float = Field(default=60.0, validation_alias="PIPELINE_STALL_TIMEOUT_SEC")
    pipeline_health_interval_sec: float = Field(default=15.0, validation_alias="PIPELINE_HEALTH_INTERVAL_SEC")
    pipeline_target_fps: float | None = Field(default=None, validation_alias="PIPELINE_TARGET_FPS")

    @model_validator(mode="after")
    def resolve_edge_api_url(self):
        if not self.edge_api_url:
            object.__setattr__(self, "edge_api_url", self.node_api_url)
        return self


settings = Settings()

# YOLO COCO class id → GARUDA target label
COCO_TO_TARGET = {
    0: "person",
    2: "vehicle",
    3: "vehicle",
    5: "vehicle",
    7: "vehicle",
}

# Target label → Node detection_type enum
TARGET_TO_DETECTION_TYPE = {
    "person": "intrusion",
    "vehicle": "intrusion",
    "smoke": "smoking",
    "helmet": "ppe",
}

TARGET_SEVERITY = {
    "person": "medium",
    "vehicle": "high",
    "smoke": "critical",
    "helmet": "low",
}

SUPPORTED_TARGETS = {"person", "smoke", "helmet", "vehicle"}
