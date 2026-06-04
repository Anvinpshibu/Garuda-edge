const path = require('path');

module.exports = {
  ffmpegPath: process.env.FFMPEG_PATH || 'ffmpeg',
  useTestsrc: process.env.STREAM_USE_TESTSRC !== 'false',
  demoMode: process.env.STREAM_DEMO_MODE === 'true',
  hlsRoot: path.join(__dirname, '..', 'data', 'streams'),
  hlsSegmentSeconds: Number(process.env.STREAM_HLS_SEGMENT_SEC) || 2,
  hlsListSize: Number(process.env.STREAM_HLS_LIST_SIZE) || 4,
  maxReconnectAttempts: Number(process.env.STREAM_MAX_RECONNECT) || 5,
  reconnectDelayMs: Number(process.env.STREAM_RECONNECT_DELAY_MS) || 3000,
};
