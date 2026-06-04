const watchService = require('../services/watchService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

function createWatchHandler(fetcher) {
  return asyncHandler(async (req, res) => {
    const data = await fetcher(req.query, req.user);
    return success(res, data);
  });
}

const getHeadcount = createWatchHandler(watchService.getHeadcount);
const getCrowd = createWatchHandler(watchService.getCrowd);
const getDeviceHealth = createWatchHandler(watchService.getDeviceHealth);
const getAlerts = createWatchHandler(watchService.getAlerts);
const getIncidents = createWatchHandler(watchService.getIncidents);
const getLatest = createWatchHandler(watchService.getLatest);
const getFeed = createWatchHandler(watchService.getFeed);

module.exports = {
  getHeadcount,
  getCrowd,
  getDeviceHealth,
  getAlerts,
  getIncidents,
  getLatest,
  getFeed,
};
