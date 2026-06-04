const {
  findMockUserById,
  validateMockCredentials,
  toAuthUser,
  toRequestUser,
  generateMockAccessToken,
} = require('../config/mockUsers');
const {
  getAccessTokenTtlSeconds,
  generateOpaqueRefreshToken,
  hashRefreshToken,
  verifyAccessToken,
} = require('../services/tokenService');
const { getPermissionsForRole } = require('../rbac/permissions');
const { error } = require('../utils/apiResponse');
const { extractAccessToken } = require('./tokenExtract');

/** @type {Map<string, { userId: string, expiresAt: number }>} */
const refreshTokenStore = new Map();

function isMockAuthEnabled() {
  return process.env.MOCK_AUTH !== 'false';
}

function storeRefreshToken(refreshToken, userId) {
  const tokenHash = hashRefreshToken(refreshToken);
  refreshTokenStore.set(tokenHash, {
    userId,
    expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
  });
}

function consumeRefreshToken(refreshToken) {
  if (!refreshToken) return null;
  const tokenHash = hashRefreshToken(refreshToken);
  const record = refreshTokenStore.get(tokenHash);
  if (!record || record.expiresAt < Date.now()) {
    refreshTokenStore.delete(tokenHash);
    return null;
  }
  refreshTokenStore.delete(tokenHash);
  return findMockUserById(record.userId);
}

function revokeRefreshToken(refreshToken) {
  if (!refreshToken) return;
  refreshTokenStore.delete(hashRefreshToken(refreshToken));
}

function issueMockSession(user) {
  const token = generateMockAccessToken(user);
  const refreshToken = generateOpaqueRefreshToken();
  storeRefreshToken(refreshToken, user.id);

  return {
    token,
    access_token: token,
    user: toAuthUser(user),
    expires_in: getAccessTokenTtlSeconds(),
    refreshToken,
  };
}

function resolveMockUserFromToken(token) {
  const decoded = verifyAccessToken(token);
  if (!decoded?.sub) return null;
  return findMockUserById(decoded.sub);
}

const authenticateMockToken = async (req, res, next) => {
  try {
    const token = extractAccessToken(req);
    if (!token) {
      return error(res, 'Authentication required', 401, 'AUTH_REQUIRED');
    }

    const user = resolveMockUserFromToken(token);
    if (!user) {
      return error(res, 'Invalid or expired access token', 401, 'ACCESS_TOKEN_INVALID');
    }

    req.auth = { token, claims: verifyAccessToken(token) };
    req.user = toRequestUser(user);
    req.user.permissions = getPermissionsForRole(user.role);

    return next();
  } catch (err) {
    return error(
      res,
      err.message || 'Authentication failed',
      err.statusCode || 401,
      err.code || 'AUTH_FAILED'
    );
  }
};

function mockUserHasPermission(user, permission) {
  const permissions = user.permissions?.length
    ? user.permissions
    : getPermissionsForRole(user.role);
  return permissions.includes(permission);
}

module.exports = {
  isMockAuthEnabled,
  issueMockSession,
  refreshMockSession: (refreshToken) => {
    const user = consumeRefreshToken(refreshToken);
    if (!user) {
      const err = new Error('Refresh token invalid or expired');
      err.statusCode = 401;
      err.code = 'REFRESH_TOKEN_INVALID';
      throw err;
    }
    return issueMockSession(user);
  },
  revokeRefreshToken,
  authenticateMockToken,
  mockUserHasPermission,
  resolveMockUserFromToken,
};
