-- Create edge_settings table only (idempotent migration snippet)
CREATE TABLE IF NOT EXISTS "edge_settings" (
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

CREATE INDEX IF NOT EXISTS "edge_settings_organization_id_branch_id_edge_node_id_idx"
  ON "edge_settings"("organization_id", "branch_id", "edge_node_id");

CREATE UNIQUE INDEX IF NOT EXISTS "edge_settings_organization_id_branch_id_edge_node_id_user_i_key"
  ON "edge_settings"("organization_id", "branch_id", "edge_node_id", "user_id");
