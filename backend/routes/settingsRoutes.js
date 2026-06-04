const express = require('express');
const { getSettings, patchSettings } = require('../controllers/settingsController');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { PERMISSIONS } = require('../rbac/permissions');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);

router.get('/', authorizePermission(PERMISSIONS.SETTINGS_MANAGE), getSettings);
router.patch('/', authorizePermission(PERMISSIONS.SETTINGS_MANAGE), patchSettings);

module.exports = router;
