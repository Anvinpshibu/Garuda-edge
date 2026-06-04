const express = require('express');
const {
  getTimeline,
  acknowledge,
  resolveAlert,
  falsePositive,
  assign,
  addNote,
} = require('../controllers/alertWorkflowController');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { PERMISSIONS } = require('../rbac/permissions');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);

router.get('/:id/timeline', authorizePermission(PERMISSIONS.ALERT_VIEW), getTimeline);

router.patch('/:id/acknowledge', authorizePermission(PERMISSIONS.ALERT_ACKNOWLEDGE), acknowledge);
router.patch('/:id/resolve', authorizePermission(PERMISSIONS.ALERT_ACKNOWLEDGE), resolveAlert);
router.patch('/:id/false-positive', authorizePermission(PERMISSIONS.ALERT_ACKNOWLEDGE), falsePositive);
router.patch('/:id/assign', authorizePermission(PERMISSIONS.ALERT_ACKNOWLEDGE), assign);
router.post('/:id/notes', authorizePermission(PERMISSIONS.INCIDENT_NOTE), addNote);

module.exports = router;
