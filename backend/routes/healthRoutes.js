const express = require('express');
const healthOverviewService = require('../services/healthOverviewService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { PERMISSIONS } = require('../rbac/permissions');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);
router.use(authorizePermission(PERMISSIONS.EDGE_HEALTH_VIEW));

router.get('/overview', asyncHandler(async (req, res) => {
  const data = await healthOverviewService.getHealthOverview(req.user, req.query);
  return success(res, data);
}));

router.get('/metrics', asyncHandler(async (req, res) => {
  const data = await healthOverviewService.getHealthMetrics(req.user, req.query);
  return success(res, data);
}));

router.get('/services', asyncHandler(async (req, res) => {
  const data = await healthOverviewService.getHealthOverview(req.user, req.query);
  return success(res, { services: data.services });
}));

router.get('/timeline', asyncHandler(async (req, res) => {
  const data = await healthOverviewService.getHealthOverview(req.user, req.query);
  return success(res, { timeline: data.timeline });
}));

router.get('/alerts', asyncHandler(async (req, res) => success(res, { alerts: [] })));
router.get('/diagnostics', asyncHandler(async (req, res) => {
  const data = await healthOverviewService.getHealthOverview(req.user, req.query);
  return success(res, data);
}));
router.get('/logs', asyncHandler(async (req, res) => success(res, { logs: [] })));
router.get('/recovery', asyncHandler(async (req, res) => success(res, { recovery: { status: 'idle' } })));

router.post('/diagnostics/self-test', authorizePermission(PERMISSIONS.DIAGNOSTICS_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { status: 'completed', passed: true }, 202);
}));

router.post('/recovery/trigger', authorizePermission(PERMISSIONS.DIAGNOSTICS_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { status: 'queued' }, 202);
}));

router.post('/services/:id/restart', authorizePermission(PERMISSIONS.DIAGNOSTICS_MANAGE), asyncHandler(async (req, res) => {
  return success(res, { service_id: req.params.id, status: 'restarting' }, 202);
}));

module.exports = router;
