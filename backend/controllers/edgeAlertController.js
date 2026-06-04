const edgeAlertService = require('../services/edgeAlertService');
const { toFeatureLogJSON, toAlertMediaJSON } = require('../db/mappers');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const ingestAlert = asyncHandler(async (req, res) => {
  const { feature_log: featureLogInput, media: mediaInput } = req.body;
  const { featureLog, alertMedia } = await edgeAlertService.ingestAlert({
    feature_log: featureLogInput,
    media: mediaInput,
  });

  return success(
    res,
    {
      log_id: featureLog.logId,
      media_id: alertMedia.mediaId,
      feature_log: toFeatureLogJSON(featureLog),
      media: toAlertMediaJSON(alertMedia),
    },
    201
  );
});

module.exports = {
  ingestAlert,
};
