const express = require('express');
const {
  listStreams,
  getPlayback,
  getStatus,
  startStream,
  stopStream,
  restartStream,
  getDiagnostics,
  takeSnapshot,
  serveHlsAsset,
} = require('../controllers/streamController');
const { authenticateToken, authorizePermission } = require('../middleware/auth');
const { attachScope } = require('../middleware/scope');
const { authenticateStream } = require('../middleware/streamAuth');
const { PERMISSIONS } = require('../rbac/permissions');

const apiRouter = express.Router();
const hlsRouter = express.Router();

apiRouter.use(authenticateToken);
apiRouter.use(attachScope);

apiRouter.get('/', authorizePermission(PERMISSIONS.MONITORING_VIEW), listStreams);
apiRouter.get('/:cameraId/playback', authorizePermission(PERMISSIONS.MONITORING_VIEW), getPlayback);
apiRouter.get('/:cameraId/status', authorizePermission(PERMISSIONS.MONITORING_VIEW), getStatus);
apiRouter.get('/:cameraId/diagnostics', authorizePermission(PERMISSIONS.MONITORING_VIEW), getDiagnostics);
apiRouter.post('/:cameraId/start', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), startStream);
apiRouter.post('/:cameraId/stop', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), stopStream);
apiRouter.post('/:cameraId/restart', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), restartStream);
apiRouter.post('/:cameraId/snapshot', authorizePermission(PERMISSIONS.RUNTIME_MANAGE), takeSnapshot);

hlsRouter.get('/:cameraId/:filename', authenticateStream, serveHlsAsset);

module.exports = {
  apiRouter,
  hlsRouter,
};
