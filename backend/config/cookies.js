const env = require('./env');

const REFRESH_COOKIE_NAME = 'refresh_token';

function getRefreshCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: maxAgeMs,
  };
}

function getClearRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'strict',
    path: '/api/auth',
  };
}

module.exports = {
  REFRESH_COOKIE_NAME,
  getRefreshCookieOptions,
  getClearRefreshCookieOptions,
};
