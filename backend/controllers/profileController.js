const profileService = require('../services/profileService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getMe = asyncHandler(async (req, res) => {
  const data = await profileService.getProfile(req.user);
  return success(res, data);
});

const updateMe = asyncHandler(async (req, res) => {
  const data = await profileService.updateProfile(req.user, req.body);
  return success(res, data);
});

const changePassword = asyncHandler(async (req, res) => {
  const data = await profileService.changePassword(req.user, req.body);
  return success(res, data);
});

const uploadAvatar = asyncHandler(async (req, res) => {
  const data = await profileService.uploadAvatar(req.user, req.body);
  return success(res, data, 201);
});

module.exports = { getMe, updateMe, changePassword, uploadAvatar };
