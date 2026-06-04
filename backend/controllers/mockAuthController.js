const { issueMockSession, refreshMockSession, revokeRefreshToken } = require('../middleware/mockAuthMiddleware');
const { validateMockCredentials } = require('../config/mockUsers');
const { success, error } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  getClearRefreshCookieOptions,
} = require('../config/cookies');
const env = require('../config/env');

function setRefreshTokenCookie(res, refreshToken) {
  const maxAgeMs = env.refreshTokenTtlDays * 24 * 60 * 60 * 1000;
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions(maxAgeMs));
}

function clearRefreshTokenCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());
}

const login = asyncHandler(async (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');

  // Plain-text credential check — no database, no bcrypt
  const user = validateMockCredentials(username, password);
  if (!user) {
    return error(res, 'Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const session = issueMockSession(user);
  setRefreshTokenCookie(res, session.refreshToken);

  return res.status(200).json({
    success: true,
    token: session.token,
    access_token: session.token,
    user: {
      username: user.username,
      role: user.role,
      user_id: user.id,
      organization_id: user.organizationId,
      branch_id: user.branchId,
      edge_node_id: user.edgeNodeId,
      permissions: session.user.permissions,
    },
    expires_in: session.expires_in,
  });
});

const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  const session = refreshMockSession(refreshToken);
  setRefreshTokenCookie(res, session.refreshToken);

  return res.status(200).json({
    success: true,
    token: session.token,
    access_token: session.token,
    user: session.user,
    expires_in: session.expires_in,
  });
});

const logout = asyncHandler(async (req, res) => {
  revokeRefreshToken(req.cookies?.[REFRESH_COOKIE_NAME]);
  clearRefreshTokenCookie(res);
  return success(res, { message: 'Logged out successfully' });
});

const getMe = asyncHandler(async (req, res) => {
  return success(res, {
    user: req.user,
    session: { valid: true, expires_in: null },
  });
});

const validateSession = asyncHandler(async (req, res) => {
  return success(res, { valid: true, user: req.user });
});

const getPermissions = asyncHandler(async (req, res) => {
  return success(res, {
    role: req.user.role,
    permissions: req.user.permissions,
  });
});

module.exports = {
  login,
  refresh,
  logout,
  getMe,
  validateSession,
  getPermissions,
};
