const express = require('express');
const {
  login,
  refresh,
  logout,
  getMe,
  validateSession,
  getPermissions,
} = require('../controllers/mockAuthController');
const { authenticateMockToken } = require('../middleware/mockAuthMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', authenticateMockToken, logout);
router.get('/me', authenticateMockToken, getMe);
router.get('/session', authenticateMockToken, validateSession);
router.get('/permissions', authenticateMockToken, getPermissions);

module.exports = router;
