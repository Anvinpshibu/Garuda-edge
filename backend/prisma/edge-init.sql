-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "FeatureLogLevel" AS ENUM ('debug', 'info', 'warn', 'error');

-- CreateEnum
CREATE TYPE "AlertMediaType" AS ENUM ('snapshot', 'clip', 'thumbnail', 'playback');

-- CreateTable
CREATE TABLE "feature_logs" (
    "id" TEXT NOT NULL,
    "log_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "branch_id" TEXT NOT NULL,
    "edge_node_id" TEXT NOT NULL,
    "feature_key" TEXT NOT NULL,
    "log_level" "FeatureLogLevel" NOT NULL DEFAULT 'info',
    "message" TEXT NOT NULL,
    "payload" JSONB NOT NULL DEFAULT '{}',
    "source" TEXT NOT NULL DEFAULT '',
    "correlation_id" TEXT,
    "recorded_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feature_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alert_media" (
    "id" TEXT NOT NULL,
    "media_id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "branch_id" TEXT NOT NULL,
    "edge_node_id" TEXT NOT NULL,
    "alert_id" TEXT,
    "detection_id" TEXT,
    "camera_id" TEXT,
    "media_type" "AlertMediaType" NOT NULL DEFAULT 'snapshot',
    "storage_path" TEXT NOT NULL,
    "mime_type" TEXT,
    "size_bytes" BIGINT,
    "metadata" JSONB NOT NULL DEFAULT '{}',
    "captured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alert_media_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "edge_settings" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "branch_id" TEXT NOT NULL,
    "edge_node_id" TEXT NOT NULL,
    "user_id" TEXT,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "edge_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "feature_logs_log_id_key" ON "feature_logs"("log_id");

-- CreateIndex
CREATE INDEX "feature_logs_organization_id_branch_id_edge_node_id_recorde_idx" ON "feature_logs"("organization_id", "branch_id", "edge_node_id", "recorded_at" DESC);

-- CreateIndex
CREATE INDEX "feature_logs_feature_key_log_level_idx" ON "feature_logs"("feature_key", "log_level");

-- CreateIndex
CREATE INDEX "feature_logs_correlation_id_idx" ON "feature_logs"("correlation_id");

-- CreateIndex
CREATE UNIQUE INDEX "alert_media_media_id_key" ON "alert_media"("media_id");

-- CreateIndex
CREATE INDEX "alert_media_organization_id_branch_id_edge_node_id_idx" ON "alert_media"("organization_id", "branch_id", "edge_node_id");

-- CreateIndex
CREATE INDEX "alert_media_alert_id_idx" ON "alert_media"("alert_id");

-- CreateIndex
CREATE INDEX "alert_media_camera_id_captured_at_idx" ON "alert_media"("camera_id", "captured_at" DESC);

-- CreateIndex
CREATE INDEX "edge_settings_organization_id_branch_id_edge_node_id_idx" ON "edge_settings"("organization_id", "branch_id", "edge_node_id");

-- CreateIndex
CREATE UNIQUE INDEX "edge_settings_organization_id_branch_id_edge_node_id_user_i_key" ON "edge_settings"("organization_id", "branch_id", "edge_node_id", "user_id");

