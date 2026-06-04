const fs = require('fs');
const path = require('path');
const streamGateway = require('../services/streamGatewayService');
const { success } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const listStreams = asyncHandler(async (req, res) => {
  const streams = streamGateway.listStreams();
  return success(res, { streams, count: streams.length });
});

const getPlayback = asyncHandler(async (req, res) => {
  const data = await streamGateway.getPlayback(req.params.cameraId, req.user);
  return success(res, data);
});

const getStatus = asyncHandler(async (req, res) => {
  const data = streamGateway.getStreamStatus(req.params.cameraId);
  return success(res, data);
});

const startStream = asyncHandler(async (req, res) => {
  const data = await streamGateway.startStream(req.params.cameraId, req.user);
  return success(res, data);
});

const stopStream = asyncHandler(async (req, res) => {
  const data = await streamGateway.stopStream(req.params.cameraId);
  return success(res, data);
});

const restartStream = asyncHandler(async (req, res) => {
  const data = await streamGateway.restartStream(req.params.cameraId, req.user);
  return success(res, data);
});

const getDiagnostics = asyncHandler(async (req, res) => {
  const streamStatus = streamGateway.getStreamStatus(req.params.cameraId);
  return success(res, {
    camera_id: req.params.cameraId,
    stream_status: streamStatus,
  });
});

const takeSnapshot = asyncHandler(async (req, res) => {
  const status = streamGateway.getStreamStatus(req.params.cameraId);
  return success(res, {
    camera_id: req.params.cameraId,
    snapshot_path: null,
    message: 'Snapshot capture queued',
    stream_state: status.state,
  }, 202);
});

const serveHlsAsset = asyncHandler(async (req, res) => {
  const filePath = streamGateway.getHlsFilePath(req.params.cameraId, req.params.filename);
  if (!filePath || !fs.existsSync(filePath)) {
    return res.status(404).json({
      success: false,
      error: { message: 'Stream segment not found', code: 'HLS_NOT_FOUND' },
    });
  }

  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.m3u8') {
    res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
    res.setHeader('Cache-Control', 'no-cache, no-store');
  } else if (ext === '.ts') {
    res.setHeader('Content-Type', 'video/mp2t');
    res.setHeader('Cache-Control', 'public, max-age=60');
  }

  return res.sendFile(filePath);
});

module.exports = {
  listStreams,
  getPlayback,
  getStatus,
  startStream,
  stopStream,
  restartStream,
  getDiagnostics,
  takeSnapshot,
  serveHlsAsset,
};
