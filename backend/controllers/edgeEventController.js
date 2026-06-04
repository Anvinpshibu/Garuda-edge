const edgeEventService = require('../services/edgeEventService');
const { toFeatureLogJSON } = require('../db/mappers');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const ingestEvent = asyncHandler(async (req, res) => {
  const featureLog = await edgeEventService.ingestEvent(req.body);

  return success(
    res,
    {
      log_id: featureLog.logId,
      feature_log: toFeatureLogJSON(featureLog),
    },
    201
  );
});

module.exports = {
  ingestEvent,
};
