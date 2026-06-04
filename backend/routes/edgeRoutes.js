const express = require('express');
const { ingestEvent } = require('../controllers/edgeEventController');
const { ingestAlert } = require('../controllers/edgeAlertController');
const {
  eventIngestValidation,
  alertIngestValidation,
  handleEdgeValidationErrors,
  requireEdgeIngestKey,
} = require('../validators/edgeValidators');

const router = express.Router();

router.post(
  '/event',
  requireEdgeIngestKey,
  eventIngestValidation,
  handleEdgeValidationErrors,
  ingestEvent
);

router.post(
  '/alert',
  requireEdgeIngestKey,
  alertIngestValidation,
  handleEdgeValidationErrors,
  ingestAlert
);

module.exports = router;
