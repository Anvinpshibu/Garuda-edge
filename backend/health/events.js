const HEALTH_STATES = ['healthy', 'warning', 'degraded', 'critical', 'offline'];

const MONITORED_SERVICES = [
  'runtime_service',
  'websocket_service',
  'monitoring_service',
  'detection_service',
  'analytics_service',
  'alerts_service',
  'camera_service',
];

const WS_EVENTS = {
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

module.exports = {
  HEALTH_STATES,
  MONITORED_SERVICES,
  WS_EVENTS,
};
