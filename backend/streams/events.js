const STREAM_STATES = [
  'connecting',
  'buffering',
  'live',
  'reconnecting',
  'degraded',
  'offline',
  'failed',
];

const WS_EVENTS = {
  STREAM_STATUS: 'stream.status',
  STREAM_METRICS: 'stream.metrics',
  STREAM_BUFFERING: 'stream.buffering',
  STREAM_LIVE: 'stream.live',
  STREAM_FAILED: 'stream.failed',
  STREAM_RECONNECTING: 'stream.reconnecting',
};

module.exports = { STREAM_STATES, WS_EVENTS };
