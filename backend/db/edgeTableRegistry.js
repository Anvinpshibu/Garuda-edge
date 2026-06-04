/**
 * GARUDA EDGE — database table registry
 *
 * MAIN platform tables (GARUDA MAIN / Supabase production) — NEVER drop or map in edge Prisma.
 * EDGE tables — owned by GARUDA EDGE appliance; safe to drop/recreate.
 */

/** @type {readonly string[]} MAIN platform tables — must never be dropped by edge scripts */
const MAIN_PLATFORM_TABLES = Object.freeze([
  '_prisma_migrations',
  'ai_models',
  'alerts',
  'analytics_daily',
  'audit_logs',
  'branches',
  'cameras',
  'clusters',
  'dashboard_preferences',
  'data_retention_policies',
  'detections',
  'device_sessions',
  'device_telemetry',
  'edge_nodes',
  'event_queue',
  'feature_entitlements',
  'feature_flags',
  'feature_model_map',
  'incidents',
  'media',
  'model_deployments',
  'notifications',
  'onboarding_tokens',
  'org_feature_flags',
  'organizations',
  'permissions',
  'privacy_settings',
  'regions',
  'role_permissions',
  'roles',
  'rules',
  'security_policies',
  'subscription_plans',
  'subscriptions',
  'usage_metrics',
  'user_branch_assignments',
  'user_roles',
  'user_sessions',
  'users',
  'video_streams',
]);

/**
 * Legacy edge table names (pre-simplification) — drop if still present after migration.
 */
const LEGACY_EDGE_TABLES = Object.freeze([
  'camera_groups',
  'monitoring_sessions',
  'inference_pipelines',
  'analytics_metrics',
  'refresh_tokens',
  'edge_refresh_tokens',
  'edge_camera_groups',
  'edge_cameras',
  'edge_inference_pipelines',
  'edge_monitoring_sessions',
  'edge_detections',
  'edge_alerts',
  'edge_incidents',
  'edge_analytics_metrics',
  'edge_health_snapshots',
]);

/** Current GARUDA EDGE tables */
const EDGE_TABLES = Object.freeze(['feature_logs', 'alert_media']);

const EDGE_DROP_ALLOWLIST = Object.freeze([...LEGACY_EDGE_TABLES, ...EDGE_TABLES]);

module.exports = {
  MAIN_PLATFORM_TABLES,
  LEGACY_EDGE_TABLES,
  EDGE_TABLES,
  EDGE_DROP_ALLOWLIST,
};
