const alertWorkflowService = require('../services/alertWorkflowService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getTimeline = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.getTimeline(req.params.id, req.user);
  return success(res, data);
});

const acknowledge = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.acknowledgeAlert(req.params.id, req.user, req.body);
  return success(res, data);
});

const resolveAlert = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.resolveAlert(req.params.id, req.user, req.body);
  return success(res, data);
});

const falsePositive = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.markFalsePositive(req.params.id, req.user, req.body);
  return success(res, data);
});

const assign = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.assignAlert(req.params.id, req.user, req.body);
  return success(res, data);
});

const addNote = asyncHandler(async (req, res) => {
  const data = await alertWorkflowService.addNote(req.params.id, req.user, req.body);
  return success(res, data);
});

module.exports = {
  getTimeline,
  acknowledge,
  resolveAlert,
  falsePositive,
  assign,
  addNote,
};
