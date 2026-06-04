const express = require('express');
const runtimeService = require('../services/runtimeService');
const inferenceBridge = require('../services/inferenceBridgeService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { PERMISSIONS } = require('../rbac/permissions');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);
router.use(authorizePermission(PERMISSIONS.RUNTIME_VIEW));

router.get('/overview', asyncHandler(async (req, res) => {
  const data = await runtimeService.getRuntimeOverview(req.user, req.query);
  return success(res, data);
}));

router.get('/health', asyncHandler(async (req, res) => {
  const data = await runtimeService.getRuntimeHealth(req.user, req.query);
  return success(res, data);
}));

router.get('/metrics', asyncHandler(async (req, res) => {
  const data = await runtimeService.getRuntimeMetrics(req.user, req.query);
  return success(res, data);
}));

router.get('/diagnostics', asyncHandler(async (req, res) => {
  const data = await runtimeService.getRuntimeDiagnostics(req.user);
  return success(res, data);
}));

router.get('/pipelines', asyncHandler(async (req, res) => {
  const data = await runtimeService.listRuntimePipelines(req.user);
  return success(res, data);
}));

router.get('/logs', asyncHandler(async (req, res) => success(res, { logs: [] })));
router.get('/events', asyncHandler(async (req, res) => success(res, { events: [] })));

router.post('/restart', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { message: 'Runtime restart queued' }, 202);
}));

router.post('/stop', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { message: 'Runtime stop queued' }, 202);
}));

router.post('/start', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { message: 'Runtime start queued' }, 202);
}));

router.post('/recover', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { message: 'Runtime recovery queued' }, 202);
}));

router.post('/pipelines/:id/restart', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), asyncHandler(async (req, res) => {
  const result = await inferenceBridge.restartPipeline(req.params.id);
  return success(res, result);
}));

router.post('/pipelines/:id/stop', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), asyncHandler(async (req, res) => {
  const result = await inferenceBridge.stopPipeline(req.params.id);
  return success(res, result);
}));

router.post('/pipelines/:id/start', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { message: 'Use POST /api/pipeline/start with camera_id' }, 400);
}));

module.exports = router;
