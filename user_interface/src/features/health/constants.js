export const WS_EVENTS = {
  EDGE_HEALTH: 'edge.health',
  EDGE_METRICS: 'edge.metrics',
  EDGE_ALERT: 'edge.alert',
  SERVICE_STATUS: 'service.status',
  DIAGNOSTICS_UPDATED: 'diagnostics.updated',
  RECOVERY_EVENT: 'recovery.event',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

export const HEALTH_STATES = ['healthy', 'warning', 'degraded', 'critical', 'offline'];

export const HEALTH_STATE_CONFIG = {
  healthy: { label: 'Healthy', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
  warning: { label: 'Warning', className: 'bg-amber-500/10 text-amber-600 border-amber-200' },
  degraded: { label: 'Degraded', className: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  critical: { label: 'Critical', className: 'bg-red-500/10 text-red-600 border-red-200 animate-pulse' },
  offline: { label: 'Offline', className: 'bg-slate-500/10 text-slate-500 border-slate-200' },
};

export const SERVICE_LABELS = {
  runtime_service: 'Runtime',
  websocket_service: 'WebSocket',
  monitoring_service: 'Monitoring',
  detection_service: 'Detection',
  analytics_service: 'Analytics',
  alerts_service: 'Alerts',
  camera_service: 'Camera',
};

export function formatUptime(seconds) {
  if (!seconds) return '—';
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  if (d > 0) return `${d}d ${h}h`;
  return `${h}h`;
}
