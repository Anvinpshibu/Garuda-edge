const env = require('../config/env');

const BASE = env.inferenceServiceUrl.replace(/\/$/, '');
const TIMEOUT_MS = 12000;

async function inferenceFetch(path, options = {}) {
  const url = `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (env.inferenceApiKey) {
      headers['X-Inference-Key'] = env.inferenceApiKey;
    }

    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    const text = await response.text();
    let body = null;
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = { raw: text };
    }

    if (!response.ok) {
      const err = new Error(body?.detail || body?.error?.message || `Inference API ${response.status}`);
      err.statusCode = response.status;
      err.code = 'INFERENCE_API_ERROR';
      err.details = body;
      throw err;
    }

    return body?.data ?? body;
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('Inference service timeout');
      timeoutErr.statusCode = 504;
      timeoutErr.code = 'INFERENCE_TIMEOUT';
      throw timeoutErr;
    }
    if (err.code) throw err;
    const unreachable = new Error(`Inference service unreachable at ${BASE}`);
    unreachable.statusCode = 503;
    unreachable.code = 'INFERENCE_UNAVAILABLE';
    throw unreachable;
  } finally {
    clearTimeout(timer);
  }
}

async function getPipelineStatus() {
  return inferenceFetch('/pipeline/status', { method: 'GET' });
}

async function getPipelineDiagnostics(cameraId) {
  return inferenceFetch(`/pipeline/diagnostics/${encodeURIComponent(cameraId)}`, { method: 'GET' });
}

async function startPipeline(payload) {
  return inferenceFetch('/pipeline/start', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

async function stopPipeline(cameraId) {
  return inferenceFetch('/pipeline/stop', {
    method: 'POST',
    body: JSON.stringify({ camera_id: cameraId }),
  });
}

async function restartPipeline(cameraId) {
  return inferenceFetch('/pipeline/restart', {
    method: 'POST',
    body: JSON.stringify({ camera_id: cameraId }),
  });
}

function findSessionForCamera(statusPayload, cameraId) {
  const sessions = statusPayload?.sessions || [];
  return sessions.find((s) => s.camera_id === cameraId) || null;
}

function mapPipelineMetrics(session) {
  if (!session) return null;
  const metrics = session.metrics || {};
  return {
    state: session.state,
    grabber_state: session.grabber_state,
    reconnect_count: session.reconnect_count ?? metrics.reconnect_count ?? 0,
    capture_fps: metrics.capture_fps ?? session.grabber?.capture_fps_estimate ?? 0,
    inference_fps: metrics.inference_fps ?? 0,
    latency_ms: metrics.latency_ms ?? metrics.frame_latency_ms ?? 0,
    latency_p95_ms: metrics.latency_p95_ms ?? null,
    health: metrics.health ?? session.state,
    uptime_sec: session.uptime_sec ?? metrics.uptime_sec ?? 0,
    total_detections: metrics.total_detections ?? 0,
    last_frame_at: metrics.last_frame_at ?? session.last_frame_at ?? null,
    last_inference_at: metrics.last_inference_at ?? session.last_inference_at ?? null,
  };
}

module.exports = {
  getPipelineStatus,
  getPipelineDiagnostics,
  startPipeline,
  stopPipeline,
  restartPipeline,
  findSessionForCamera,
  mapPipelineMetrics,
};
