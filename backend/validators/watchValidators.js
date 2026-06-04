const { query, validationResult } = require('express-validator');
const { error } = require('../utils/apiResponse');
const { MAX_LIMIT } = require('../repositories/watchQuery');

const watchQueryValidation = [
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: MAX_LIMIT })
    .withMessage(`limit must be between 1 and ${MAX_LIMIT}`),
  query('feature_key').optional().isString().trim().notEmpty(),
  query('organization_id').optional().isString().trim().notEmpty(),
  query('branch_id').optional().isString().trim().notEmpty(),
  query('edge_node_id').optional().isString().trim().notEmpty(),
  query('start_date').optional().isISO8601().withMessage('start_date must be a valid ISO8601 date'),
  query('end_date').optional().isISO8601().withMessage('end_date must be a valid ISO8601 date'),
  query('log_level').optional().isIn(['debug', 'info', 'warn', 'error']),
  query('media_type').optional().isIn(['snapshot', 'clip', 'thumbnail', 'playback']),
  query('alert_id').optional().isString(),
  query('camera_id').optional().isString(),
];

function handleWatchValidationErrors(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return error(res, 'Validation failed', 400, 'VALIDATION_ERROR', result.array());
  }

  return next();
}

module.exports = {
  watchQueryValidation,
  handleWatchValidationErrors,
};
