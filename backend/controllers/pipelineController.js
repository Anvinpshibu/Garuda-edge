const cameraService = require('../services/cameraService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getStatus = asyncHandler(async (req, res) => {
  const data = await cameraService.getPipelineStatus(req.user);
  return success(res, data);
});

const getDiagnostics = asyncHandler(async (req, res) => {
  const data = await cameraService.getPipelineDiagnostics(req.params.camera_id, req.user);
  return success(res, data);
});

const startPipeline = asyncHandler(async (req, res) => {
  const cameraId = req.body.camera_id || req.params.camera_id;
  if (!cameraId) {
    const err = new Error('camera_id is required');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }
  const data = await cameraService.startCameraPipeline(cameraId, req.user, req.body);
  return success(res, data);
});

const stopPipeline = asyncHandler(async (req, res) => {
  const cameraId = req.body.camera_id || req.params.camera_id;
  if (!cameraId) {
    const err = new Error('camera_id is required');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }
  const data = await cameraService.stopCameraPipeline(cameraId, req.user);
  return success(res, data);
});

const restartPipeline = asyncHandler(async (req, res) => {
  const cameraId = req.body.camera_id || req.params.camera_id;
  if (!cameraId) {
    const err = new Error('camera_id is required');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }
  const data = await cameraService.restartCameraPipeline(cameraId, req.user);
  return success(res, data);
});

module.exports = {
  getStatus,
  getDiagnostics,
  startPipeline,
  stopPipeline,
  restartPipeline,
};
