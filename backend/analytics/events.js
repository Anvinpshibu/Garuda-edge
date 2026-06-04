const ANALYTICS_TYPES = [
  'occupancy',
  'crowd',
  'queue',
  'gender',
  'dwell_time',
  'peak_hours',
  'traffic_flow',
  'alert_trends',
];

const AGGREGATION_WINDOWS = ['1m', '5m', '15m', '1h', '24h', '7d'];

const WS_EVENTS = {
  ANALYTICS_UPDATED: 'analytics.updated',
  ANALYTICS_KPI: 'analytics.kpi',
  ANALYTICS_TREND: 'analytics.trend',
  ANALYTICS_ALERT: 'analytics.alert',
  ANALYTICS_AGGREGATION: 'analytics.aggregation',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

module.exports = {
  ANALYTICS_TYPES,
  AGGREGATION_WINDOWS,
  WS_EVENTS,
};
