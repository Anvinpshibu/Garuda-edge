const RUNTIME_STATES = ['starting', 'initializing', 'running', 'degraded', 'reconnecting', 'stopped', 'crashed'];

const PIPELINE_STATES = ['idle', 'starting', 'running', 'degraded', 'stopped', 'crashed', 'recovering'];

const WS_EVENTS = {
  RUNTIME_STATUS: 'runtime.status',
  PIPELINE_STATUS: 'pipeline.status',
  RUNTIME_METRICS: 'runtime.metrics',
  RUNTIME_ALERT: 'runtime.alert',
  RUNTIME_LOGS: 'runtime.logs',
  CONNECTED: 'connected',
  PING: 'ping',
  PONG: 'pong',
};

const LOG_LEVELS = ['debug', 'info', 'warn', 'error'];

module.exports = {
  RUNTIME_STATES,
  PIPELINE_STATES,
  WS_EVENTS,
  LOG_LEVELS,
};
