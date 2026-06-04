const cameraService = require('../services/cameraService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listCameras = asyncHandler(async (req, res) => {
  const data = await cameraService.listCameras(req.query, req.user);
  return success(res, data);
});

const getCamera = asyncHandler(async (req, res) => {
  const data = await cameraService.getCamera(req.params.id, req.user, req.query);
  return success(res, data);
});

const createCamera = asyncHandler(async (req, res) => {
  const data = await cameraService.createCamera(req.body, req.user);
  return success(res, data, 201);
});

const updateCamera = asyncHandler(async (req, res) => {
  const data = await cameraService.updateCamera(req.params.id, req.body, req.user);
  return success(res, data);
});

const deleteCamera = asyncHandler(async (req, res) => {
  const data = await cameraService.deleteCamera(req.params.id, req.user);
  return success(res, data);
});

const getLatestDetections = asyncHandler(async (req, res) => {
  const data = await cameraService.getLatestDetections(req.params.id, req.user, req.query);
  return success(res, data);
});

module.exports = {
  listCameras,
  getCamera,
  createCamera,
  updateCamera,
  deleteCamera,
  getLatestDetections,
};
