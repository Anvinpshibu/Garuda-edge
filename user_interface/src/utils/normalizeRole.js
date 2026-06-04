import { ROLES, ALL_ROLES } from '@/rbac/roles';

/**
 * Normalize platform role strings to GARUDA EDGE slugs (security | edge_admin).
 */
export function normalizeRole(role) {
  if (!role) return null;

  const raw = String(role).trim().toLowerCase().replace(/-/g, '_');

  if (raw === 'security' || raw === 'role_security') return ROLES.SECURITY;
  if (raw === 'edge_admin' || raw === 'edgeadmin' || raw === 'edge_administrator') {
    return ROLES.EDGE_ADMIN;
  }

  if (ALL_ROLES.includes(raw)) return raw;

  return role;
}
