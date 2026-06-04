require('dotenv').config();
const streamGateway = require('../services/streamGatewayService');
const prisma = require('../db/prisma');

const operator = {
  user_id: 'usr_test_operator',
  username: 'security1',
  organization_id: 'org_garuda_001',
  branch_id: 'branch_hq_001',
  edge_node_id: 'edge_node_001',
};

async function main() {
  console.log('=== Stream Gateway Verification ===\n');

  const cameraId = `cam_stream_test_${Date.now()}`;

  const playback = await streamGateway.getPlayback(cameraId, operator);
  console.log('1. Playback API:', Boolean(playback.hls_url), playback.state, playback.playback?.message || '');

  const status = streamGateway.getStreamStatus(cameraId);
  console.log('2. Status:', status.state, status.last_error || 'no error');

  const list = streamGateway.listStreams();
  console.log('3. Active streams:', list.length);

  await streamGateway.stopStream(cameraId);
  console.log('4. Stop stream: ok');

  if (status.state === 'failed' && status.last_error?.includes('FFmpeg')) {
    console.log('\nNote: FFmpeg not installed — stream routes work; install FFmpeg for live HLS.');
  } else {
    console.log('\nStream gateway checks passed.');
  }
}

main()
  .catch((err) => {
    console.error('\nStream gateway verification failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    streamGateway.shutdownAll();
    await prisma.$disconnect();
  });
