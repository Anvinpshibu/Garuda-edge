const { resolveScope } = require('../db/scopeResolver');
const { error } = require('../utils/apiResponse');

/**
 * Attach JWT-enforced scope to req.scope after authentication.
 * Rejects attempts to access another org/branch/edge node via query/body params.
 */
function attachScope(req, res, next) {
  if (!req.user) {
    return error(res, 'Authentication required', 401, 'AUTH_REQUIRED');
  }

  try {
    const source = {
      ...(req.query || {}),
      ...(req.body || {}),
    };
    req.scope = resolveScope(source, req.user);
    return next();
  } catch (err) {
    return error(
      res,
      err.message || 'Scope validation failed',
      err.statusCode || 403,
      err.code || 'SCOPE_FORBIDDEN'
    );
  }
}

module.exports = {
  attachScope,
};
