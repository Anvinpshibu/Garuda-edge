const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { getPermissionsForRole } = require('../rbac/permissions');
const { getAccessTokenTtlSeconds } = require('../services/tokenService');

/**
 * Temporary hardcoded users — plain-text passwords, no DB/Prisma/Supabase/bcrypt.
 */
const MOCK_USERS = {
  security1: {
    id: 'usr_mock_security1',
    username: 'security1',
    password: 'Security@123',
    role: 'security',
    organizationId: 'org_garuda_001',
    branchId: 'branch_hq_001',
    edgeNodeId: 'edge_node_001',
    email: 'security1@edge.local',
    fullName: 'Security Operator',
    organizationName: 'GARUDA HQ',
    branchName: 'Main Branch',
    edgeNodeName: 'Edge Node 001',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  edgeadmin: {
    id: 'usr_mock_edgeadmin',
    username: 'edgeadmin',
    password: 'EdgeAdmin@123',
    role: 'edge_admin',
    organizationId: 'org_garuda_001',
    branchId: 'branch_hq_001',
    edgeNodeId: 'edge_node_001',
    email: 'edgeadmin@edge.local',
    fullName: 'Edge Administrator',
    organizationName: 'GARUDA HQ',
    branchName: 'Main Branch',
    edgeNodeName: 'Edge Node 001',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
};

function findMockUserByUsername(username) {
  const key = String(username || '').trim().toLowerCase();
  return MOCK_USERS[key] || null;
}

function findMockUserById(userId) {
  return Object.values(MOCK_USERS).find((u) => u.id === userId) || null;
}

function validateMockCredentials(username, password) {
  const user = findMockUserByUsername(username);
  if (!user) return null;
  if (String(password) !== user.password) return null;
  return user;
}

function toAuthUser(user) {
  return {
    user_id: user.id,
    id: user.id,
    username: user.username,
    role: user.role,
    organization_id: user.organizationId,
    branch_id: user.branchId,
    edge_node_id: user.edgeNodeId,
    allowed_portals: ['edge'],
    permissions: getPermissionsForRole(user.role),
    is_active: true,
  };
}

function toRequestUser(user) {
  return toAuthUser(user);
}

function generateMockAccessToken(user) {
  const payload = {
    sub: user.id,
    user_id: user.id,
    username: user.username,
    role: user.role,
    organization_id: user.organizationId,
    branch_id: user.branchId,
    edge_node_id: user.edgeNodeId,
    allowed_portals: ['edge'],
    permissions: getPermissionsForRole(user.role),
  };

  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.accessTokenTtl || '15m',
  });
}

module.exports = {
  MOCK_USERS,
  findMockUserByUsername,
  findMockUserById,
  validateMockCredentials,
  toAuthUser,
  toRequestUser,
  generateMockAccessToken,
};
