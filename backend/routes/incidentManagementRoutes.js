const express = require('express');
const {
  listIncidents,
  createIncident,
} = require('../controllers/incidentManagementController');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { PERMISSIONS } = require('../rbac/permissions');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);

router.get('/', authorizePermission(PERMISSIONS.ALERT_VIEW), listIncidents);
router.post('/', authorizePermission(PERMISSIONS.ALERT_ACKNOWLEDGE), createIncident);

module.exports = router;
