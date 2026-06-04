const inferenceBridge = require('./inferenceBridgeService');
const watchService = require('./watchService');
const cameraService = require('./cameraService');

async function getRuntimeOverview(user, query = {}) {
  let pipelineStatus = null;
  let inferenceHealth = null;

  try {
    pipelineStatus = await inferenceBridge.getPipelineStatus();
  } catch (err) {
    pipelineStatus = { error: err.message, sessions: [] };
  }

  try {
    inferenceHealth = await inferenceBridge.getPipelineStatus();
    inferenceHealth = { status: inferenceHealth?.live_sessions > 0 ? 'healthy' : 'idle' };
  } catch {
    inferenceHealth = { status: 'unknown' };
  }

  let deviceHealth = null;
  try {
    deviceHealth = await watchService.getDeviceHealth({ ...query, limit: 1, page: 1 }, user);
  } catch {
    deviceHealth = null;
  }

  const sessions = pipelineStatus?.sessions || [];
  const liveSessions = sessions.filter((s) => s.state === 'live').length;

  return {
    runtime: {
      status: pipelineStatus?.error ? 'degraded' : liveSessions > 0 ? 'running' : 'idle',
      uptime_sec: sessions[0]?.uptime_sec || 0,
      active_pipelines: sessions.length,
      live_pipelines: liveSessions,
      queue_depth: 0,
    },
    health: {
      state: pipelineStatus?.error ? 'degraded' : 'healthy',
      inference: inferenceHealth,
      device: deviceHealth?.summary?.metrics || null,
    },
    metrics: {
      capture_fps: sessions.reduce((a, s) => a + (s.metrics?.capture_fps || 0), 0),
      inference_fps: sessions.reduce((a, s) => a + (s.metrics?.inference_fps || 0), 0),
      avg_latency_ms:
        sessions.length > 0
          ? sessions.reduce((a, s) => a + (s.metrics?.latency_ms || 0), 0) / sessions.length
          : 0,
      gpu_usage: deviceHealth?.summary?.metrics?.gpu_usage ?? null,
      cpu_usage: deviceHealth?.summary?.metrics?.cpu_usage ?? null,
      ram_usage: deviceHealth?.summary?.metrics?.ram_usage ?? null,
    },
    pipelines: sessions,
    recent_events: [],
    meta: { source: 'garuda-edge-runtime-bff' },
  };
}

async function listRuntimePipelines(user) {
  const status = await inferenceBridge.getPipelineStatus();
  return { pipelines: status?.sessions || [], summary: status };
}

async function getRuntimeHealth(user, query) {
  const overview = await getRuntimeOverview(user, query);
  return { health: overview.health, runtime: overview.runtime };
}

async function getRuntimeMetrics(user, query) {
  const overview = await getRuntimeOverview(user, query);
  return { metrics: overview.metrics };
}

async function getRuntimeDiagnostics(user) {
  const cameras = await cameraService.listCameras({ include_pipeline: 'true', limit: 5 }, user);
  return {
    cameras: cameras.cameras || [],
    pipeline: await inferenceBridge.getPipelineStatus().catch(() => null),
  };
}

module.exports = {
  getRuntimeOverview,
  listRuntimePipelines,
  getRuntimeHealth,
  getRuntimeMetrics,
  getRuntimeDiagnostics,
};
