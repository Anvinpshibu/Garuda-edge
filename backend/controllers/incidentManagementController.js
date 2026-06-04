const alertWorkflowService = require('../services/alertWorkflowService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listIncidents = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.listIncidents(req.query, req.user);
  return success(res, data);
});

const createIncident = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.createIncident(req.user, req.body);
  return success(res, data, 201);
});

module.exports = {
  listIncidents,
  createIncident,
};
