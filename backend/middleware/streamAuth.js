const { verifyAccessToken } = require('../services/tokenService');
const { isMockAuthEnabled, resolveMockUserFromToken } = require('../middleware/mockAuthMiddleware');
const { toRequestUser } = require('../config/mockUsers');
const { validateSessionForUser, formatRequestUser } = require('../services/authService');
const { error } = require('../utils/apiResponse');
const { extractAccessToken } = require('./tokenExtract');

function extractStreamToken(req) {
  const headerToken = extractAccessToken(req);
  if (headerToken) return headerToken;

  const queryToken = req.query?.token || req.query?.access_token;
  if (typeof queryToken === 'string' && queryToken.trim()) {
    return queryToken.trim();
  }

  return null;
}

async function resolveStreamUser(token) {
  if (isMockAuthEnabled()) {
    const user = resolveMockUserFromToken(token);
    return user ? toRequestUser(user) : null;
  }

  const decoded = verifyAccessToken(token);
  if (!decoded?.sub) return null;
  const user = await validateSessionForUser(decoded.sub);
  return formatRequestUser(user);
}

async function authenticateStream(req, res, next) {
  try {
    const token = extractStreamToken(req);
    if (!token) {
      return error(res, 'Authentication required for stream access', 401, 'AUTH_REQUIRED');
    }

    const user = await resolveStreamUser(token);
    if (!user) {
      return error(res, 'Invalid or expired access token', 401, 'ACCESS_TOKEN_INVALID');
    }

    req.auth = { token, claims: verifyAccessToken(token) };
    req.user = user;

    return next();
  } catch (err) {
    return error(
      res,
      err.message || 'Stream authentication failed',
      err.statusCode || 401,
      err.code || 'AUTH_FAILED'
    );
  }
}

module.exports = {
  authenticateStream,
  extractStreamToken,
};
