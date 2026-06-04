const prisma = require('../db/prisma');

async function findRoleByName(roleName) {
  if (!roleName) return null;
  const key = String(roleName).trim().toUpperCase().replace(/[\s-]+/g, '_');
  const rows = await prisma.$queryRaw`
    SELECT id, name, label, description, portal, edge_only, organization_scoped,
           branch_scoped, edge_node_scoped, is_system_role, level, "isActive"
    FROM roles
    WHERE UPPER(name) = ${key} AND "isActive" = true
    LIMIT 1
  `;
  return rows[0] || null;
}

function portalAllowsEdge(portal) {
  const p = String(portal || 'cloud').toLowerCase();
  return p === 'edge' || p === 'both';
}

function portalAllowsCloud(portal) {
  const p = String(portal || 'cloud').toLowerCase();
  return p === 'cloud' || p === 'both';
}

async function canLoginEdge(roleName, allowedPortals = []) {
  const portals = Array.isArray(allowedPortals)
    ? allowedPortals.map((p) => String(p).toLowerCase())
    : [];
  if (portals.includes('edge')) return true;

  const role = await findRoleByName(roleName);
  if (role) return portalAllowsEdge(role.portal);
  return false;
}

function toEdgeRoleSlug(roleName) {
  return String(roleName || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
}

module.exports = {
  findRoleByName,
  portalAllowsEdge,
  portalAllowsCloud,
  canLoginEdge,
  toEdgeRoleSlug,
};
