const { body, validationResult } = require('express-validator');
const env = require('../config/env');
const { error } = require('../utils/apiResponse');

const LOG_LEVELS = ['debug', 'info', 'warn', 'error'];
const MEDIA_TYPES = ['snapshot', 'clip', 'thumbnail', 'playback'];

const scopeFields = [
  body('organization_id').trim().notEmpty().withMessage('organization_id is required'),
  body('branch_id').trim().notEmpty().withMessage('branch_id is required'),
  body('edge_node_id').trim().notEmpty().withMessage('edge_node_id is required'),
];

const eventIngestValidation = [
  ...scopeFields,
  body('feature_key').trim().notEmpty().withMessage('feature_key is required'),
  body('message').trim().notEmpty().withMessage('message is required'),
  body('log_level')
    .optional()
    .isIn(LOG_LEVELS)
    .withMessage(`log_level must be one of: ${LOG_LEVELS.join(', ')}`),
  body('payload').optional().isObject().withMessage('payload must be a JSON object'),
  body('source').optional().isString().withMessage('source must be a string'),
  body('correlation_id').optional().isString().withMessage('correlation_id must be a string'),
  body('recorded_at').optional().isISO8601().withMessage('recorded_at must be a valid ISO8601 date'),
];

const featureLogBodyValidation = [
  body('feature_log').isObject().withMessage('feature_log is required and must be an object'),
  body('feature_log.organization_id').trim().notEmpty().withMessage('feature_log.organization_id is required'),
  body('feature_log.branch_id').trim().notEmpty().withMessage('feature_log.branch_id is required'),
  body('feature_log.edge_node_id').trim().notEmpty().withMessage('feature_log.edge_node_id is required'),
  body('feature_log.feature_key').trim().notEmpty().withMessage('feature_log.feature_key is required'),
  body('feature_log.message').trim().notEmpty().withMessage('feature_log.message is required'),
  body('feature_log.log_level')
    .optional()
    .isIn(LOG_LEVELS)
    .withMessage(`feature_log.log_level must be one of: ${LOG_LEVELS.join(', ')}`),
  body('feature_log.payload').optional().isObject().withMessage('feature_log.payload must be a JSON object'),
  body('feature_log.source').optional().isString(),
  body('feature_log.correlation_id').optional().isString(),
  body('feature_log.recorded_at').optional().isISO8601(),
];

const alertIngestValidation = [
  ...featureLogBodyValidation,
  body('media').isObject().withMessage('media is required and must be an object'),
  body('media.media_type')
    .optional()
    .isIn(MEDIA_TYPES)
    .withMessage(`media.media_type must be one of: ${MEDIA_TYPES.join(', ')}`),
  body('media.storage_path').optional().isString(),
  body('media.storage_url').optional().isString(),
  body('media.image_url').optional().isString(),
  body('media.image_path').optional().isString(),
  body('media.video_url').optional().isString(),
  body('media.snapshot_url').optional().isString(),
  body('media.mime_type').optional().isString(),
  body('media.size_bytes').optional().isInt({ min: 0 }).withMessage('media.size_bytes must be a non-negative integer'),
  body('media.metadata').optional().isObject().withMessage('media.metadata must be a JSON object'),
  body('media.alert_id').optional().isString(),
  body('media.detection_id').optional().isString(),
  body('media.camera_id').optional().isString(),
  body('media.captured_at').optional().isISO8601(),
];

function handleEdgeValidationErrors(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return error(res, 'Validation failed', 400, 'VALIDATION_ERROR', result.array());
  }

  return next();
}

function requireEdgeIngestKey(req, res, next) {
  const configuredKey = env.edgeIngestApiKey;

  if (!configuredKey) {
    return next();
  }

  const headerKey = req.headers['x-edge-ingest-key'] || req.headers['x-api-key'];
  if (headerKey !== configuredKey) {
    return error(res, 'Invalid or missing edge ingest API key', 401, 'EDGE_INGEST_UNAUTHORIZED');
  }

  return next();
}

module.exports = {
  eventIngestValidation,
  alertIngestValidation,
  handleEdgeValidationErrors,
  requireEdgeIngestKey,
  LOG_LEVELS,
  MEDIA_TYPES,
};
