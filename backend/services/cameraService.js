const cameraRepo = require('../repositories/cameraRepository');
const watchRepo = require('../repositories/watchRepository');
const { toCameraJSON, fromCreatePayload, fromUpdatePayload, mapStatusToDb } = require('../mappers/cameraMapper');
const inferenceBridge = require('./inferenceBridgeService');
const { toWatchLogItem } = require('../mappers/watchMapper');

async function enrichCamera(row, options = {}) {
  if (!row) return null;

  let pipeline = null;
  let health = null;

  if (options.includePipeline !== false) {
    try {
      const status = await inferenceBridge.getPipelineStatus();
      const session = inferenceBridge.findSessionForCamera(status, row.id);
      pipeline = inferenceBridge.mapPipelineMetrics(session);
      if (pipeline) {
        health = {
          score: pipeline.health === 'healthy' ? 90 : pipeline.health === 'degraded' ? 55 : 25,
          latency_ms: pipeline.latency_ms,
          fps: pipeline.inference_fps,
          message: `Pipeline ${pipeline.state}`,
          last_check_at: pipeline.last_inference_at,
        };
      }
    } catch {
      pipeline = null;
    }
  }

  return toCameraJSON(row, { pipeline, health });
}

async function listCameras(query, user) {
  const scope = cameraRepo.resolveCameraScope(user, query);
  const rows = await cameraRepo.findAll(scope, query);
  const includePipeline = query.include_pipeline !== 'false';
  const cameras = await Promise.all(rows.map((row) => enrichCamera(row, { includePipeline })));
  return { cameras, count: cameras.length, scope };
}

async function getCamera(cameraId, user, query = {}) {
  const scope = cameraRepo.resolveCameraScope(user, query);
  const row = await cameraRepo.findById(cameraId, scope);
  if (!row) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }
  const camera = await enrichCamera(row, { includePipeline: true });
  return { camera };
}

async function createCamera(body, user) {
  if (!body.camera_name && !body.name) {
    const err = new Error('camera_name is required');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }
  if (!body.rtsp_url && !body.rtspUrl) {
    const err = new Error('rtsp_url is required');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  const data = fromCreatePayload(body, user);
  const row = await cameraRepo.create(data);
  return { camera: toCameraJSON(row) };
}

async function updateCamera(cameraId, body, user) {
  const scope = cameraRepo.resolveCameraScope(user, body);
  const patch = fromUpdatePayload(body);
  const row = await cameraRepo.update(cameraId, scope, patch);
  if (!row) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }
  return { camera: await enrichCamera(row) };
}

async function deleteCamera(cameraId, user) {
  const scope = cameraRepo.resolveCameraScope(user, {});
  const removed = await cameraRepo.remove(cameraId, scope);
  if (!removed) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }

  try {
    await inferenceBridge.stopPipeline(cameraId);
  } catch {
    // pipeline may not be running
  }

  return { camera_id: cameraId, deleted: true };
}

async function getLatestDetections(cameraId, user, query = {}) {
  const scope = cameraRepo.resolveCameraScope(user, query);
  const row = await cameraRepo.findById(cameraId, scope);
  if (!row) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }

  const result = await watchRepo.findLogsPaginated(
    { ...query, camera_id: cameraId, limit: query.limit || 10, page: 1 },
    user,
    { featureKeys: ['detection', 'intrusion', 'smoke', 'ppe'] }
  );

  const items = result.items
    .filter((log) => {
      const payload = log.payload || {};
      return !payload.camera_id || payload.camera_id === cameraId;
    })
    .map((log) => toWatchLogItem(log));

  return { camera_id: cameraId, detections: items };
}

async function startCameraPipeline(cameraId, user, body = {}) {
  const scope = cameraRepo.resolveCameraScope(user, body);
  const row = await cameraRepo.findById(cameraId, scope);
  if (!row) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }
  if (!row.isActive) {
    const err = new Error('Camera is disabled');
    err.statusCode = 400;
    err.code = 'CAMERA_DISABLED';
    throw err;
  }
  if (!row.rtspUrl) {
    const err = new Error('Camera has no RTSP URL configured');
    err.statusCode = 400;
    err.code = 'RTSP_MISSING';
    throw err;
  }

  const payload = {
    camera_id: cameraId,
    rtsp_url: row.rtspUrl,
    camera_name: row.name,
    location: row.location || '',
    organization_id: row.organizationId,
    branch_id: row.departmentId,
    edge_node_id: row.edgeNodeId,
    target_fps: body.target_fps,
    inference_interval_ms: body.inference_interval_ms,
    detection_cooldown_sec: body.detection_cooldown_sec,
  };

  const result = await inferenceBridge.startPipeline(payload);
  await cameraRepo.updateStatus(cameraId, scope, mapStatusToDb('online'));

  return {
    camera_id: cameraId,
    started: true,
    session: result?.session || result,
  };
}

async function stopCameraPipeline(cameraId, user) {
  const scope = cameraRepo.resolveCameraScope(user, {});
  const row = await cameraRepo.findById(cameraId, scope);
  if (!row) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }

  const result = await inferenceBridge.stopPipeline(cameraId);
  await cameraRepo.updateStatus(cameraId, scope, mapStatusToDb('offline'));

  return { camera_id: cameraId, stopped: true, result };
}

async function restartCameraPipeline(cameraId, user) {
  const scope = cameraRepo.resolveCameraScope(user, {});
  const row = await cameraRepo.findById(cameraId, scope);
  if (!row) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }

  const result = await inferenceBridge.restartPipeline(cameraId);
  await cameraRepo.updateStatus(cameraId, scope, mapStatusToDb('online'));

  return { camera_id: cameraId, restarted: true, session: result?.session || result };
}

async function getPipelineStatus(user) {
  const status = await inferenceBridge.getPipelineStatus();
  return status;
}

async function getPipelineDiagnostics(cameraId, user) {
  const scope = cameraRepo.resolveCameraScope(user, {});
  const row = await cameraRepo.findById(cameraId, scope);
  if (!row) {
    const err = new Error('Camera not found');
    err.statusCode = 404;
    err.code = 'CAMERA_NOT_FOUND';
    throw err;
  }

  const diagnostics = await inferenceBridge.getPipelineDiagnostics(cameraId);
  const detections = await getLatestDetections(cameraId, user, { limit: 5 });

  return {
    camera: toCameraJSON(row),
    diagnostics,
    latest_detections: detections.detections,
  };
}

module.exports = {
  listCameras,
  getCamera,
  createCamera,
  updateCamera,
  deleteCamera,
  getLatestDetections,
  startCameraPipeline,
  stopCameraPipeline,
  restartCameraPipeline,
  getPipelineStatus,
  getPipelineDiagnostics,
};
