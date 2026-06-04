const express = require('express');
const {
  getHeadcount,
  getCrowd,
  getDeviceHealth,
  getAlerts,
  getIncidents,
  getLatest,
  getFeed,
} = require('../controllers/watchController');
const { authenticateToken } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const {
  watchQueryValidation,
  handleWatchValidationErrors,
} = require('../validators/watchValidators');

const router = express.Router();

router.use(authenticateToken);
router.use(attachScope);
router.use(watchQueryValidation, handleWatchValidationErrors);

router.get('/headcount', getHeadcount);
router.get('/crowd', getCrowd);
router.get('/device-health', getDeviceHealth);
router.get('/alerts', getAlerts);
router.get('/incidents', getIncidents);
router.get('/latest', getLatest);
router.get('/feed', getFeed);

module.exports = router;
