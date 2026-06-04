const WS_EVENTS = {
  CAMERA_STATUS: 'camera.status',
  ALERT_NEW: 'alert.new',
  DETECTION_NEW: 'detection.new',
  DETECTION_FRAME: 'detection.frame',
  INFERENCE_METRICS: 'inference.metrics',
  RUNTIME_STATUS: 'runtime.status',
  STREAM_HEALTH: 'stream.health',
  SESSION_UPDATED: 'session.updated',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

const STREAM_STATES = ['connecting', 'buffering', 'live', 'reconnecting', 'degraded', 'offline', 'failed', 'error'];

const LAYOUT_MODES = ['1x1', '2x2', '3x3', '4x4', 'custom'];

module.exports = {
  WS_EVENTS,
  STREAM_STATES,
  LAYOUT_MODES,
};
