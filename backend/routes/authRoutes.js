const express = require('express');
const {
  login,
  refresh,
  logout,
  getMe,
  validateSession,
  getPermissions,
} = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { loginValidation, handleValidationErrors } = require('../middleware/validateAuth');

const router = express.Router();

router.post('/login', loginValidation, handleValidationErrors, login);
router.post('/refresh', refresh);
router.post('/logout', authenticateToken, logout);
router.get('/me', authenticateToken, getMe);
router.get('/session', authenticateToken, validateSession);
router.get('/permissions', authenticateToken, getPermissions);

module.exports = router;
