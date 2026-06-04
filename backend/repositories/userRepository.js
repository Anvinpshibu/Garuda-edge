const prisma = require('../db/prisma');
const { hashPassword, comparePassword, toAuthJSON, formatRequestUser } = require('../db/mappers');
const {
  normalizeCloudRole,
  toEdgeRoleSlug,
  isEdgePortalRole,
  parseAllowedPortals,
} = require('../config/cloudRoles');
const { getPermissionsForRole } = require('../rbac/permissions');

/**
 * Maps GARUDA MAIN platform `users` row → edge auth shape.
 * MAIN owns users table — edge reads only, never db push User model.
 */
function mapMainUser(row) {
  if (!row) return null;

  const cloudRole = normalizeCloudRole(row.role);
  const edgeRole = toEdgeRoleSlug(cloudRole);
  const allowedPortals = parseAllowedPortals(row.allowedPortals);
  if (!allowedPortals.includes('edge') && isEdgePortalRole(cloudRole)) {
    allowedPortals.push('edge');
  }

  return {
    id: row.id,
    externalUserId: row.employeeId || row.id,
    username: row.username || row.email,
    email: row.email,
    password: row.password,
    role: edgeRole,
    cloudRole,
    organizationId: row.organizationId,
    branchId: row.departmentId || row.branchId || '',
    edgeNodeId: row.edgeNodeId || (process.env.MOCK_AUTH === 'true' ? process.env.EDGE_NODE_ID : null) || '',
    allowedPortals: [...new Set(allowedPortals)],
    permissions: [],
    isActive: row.isActive !== false,
    lastLoginAt: row.lastLogin || row.lastLoginAt || null,
  };
}

async function loadPermissionsForUser(userId, edgeRole) {
  try {
    const rows = await prisma.$queryRaw`
      SELECT DISTINCT p.name
      FROM user_roles ur
      JOIN role_permissions rp ON rp."roleId" = ur."roleId" AND rp."isActive" = true
      JOIN permissions p ON p.id = rp."permissionId" AND p."isActive" = true
      WHERE ur."userId" = ${userId} AND ur."isActive" = true
    `;
    if (rows?.length) {
      return rows.map((r) => r.name);
    }
  } catch {
    // fall through to edge RBAC defaults
  }
  return getPermissionsForRole(edgeRole);
}

async function enrichUser(user) {
  if (!user) return null;
  const permissions = await loadPermissionsForUser(user.id, user.role);
  return { ...user, permissions };
}

async function findByUsername(username, { includePassword = false } = {}) {
  const rows = await prisma.$queryRaw`
    SELECT id, email, username, password, role, "organizationId", "departmentId",
           "edgeNodeId", "allowedPortals", "isActive", "lastLogin", "employeeId"
    FROM users
    WHERE ("username" = ${username} OR email = ${username})
      AND "isActive" = true
    LIMIT 1
  `;
  const user = mapMainUser(rows[0]);
  if (!user || includePassword) return user;
  return enrichUser(user);
}

async function findByUsernameWithPassword(username) {
  const user = await findByUsername(username, { includePassword: true });
  if (!user) return null;
  const permissions = await loadPermissionsForUser(user.id, user.role);
  return { ...user, permissions };
}

async function findById(id) {
  const rows = await prisma.$queryRaw`
    SELECT id, email, username, password, role, "organizationId", "departmentId",
           "edgeNodeId", "allowedPortals", "isActive", "lastLogin", "employeeId"
    FROM users WHERE id = ${id} LIMIT 1
  `;
  const user = mapMainUser(rows[0]);
  if (!user) return null;
  return enrichUser(user);
}

async function findByExternalId(externalUserId) {
  const rows = await prisma.$queryRaw`
    SELECT id, email, username, password, role, "organizationId", "departmentId",
           "edgeNodeId", "allowedPortals", "isActive", "lastLogin", "employeeId"
    FROM users
    WHERE id = ${externalUserId} OR "employeeId" = ${externalUserId}
    LIMIT 1
  `;
  const user = mapMainUser(rows[0]);
  if (!user) return null;
  return enrichUser(user);
}

async function findByUsernameOrExternalId(username, externalUserId) {
  const rows = await prisma.$queryRaw`
    SELECT id, email, username, password, role, "organizationId", "departmentId",
           "edgeNodeId", "allowedPortals", "isActive", "lastLogin", "employeeId"
    FROM users
    WHERE username = ${username} OR id = ${externalUserId} OR "employeeId" = ${externalUserId}
    LIMIT 1
  `;
  const user = mapMainUser(rows[0]);
  if (!user) return null;
  return enrichUser(user);
}

async function findAll(scope = {}) {
  const { organizationId, branchId, edgeNodeId } = scope;

  if (!organizationId || !branchId || !edgeNodeId) {
    return [];
  }

  const rows = await prisma.$queryRaw`
    SELECT id, email, username, role, "organizationId", "departmentId",
           "edgeNodeId", "allowedPortals", "isActive", "lastLogin", "employeeId"
    FROM users
    WHERE "organizationId" = ${organizationId}
      AND "departmentId" = ${branchId}
      AND "edgeNodeId" = ${edgeNodeId}
    ORDER BY username ASC
    LIMIT 500
  `;

  return rows
    .map(mapMainUser)
    .filter((u) => isEdgePortalRole(u.cloudRole));
}

async function createUser(data) {
  throw new Error('createUser is disabled — provision edge users from GARUDA Cloud Super Admin');
}

async function updateUser(id, data) {
  throw new Error('updateUser is disabled — manage edge users from GARUDA Cloud Super Admin');
}

async function updateLastLogin(id) {
  await prisma.$executeRaw`
    UPDATE users SET "lastLogin" = NOW(), "updatedAt" = NOW() WHERE id = ${id}
  `;
  return findById(id);
}

async function deleteAllUsers() {
  throw new Error('deleteAllUsers is disabled — GARUDA MAIN users table is protected');
}

module.exports = {
  findByUsername,
  findByUsernameWithPassword,
  findById,
  findByExternalId,
  findByUsernameOrExternalId,
  findAll,
  createUser,
  updateUser,
  updateLastLogin,
  deleteAllUsers,
  comparePassword,
  toAuthJSON,
  formatRequestUser,
  mapMainUser,
  isEdgePortalRole,
};
