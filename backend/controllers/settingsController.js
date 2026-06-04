const settingsService = require('../services/settingsService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getSettings = asyncHandler(async (req, res) => {
  const data = await settingsService.getSettings(req.user, req.query);
  return success(res, data);
});

const patchSettings = asyncHandler(async (req, res) => {
  const data = await settingsService.patchSettings(req.user, req.body);
  return success(res, data);
});

module.exports = { getSettings, patchSettings };
