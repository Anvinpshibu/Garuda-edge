const DETECTION_TYPES = ['crowd', 'queue', 'intrusion', 'smoking', 'violence', 'ppe', 'occupancy'];

const DETECTION_STATES = ['detected', 'tracking', 'escalating', 'resolved', 'archived', 'invalid'];

const SEVERITY_LEVELS = ['low', 'medium', 'high', 'critical'];

const WS_EVENTS = {
  DETECTION_NEW: 'detection.new',
  DETECTION_UPDATED: 'detection.updated',
  DETECTION_RESOLVED: 'detection.resolved',
  DETECTION_ESCALATED: 'detection.escalated',
  DETECTION_SNAPSHOT: 'detection.snapshot',
  DETECTION_DIAGNOSTICS: 'detection.diagnostics',
  DETECTION_FRAME: 'detection.frame',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

module.exports = {
  DETECTION_TYPES,
  DETECTION_STATES,
  SEVERITY_LEVELS,
  WS_EVENTS,
};
