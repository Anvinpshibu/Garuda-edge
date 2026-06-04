/**
 * GARUDA EDGE roles — provisioned by main GARUDA platform Super Admin.
 * Each user belongs to organization → branch → edge_node (scoped at auth layer).
 */
export const ROLES = {
  SECURITY: 'security',
  EDGE_ADMIN: 'edge_admin',
};

export const ROLE_LABELS = {
  [ROLES.SECURITY]: 'Security',
  [ROLES.EDGE_ADMIN]: 'Edge Admin',
};

export const ALL_ROLES = Object.values(ROLES);

export function isValidRole(role) {
  return ALL_ROLES.includes(role);
}

export function getDefaultDashboardPath(role) {
  switch (role) {
    case ROLES.SECURITY:
      return '/dashboard/security';
    case ROLES.EDGE_ADMIN:
      return '/dashboard/edge-admin';
    default:
      return '/auth/security-login';
  }
}

export function getLoginPathForRole(role) {
  switch (role) {
    case ROLES.EDGE_ADMIN:
      return '/auth/edge-admin-login';
    case ROLES.SECURITY:
    default:
      return '/auth/security-login';
  }
}
