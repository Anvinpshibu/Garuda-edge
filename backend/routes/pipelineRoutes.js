const express = require('express');
const {
  getStatus,
  getDiagnostics,
  startPipeline,
  stopPipeline,
  restartPipeline,
} = require('../controllers/pipelineController');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { PERMISSIONS } = require('../rbac/permissions');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);

router.get('/status', authorizePermission(PERMISSIONS.RUNTIME_VIEW), getStatus);
router.get('/diagnostics/:camera_id', authorizePermission(PERMISSIONS.RUNTIME_VIEW), getDiagnostics);
router.post('/start', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), startPipeline);
router.post('/stop', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), stopPipeline);
router.post('/restart', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), restartPipeline);

module.exports = router;
