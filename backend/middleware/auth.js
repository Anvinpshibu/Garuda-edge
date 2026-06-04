const { verifyAccessToken } = require('../services/tokenService');
const {
  validateSessionForUser,
  userHasPermission,
  formatRequestUser,
} = require('../services/authService');
const {
  isMockAuthEnabled,
  authenticateMockToken,
  mockUserHasPermission,
} = require('./mockAuthMiddleware');
const { hasEdgePortalAccess } = require('../config/cloudRoles');
const { error } = require('../utils/apiResponse');
const { extractAccessToken } = require('./tokenExtract');

const authenticateTokenDb = async (req, res, next) => {
  try {
    const token = extractAccessToken(req);

    if (!token) {
      return error(res, 'Authentication required', 401, 'AUTH_REQUIRED');
    }

    const decoded = verifyAccessToken(token);
    if (!decoded?.sub) {
      return error(res, 'Invalid or expired access token', 401, 'ACCESS_TOKEN_INVALID');
    }

    const allowedPortals = decoded.allowed_portals || decoded.allowedPortals || ['edge'];
    if (!allowedPortals.map((p) => String(p).toLowerCase()).includes('edge')) {
      return error(res, 'Access denied: edge portal required', 403, 'EDGE_PORTAL_FORBIDDEN');
    }

    const user = await validateSessionForUser(decoded.sub);
    if (!hasEdgePortalAccess(user)) {
      return error(res, 'Access denied: edge portal required', 403, 'EDGE_PORTAL_FORBIDDEN');
    }

    req.auth = {
      token,
      claims: decoded,
    };
    req.user = formatRequestUser(user);
    req.userDocument = user;

    const { getJwtScope } = require('../db/scopeResolver');
    req.scope = getJwtScope(req.user);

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

const authenticateToken = isMockAuthEnabled() ? authenticateMockToken : authenticateTokenDb;

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return error(res, 'Access denied: insufficient role', 403, 'ROLE_FORBIDDEN');
  }

  return next();
};

const authorizePermission = (permission) => (req, res, next) => {
  const hasPermission = isMockAuthEnabled()
    ? mockUserHasPermission(req.user, permission)
    : userHasPermission(req.user, permission);

  if (!req.user || !hasPermission) {
    return error(res, 'Access denied: insufficient permission', 403, 'PERMISSION_FORBIDDEN');
  }

  return next();
};

module.exports = {
  authenticateToken,
  authorizeRoles,
  authorizePermission,
  extractAccessToken,
};
