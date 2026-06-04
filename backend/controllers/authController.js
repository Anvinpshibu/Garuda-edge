const authService = require('../services/authService');
const { success, error } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  getClearRefreshCookieOptions,
} = require('../config/cookies');
const env = require('../config/env');
const {
  isMockAuthEnabled,
  issueMockSession,
  refreshMockSession,
  revokeRefreshToken,
} = require('../middleware/mockAuthMiddleware');
const { validateMockCredentials } = require('../config/mockUsers');

function getRequestMetadata(req) {
  return {
    userAgent: req.headers['user-agent'] || null,
    ipAddress: req.ip || null,
  };
}

function setRefreshTokenCookie(res, refreshToken) {
  const maxAgeMs = env.refreshTokenTtlDays * 24 * 60 * 60 * 1000;
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions(maxAgeMs));
}

function clearRefreshTokenCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, getClearRefreshCookieOptions());
}

function buildLoginResponse(res, auth, refreshToken) {
  setRefreshTokenCookie(res, refreshToken);

  return res.status(200).json({
    success: true,
    token: auth.access_token,
    access_token: auth.access_token,
    user: auth.user,
    expires_in: auth.expires_in,
  });
}

async function tryMockDevLogin(username, password) {
  if (!isMockAuthEnabled() || env.nodeEnv === 'production') {
    return null;
  }

  const mockUser = validateMockCredentials(username, password);
  if (!mockUser) return null;

  const session = issueMockSession(mockUser);
  return {
    auth: {
      user: session.user,
      access_token: session.token,
      expires_in: session.expires_in,
    },
    refreshToken: session.refreshToken,
  };
}

const login = asyncHandler(async (req, res) => {
  const username = String(req.body?.username || req.body?.email || '').trim();
  const password = String(req.body?.password || '');

  try {
    const { auth, refreshToken } = await authService.loginWithCredentials(
      username,
      password,
      getRequestMetadata(req)
    );
    console.log('[EDGE LOGIN]', {
      identifier: username,
      role: auth?.user?.role,
      allowedPortals: auth?.user?.allowedPortals,
      edgeNodeId: auth?.user?.edgeNodeId,
    });
    return buildLoginResponse(res, auth, refreshToken);
  } catch (dbErr) {
    console.warn('[LOGIN REJECTED]', {
      username,
      code: dbErr.code || 'LOGIN_FAILED',
      statusCode: dbErr.statusCode || 401,
      message: dbErr.message,
      ip: req.ip,
      details: dbErr.details || undefined,
    });

    const mockResult = await tryMockDevLogin(username, password);
    if (mockResult) {
      console.warn('[Auth] DB login failed — using development mock fallback');
      return buildLoginResponse(res, mockResult.auth, mockResult.refreshToken);
    }
    throw dbErr;
  }
});

const refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  try {
    const { auth, refreshToken: newRefreshToken } = await authService.refreshSession(
      refreshToken,
      getRequestMetadata(req)
    );
    return buildLoginResponse(res, auth, newRefreshToken);
  } catch (dbErr) {
    if (isMockAuthEnabled() && env.nodeEnv !== 'production') {
      const session = refreshMockSession(refreshToken);
      setRefreshTokenCookie(res, session.refreshToken);
      return res.status(200).json({
        success: true,
        token: session.token,
        access_token: session.token,
        user: session.user,
        expires_in: session.expires_in,
      });
    }
    throw dbErr;
  }
});

const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

  try {
    await authService.revokeSession(refreshToken, req.user?.id);
  } catch {
    revokeRefreshToken(refreshToken);
  }
  clearRefreshTokenCookie(res);

  return success(res, { message: 'Logged out successfully' });
});

const getMe = asyncHandler(async (req, res) => {
  return success(res, {
    user: req.user,
    session: {
      valid: true,
      expires_in: null,
    },
  });
});

const validateSession = asyncHandler(async (req, res) => {
  return success(res, {
    valid: true,
    user: req.user,
  });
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
