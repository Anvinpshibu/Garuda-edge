import { ROLES } from './roles';

/**
 * Permission keys — single source of truth for GARUDA EDGE RBAC.
 * edge_admin is a superset of security permissions.
 */
export const PERMISSIONS = {
  // Security operations
  DASHBOARD_VIEW: 'dashboard:view',
  MONITORING_VIEW: 'monitoring:view',
  ALERT_VIEW: 'alert:view',
  ALERT_ACKNOWLEDGE: 'alert:acknowledge',
  ALERT_MANAGE: 'alert:manage',
  INCIDENT_NOTE: 'incident:note',
  DETECTION_VIEW: 'detection:view',
  ANALYTICS_VIEW: 'analytics:view',
  ANALYTICS_MANAGE: 'analytics:manage',
  PLAYBACK_VIEW: 'playback:view',
  TIMELINE_VIEW: 'timeline:view',
  CAMERA_VIEW: 'camera:view',
  RUNTIME_VIEW: 'runtime:view',
  PROFILE_VIEW: 'profile:view',

  // Edge administration (edge_admin only)
  CAMERA_MANAGE: 'camera:manage',
  RUNTIME_MANAGE: 'runtime:manage',
  MODEL_MANAGE: 'model:manage',
  DEPLOYMENT_MANAGE: 'deployment:manage',
  EDGE_HEALTH_VIEW: 'edge:health:view',
  DIAGNOSTICS_MANAGE: 'diagnostics:manage',
  STORAGE_MANAGE: 'storage:manage',
  SETTINGS_MANAGE: 'settings:manage',
  DIAGNOSTICS_VIEW: 'diagnostics:view',
  LOG_VIEW: 'log:view',
  USER_MANAGE: 'user:manage',
  EXPORT_MANAGE: 'export:manage',
  DETECTION_MANAGE: 'detection:manage',
};

const SECURITY_PERMISSIONS = [
  PERMISSIONS.DASHBOARD_VIEW,
  PERMISSIONS.MONITORING_VIEW,
  PERMISSIONS.ALERT_VIEW,
  PERMISSIONS.ALERT_ACKNOWLEDGE,
  PERMISSIONS.INCIDENT_NOTE,
  PERMISSIONS.DETECTION_VIEW,
  PERMISSIONS.ANALYTICS_VIEW,
  PERMISSIONS.PLAYBACK_VIEW,
  PERMISSIONS.TIMELINE_VIEW,
  PERMISSIONS.EDGE_HEALTH_VIEW,
  PERMISSIONS.PROFILE_VIEW,
];

const EDGE_ADMIN_ONLY = [
  PERMISSIONS.CAMERA_MANAGE,
  PERMISSIONS.RUNTIME_MANAGE,
  PERMISSIONS.MODEL_MANAGE,
  PERMISSIONS.DEPLOYMENT_MANAGE,
  PERMISSIONS.EDGE_HEALTH_VIEW,
  PERMISSIONS.STORAGE_MANAGE,
  PERMISSIONS.SETTINGS_MANAGE,
  PERMISSIONS.DIAGNOSTICS_VIEW,
  PERMISSIONS.DIAGNOSTICS_MANAGE,
  PERMISSIONS.LOG_VIEW,
  PERMISSIONS.USER_MANAGE,
  PERMISSIONS.EXPORT_MANAGE,
  PERMISSIONS.DETECTION_MANAGE,
  PERMISSIONS.ALERT_MANAGE,
  PERMISSIONS.ANALYTICS_MANAGE,
  PERMISSIONS.RUNTIME_VIEW,
  PERMISSIONS.RUNTIME_MANAGE,
  PERMISSIONS.CAMERA_VIEW,
  PERMISSIONS.PROFILE_VIEW,
];

export const ROLE_PERMISSIONS = {
  [ROLES.SECURITY]: SECURITY_PERMISSIONS,
  [ROLES.EDGE_ADMIN]: [...SECURITY_PERMISSIONS, ...EDGE_ADMIN_ONLY],
};

export function getPermissionsForRole(role) {
  return ROLE_PERMISSIONS[role] || [];
}

export function roleHasPermission(role, permission) {
  return getPermissionsForRole(role).includes(permission);
}

export function roleHasAnyPermission(role, permissions) {
  const rolePerms = getPermissionsForRole(role);
  return permissions.some((p) => rolePerms.includes(p));
}

export function roleHasAllPermissions(role, permissions) {
  const rolePerms = getPermissionsForRole(role);
  return permissions.every((p) => rolePerms.includes(p));
}
