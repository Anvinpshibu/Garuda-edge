const express = require('express');
const { getMe, updateMe, changePassword, uploadAvatar } = require('../controllers/profileController');
const { authenticateToken } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);

router.get('/me', getMe);
router.patch('/me', updateMe);
router.patch('/password', changePassword);
router.post('/avatar', uploadAvatar);

module.exports = router;
