export const WS_EVENTS = {
  ANALYTICS_UPDATED: 'analytics.updated',
  ANALYTICS_KPI: 'analytics.kpi',
  ANALYTICS_TREND: 'analytics.trend',
  ANALYTICS_ALERT: 'analytics.alert',
  ANALYTICS_AGGREGATION: 'analytics.aggregation',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

export const ANALYTICS_TYPES = [
  'occupancy',
  'crowd',
  'queue',
  'gender',
  'dwell_time',
  'peak_hours',
  'traffic_flow',
  'alert_trends',
];

export const TYPE_LABELS = {
  occupancy: 'Occupancy',
  crowd: 'Crowd',
  queue: 'Queue',
  gender: 'Gender',
  dwell_time: 'Dwell Time',
  peak_hours: 'Peak Hours',
  traffic_flow: 'Traffic Flow',
  alert_trends: 'Alert Trends',
};

export const TYPE_COLORS = {
  occupancy: '#FF8A00',
  crowd: '#3B82F6',
  queue: '#8B5CF6',
  gender: '#EC4899',
  dwell_time: '#10B981',
  peak_hours: '#F59E0B',
  traffic_flow: '#06B6D4',
  alert_trends: '#EF4444',
};
