const userRepo = require('../repositories/userRepository');
const refreshTokenRepo = require('../repositories/refreshTokenRepository');
const {
  generateAccessToken,
  getAccessTokenTtlSeconds,
  generateOpaqueRefreshToken,
  hashRefreshToken,
  getRefreshTokenExpiryDate,
} = require('./tokenService');
const { getPermissionsForRole } = require('../rbac/permissions');
const {
  isEdgePortalRole,
  hasEdgePortalAccess,
  normalizeCloudRole,
  assertEdgePortalEligible,
  parseAllowedPortals,
} = require('../config/cloudRoles');
const { validateEdgeScopeAtLogin, fetchUserRoles } = require('./edgeScopeService');

function logEdgeAuth(level, message, meta = {}) {
  const tag = level === 'error' ? '[LOGIN REJECTED]' : '[EDGE AUTH]';
  console.warn(tag, message, meta);
}

async function assertEdgeLoginEligible(user, context = {}) {
  const loginId = context.loginId || user?.username || user?.email || 'unknown';

  if (!user || !user.isActive) {
    logEdgeAuth('error', 'Invalid credentials or inactive account', { loginId, userId: user?.id });
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  const cloudRole = normalizeCloudRole(user.cloudRole || user.role);
  logEdgeAuth('info', 'Login attempt', {
    loginId,
    userId: user.id,
    cloudRole,
    edgeRole: user.role,
    allowedPortals: parseAllowedPortals(user.allowedPortals),
  });

  if (!isEdgePortalRole(cloudRole)) {
    logEdgeAuth('error', '[ROLE VALIDATION FAILED] Role is not edge-eligible', {
      loginId,
      userId: user.id,
      cloudRole,
    });
    const error = new Error('This account is not authorized for GARUDA EDGE');
    error.statusCode = 403;
    error.code = 'EDGE_ROLE_FORBIDDEN';
    throw error;
  }

  try {
    await assertEdgePortalEligible(user);
  } catch (err) {
    logEdgeAuth('error', '[LOGIN REJECTED] Edge portal access denied', {
      loginId,
      userId: user.id,
      code: err.code,
      message: err.message,
    });
    throw err;
  }

  const portals = parseAllowedPortals(user.allowedPortals);
  if (!portals.includes('edge')) {
    logEdgeAuth('error', '[LOGIN REJECTED] allowedPortals missing edge', {
      loginId,
      userId: user.id,
      portals,
    });
    const error = new Error('This account does not have edge portal access');
    error.statusCode = 403;
    error.code = 'EDGE_PORTAL_FORBIDDEN';
    throw error;
  }

  if (!user.organizationId || !user.branchId || !user.edgeNodeId) {
    logEdgeAuth('error', '[EDGE SCOPE INVALID] Missing org/branch/edge assignment', {
      loginId,
      userId: user.id,
      organizationId: user.organizationId,
      branchId: user.branchId,
      edgeNodeId: user.edgeNodeId,
    });
    const error = new Error('Edge user is missing organization, branch, or edge node assignment');
    error.statusCode = 403;
    error.code = 'EDGE_SCOPE_INCOMPLETE';
    throw error;
  }

  const scopeResult = await validateEdgeScopeAtLogin(user);
  const userRoles = await fetchUserRoles(user.id);
  logEdgeAuth('info', 'Scope + userRoles snapshot', {
    loginId,
    userId: user.id,
    userRoles,
    scope: scopeResult.scope,
    failures: scopeResult.failures,
  });

  if (!scopeResult.valid) {
    logEdgeAuth('error', '[EDGE SCOPE INVALID] Runtime scope validation failed', {
      loginId,
      userId: user.id,
      failures: scopeResult.failures,
    });
    const error = new Error(
      `Edge scope invalid: ${scopeResult.failures.join(', ')}`
    );
    error.statusCode = 403;
    error.code = 'EDGE_SCOPE_INVALID';
    error.details = scopeResult;
    throw error;
  }

  logEdgeAuth('info', 'Login eligibility passed', {
    loginId,
    userId: user.id,
    cloudRole,
    organizationId: user.organizationId,
    branchId: user.branchId,
    edgeNodeId: user.edgeNodeId,
  });
}

function buildAuthPayload(user, accessToken) {
  return {
    user: userRepo.toAuthJSON(user),
    access_token: accessToken,
    token_type: 'Bearer',
    expires_in: getAccessTokenTtlSeconds(),
  };
}

async function issueSession(user, metadata = {}) {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateOpaqueRefreshToken();
  const tokenHash = hashRefreshToken(refreshToken);

  if (process.env.EDGE_AUTH_DEBUG === 'true') {
    const decoded = require('./tokenService').verifyAccessToken(accessToken);
    console.log('[EDGE AUTH] JWT payload issued', {
      sub: decoded?.sub,
      role: decoded?.role,
      organizationId: decoded?.organizationId || decoded?.organization_id,
      departmentId: decoded?.departmentId || decoded?.branch_id,
      edgeNodeId: decoded?.edgeNodeId || decoded?.edge_node_id,
      allowedPortals: decoded?.allowedPortals || decoded?.allowed_portals,
    });
  }

  await refreshTokenRepo.create({
    userId: user.id,
    tokenHash,
    expiresAt: getRefreshTokenExpiryDate(),
    userAgent: metadata.userAgent || null,
    ipAddress: metadata.ipAddress || null,
  });

  await userRepo.updateLastLogin(user.id);

  const updatedUser = await userRepo.findById(user.id);

  return {
    auth: buildAuthPayload(updatedUser, accessToken),
    refreshToken,
  };
}

async function loginWithCredentials(username, password, metadata = {}) {
  const loginId = String(username || '').trim();

  const user = await userRepo.findByUsernameWithPassword(loginId);

  if (!user) {
    logEdgeAuth('error', 'User not found', { loginId });
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  const passwordValid = await userRepo.comparePassword(password, user.password);
  if (!passwordValid) {
    logEdgeAuth('error', 'Invalid password', { loginId, userId: user.id });
    const error = new Error('Invalid credentials');
    error.statusCode = 401;
    error.code = 'INVALID_CREDENTIALS';
    throw error;
  }

  console.log('[EDGE LOGIN]', {
    identifier: loginId,
    role: user?.role || user?.cloudRole,
    allowedPortals: parseAllowedPortals(user?.allowedPortals),
    edgeNodeId: user?.edgeNodeId,
  });

  await assertEdgeLoginEligible(user, { loginId });

  return issueSession(user, metadata);
}

async function getUserById(userId) {
  return userRepo.findById(userId);
}

async function validateSessionForUser(userId) {
  const user = await userRepo.findById(userId);

  if (!user || !user.isActive) {
    const error = new Error('Session invalid or user inactive');
    error.statusCode = 401;
    error.code = 'SESSION_INVALID';
    throw error;
  }

  if (!hasEdgePortalAccess(user) || !isEdgePortalRole(user.cloudRole)) {
    const error = new Error('Session invalid for edge portal');
    error.statusCode = 401;
    error.code = 'EDGE_PORTAL_FORBIDDEN';
    throw error;
  }

  await assertEdgeLoginEligible(user, { loginId: user.username });

  return user;
}

async function refreshSession(refreshToken, metadata = {}) {
  if (!refreshToken) {
    const error = new Error('Refresh token required');
    error.statusCode = 401;
    error.code = 'REFRESH_TOKEN_MISSING';
    throw error;
  }

  const tokenHash = hashRefreshToken(refreshToken);
  const storedToken = await refreshTokenRepo.findValid(tokenHash);

  if (!storedToken) {
    const error = new Error('Refresh token invalid or expired');
    error.statusCode = 401;
    error.code = 'REFRESH_TOKEN_INVALID';
    throw error;
  }

  const user = await userRepo.findById(storedToken.userId);
  if (!user || !user.isActive) {
    await refreshTokenRepo.revoke(storedToken.id);

    const error = new Error('Session invalid or user inactive');
    error.statusCode = 401;
    error.code = 'SESSION_INVALID';
    throw error;
  }

  await assertEdgeLoginEligible(user, { loginId: user.username });

  const newRefreshToken = generateOpaqueRefreshToken();
  const newTokenHash = hashRefreshToken(newRefreshToken);

  await refreshTokenRepo.revoke(storedToken.id, newTokenHash);

  await refreshTokenRepo.create({
    userId: user.id,
    tokenHash: newTokenHash,
    expiresAt: getRefreshTokenExpiryDate(),
    userAgent: metadata.userAgent || storedToken.userAgent,
    ipAddress: metadata.ipAddress || storedToken.ipAddress,
  });

  const accessToken = generateAccessToken(user);

  return {
    auth: buildAuthPayload(user, accessToken),
    refreshToken: newRefreshToken,
  };
}

async function revokeSession(refreshToken, userId = null) {
  if (!refreshToken) return;

  const tokenHash = hashRefreshToken(refreshToken);
  const storedToken = await refreshTokenRepo.findValid(tokenHash);

  if (storedToken && (!userId || storedToken.userId === userId)) {
    await refreshTokenRepo.revoke(storedToken.id);
  }
}

async function revokeAllUserSessions(userId) {
  await refreshTokenRepo.revokeAllForUser(userId);
}

function userHasPermission(user, permission) {
  const permissions = user.permissions?.length
    ? user.permissions
    : getPermissionsForRole(user.role);

  return permissions.includes(permission);
}

function formatRequestUser(user) {
  return userRepo.formatRequestUser(user);
}

module.exports = {
  loginWithCredentials,
  issueSession,
  getUserById,
  validateSessionForUser,
  refreshSession,
  revokeSession,
  revokeAllUserSessions,
  userHasPermission,
  formatRequestUser,
  buildAuthPayload,
  assertEdgeLoginEligible,
};
