const roleMetadataRepo = require('../repositories/roleMetadataRepository');

const LEGACY_EDGE_ROLES = new Set(['SECURITY', 'EDGE_ADMIN']);

function normalizeCloudRole(input) {
  if (!input) return '';
  return String(input).trim().toUpperCase().replace(/[\s-]+/g, '_');
}

function toEdgeRoleSlug(input) {
  return roleMetadataRepo.toEdgeRoleSlug(normalizeCloudRole(input) || input);
}

function isEdgePortalRole(input) {
  const key = normalizeCloudRole(input);
  return LEGACY_EDGE_ROLES.has(key);
}

function parseAllowedPortals(value) {
  if (Array.isArray(value)) return value.map((p) => String(p).toLowerCase());
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map((p) => String(p).toLowerCase());
    } catch {
      return [String(value).toLowerCase()];
    }
  }
  return ['cloud'];
}

function hasEdgePortalAccess(user) {
  const portals = parseAllowedPortals(user?.allowedPortals);
  if (portals.includes('edge')) return true;
  return isEdgePortalRole(user?.cloudRole || user?.role);
}

async function assertEdgePortalEligible(user) {
  const portals = parseAllowedPortals(user?.allowedPortals);
  if (portals.includes('edge')) return true;

  const role = await roleMetadataRepo.findRoleByName(user?.cloudRole || user?.role);
  if (role && roleMetadataRepo.portalAllowsEdge(role.portal)) return true;

  if (hasEdgePortalAccess(user)) return true;

  const err = new Error('This account does not have edge portal access');
  err.statusCode = 403;
  err.code = 'EDGE_PORTAL_FORBIDDEN';
  throw err;
}

module.exports = {
  normalizeCloudRole,
  toEdgeRoleSlug,
  isEdgePortalRole,
  parseAllowedPortals,
  hasEdgePortalAccess,
  assertEdgePortalEligible,
};
