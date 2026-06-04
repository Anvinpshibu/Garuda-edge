export const WS_EVENTS = {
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

export const STREAM_STATES = {
  CONNECTING: 'connecting',
  BUFFERING: 'buffering',
  LIVE: 'live',
  RECONNECTING: 'reconnecting',
  DEGRADED: 'degraded',
  OFFLINE: 'offline',
  FAILED: 'failed',
  ERROR: 'error',
};

export const LAYOUT_MODES = {
  '1x1': { label: '1×1', cols: 1, rows: 1, maxCameras: 1 },
  '2x2': { label: '2×2', cols: 2, rows: 2, maxCameras: 4 },
  '3x3': { label: '3×3', cols: 3, rows: 3, maxCameras: 9 },
  '4x4': { label: '4×4', cols: 4, rows: 4, maxCameras: 16 },
  custom: { label: 'Custom', cols: 2, rows: 2, maxCameras: 16 },
};

export const STREAM_STATE_CONFIG = {
  connecting: { label: 'Connecting', dot: 'bg-amber-400 animate-pulse', badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
  buffering: { label: 'Buffering', dot: 'bg-yellow-400 animate-pulse', badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' },
  live: { label: 'Live', dot: 'bg-emerald-400', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  reconnecting: { label: 'Reconnecting', dot: 'bg-orange-400 animate-pulse', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  degraded: { label: 'Degraded', dot: 'bg-orange-400', badge: 'bg-orange-500/20 text-orange-300 border-orange-500/30' },
  offline: { label: 'Offline', dot: 'bg-slate-500', badge: 'bg-slate-500/20 text-slate-400 border-slate-500/30' },
  failed: { label: 'Failed', dot: 'bg-red-400 animate-pulse', badge: 'bg-red-500/20 text-red-300 border-red-500/30' },
  error: { label: 'Error', dot: 'bg-red-400 animate-pulse', badge: 'bg-red-500/20 text-red-300 border-red-500/30' },
};

export function getGridClass(layoutMode, customLayout) {
  if (layoutMode === '1x1') return 'grid-cols-1';
  if (layoutMode === '2x2') return 'grid-cols-2';
  if (layoutMode === '3x3') return 'grid-cols-3';
  if (layoutMode === '4x4') return 'grid-cols-4';
  const cols = customLayout?.cols || 2;
  const map = { 1: 'grid-cols-1', 2: 'grid-cols-2', 3: 'grid-cols-3', 4: 'grid-cols-4', 5: 'grid-cols-5', 6: 'grid-cols-6' };
  return map[cols] || 'grid-cols-2';
}

export function getMaxCameras(layoutMode, customLayout) {
  if (layoutMode === 'custom') {
    return (customLayout?.rows || 2) * (customLayout?.cols || 2);
  }
  return LAYOUT_MODES[layoutMode]?.maxCameras || 4;
}
