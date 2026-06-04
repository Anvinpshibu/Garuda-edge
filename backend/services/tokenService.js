const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { getPermissionsForRole } = require('../rbac/permissions');

function parseExpiryToSeconds(value) {
  if (typeof value === 'number') return value;
  const match = /^(\d+)([smhd])$/.exec(value);
  if (!match) return 900;

  const amount = Number(match[1]);
  const unit = match[2];

  switch (unit) {
    case 's':
      return amount;
    case 'm':
      return amount * 60;
    case 'h':
      return amount * 3600;
    case 'd':
      return amount * 86400;
    default:
      return 900;
  }
}

function generateAccessToken(user) {
  const permissions = user.permissions?.length
    ? user.permissions
    : getPermissionsForRole(user.role);

  const allowedPortals = user.allowedPortals || ['edge'];

  const payload = {
    sub: user.id,
    user_id: user.externalUserId || user.id,
    username: user.username,
    role: user.role,
    cloud_role: user.cloudRole || user.role,
    organization_id: user.organizationId,
    organizationId: user.organizationId,
    branch_id: user.branchId,
    departmentId: user.branchId,
    edge_node_id: user.edgeNodeId,
    edgeNodeId: user.edgeNodeId,
    allowed_portals: allowedPortals,
    allowedPortals,
    permissions,
  };

  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.accessTokenTtl,
  });
}

function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch (error) {
    return null;
  }
}

function getAccessTokenTtlSeconds() {
  return parseExpiryToSeconds(env.accessTokenTtl);
}

function generateOpaqueRefreshToken() {
  return crypto.randomBytes(48).toString('hex');
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getRefreshTokenExpiryDate() {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + env.refreshTokenTtlDays);
  return expiresAt;
}

module.exports = {
  generateAccessToken,
  verifyAccessToken,
  getAccessTokenTtlSeconds,
  generateOpaqueRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiryDate,
};
