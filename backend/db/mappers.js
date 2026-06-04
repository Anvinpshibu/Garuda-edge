const bcrypt = require('bcryptjs');
const { getPermissionsForRole } = require('../rbac/permissions');

async function hashPassword(plain) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
}

async function comparePassword(plain, hashed) {
  return bcrypt.compare(plain, hashed);
}

function getEffectivePermissions(user) {
  if (user.permissions?.length > 0) return user.permissions;
  return getPermissionsForRole(user.role);
}

function toAuthJSON(user) {
  return {
    user_id: user.externalUserId || user.id,
    username: user.username,
    role: user.role,
    organization_id: user.organizationId,
    branch_id: user.branchId,
    edge_node_id: user.edgeNodeId,
    allowed_portals: user.allowedPortals || ['edge'],
    permissions: getEffectivePermissions(user),
    is_active: user.isActive,
    last_login_at: user.lastLoginAt,
  };
}

function formatRequestUser(user) {
  return {
    id: user.id,
    user_id: user.externalUserId || user.id,
    username: user.username,
    role: user.role,
    organization_id: user.organizationId,
    branch_id: user.branchId,
    edge_node_id: user.edgeNodeId,
    allowed_portals: user.allowedPortals || ['edge'],
    permissions: getEffectivePermissions(user),
    is_active: user.isActive,
  };
}

function toFeatureLogJSON(log) {
  return {
    log_id: log.logId,
    organization_id: log.organizationId,
    branch_id: log.branchId,
    edge_node_id: log.edgeNodeId,
    feature_key: log.featureKey,
    log_level: log.logLevel,
    message: log.message,
    payload: log.payload || {},
    source: log.source,
    correlation_id: log.correlationId,
    recorded_at: log.recordedAt,
    created_at: log.createdAt,
  };
}

function toAlertMediaJSON(media) {
  return {
    media_id: media.mediaId,
    organization_id: media.organizationId,
    branch_id: media.branchId,
    edge_node_id: media.edgeNodeId,
    alert_id: media.alertId,
    detection_id: media.detectionId,
    camera_id: media.cameraId,
    media_type: media.mediaType,
    storage_path: media.storagePath,
    mime_type: media.mimeType,
    size_bytes: media.sizeBytes != null ? Number(media.sizeBytes) : null,
    metadata: media.metadata || {},
    captured_at: media.capturedAt,
    created_at: media.createdAt,
    updated_at: media.updatedAt,
  };
}

module.exports = {
  hashPassword,
  comparePassword,
  getEffectivePermissions,
  toAuthJSON,
  formatRequestUser,
  toFeatureLogJSON,
  toAlertMediaJSON,
};
