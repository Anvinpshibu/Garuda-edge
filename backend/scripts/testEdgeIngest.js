require('dotenv').config();
const http = require('http');
const edgeEventService = require('../services/edgeEventService');
const edgeAlertService = require('../services/edgeAlertService');
const prisma = require('../db/prisma');

const BASE = `http://127.0.0.1:${process.env.PORT || 5000}`;

function postJson(path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = http.request(
      `${BASE}${path}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, body: JSON.parse(data || '{}') });
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function main() {
  console.log('=== Edge Ingestion Verification ===\n');

  const eventInput = {
    organization_id: 'org_garuda_001',
    branch_id: 'branch_hq_001',
    edge_node_id: 'edge_node_001',
    feature_key: 'headcount',
    message: 'Crowd detected',
    log_level: 'info',
    payload: { count: 17, zone: 'entry_gate' },
    source: 'verify.ingest',
  };

  const eventLog = await edgeEventService.ingestEvent(eventInput);
  console.log('1. Service event ingest:', eventLog.logId);
  console.log('   JSONB payload:', eventLog.payload);

  const alertInput = {
    feature_log: {
      organization_id: 'org_garuda_001',
      branch_id: 'branch_hq_001',
      edge_node_id: 'edge_node_001',
      feature_key: 'crowd_alert',
      message: 'High crowd density alert',
      log_level: 'warn',
      payload: { count: 42, threshold: 30 },
    },
    media: {
      media_type: 'snapshot',
      storage_path: '/alerts/crowd_001.jpg',
      metadata: { camera_id: 'cam_01' },
    },
  };

  const alertResult = await edgeAlertService.ingestAlert(alertInput);
  console.log('2. Service alert ingest:', alertResult.featureLog.logId, alertResult.alertMedia.mediaId);

  const urlAlert = await edgeAlertService.ingestAlert({
    feature_log: {
      ...alertInput.feature_log,
      message: 'Video clip alert',
      feature_key: 'crowd_video',
    },
    media: {
      video_url: 'https://cdn.example.com/alerts/crowd_clip.mp4',
      metadata: { camera_id: 'cam_02' },
    },
  });
  console.log('3. Video URL media type:', urlAlert.alertMedia.mediaType, urlAlert.alertMedia.storagePath);

  const readBack = await prisma.featureLog.findUnique({ where: { logId: eventLog.logId } });
  console.log('4. Prisma read feature_logs:', readBack?.payload?.count === 17);

  const readMedia = await prisma.alertMedia.findUnique({
    where: { mediaId: alertResult.alertMedia.mediaId },
  });
  console.log('5. Prisma read alert_media metadata:', readMedia?.metadata?.camera_id === 'cam_01');

  try {
    await edgeAlertService.ingestAlert({
      feature_log: alertInput.feature_log,
      media: { metadata: {} },
    });
    console.log('6. Error handling: FAILED (should have thrown)');
  } catch (err) {
    console.log('6. Error handling:', err.code || err.message);
  }

  const apiKey = process.env.EDGE_INGEST_API_KEY;
  const headers = apiKey ? { 'X-Edge-Ingest-Key': apiKey } : {};

  try {
    const httpEvent = await postJson('/api/edge/event', eventInput, headers);
    console.log('7. HTTP POST /api/edge/event:', httpEvent.status, httpEvent.body.success ? 'OK' : httpEvent.body.error?.code);

    const httpAlert = await postJson('/api/edge/alert', alertInput, headers);
    console.log('8. HTTP POST /api/edge/alert:', httpAlert.status, httpAlert.body.success ? 'OK' : httpAlert.body.error?.code);

    const badReq = await postJson('/api/edge/event', { message: 'missing scope' }, headers);
    console.log('9. HTTP validation error:', badReq.status, badReq.body.error?.code);
  } catch (err) {
    console.log('7-9. HTTP tests skipped (server not running):', err.message);
  }

  await prisma.featureLog.deleteMany({
    where: { logId: { in: [eventLog.logId, alertResult.featureLog.logId, urlAlert.featureLog.logId] } },
  });
  await prisma.alertMedia.deleteMany({
    where: {
      mediaId: { in: [alertResult.alertMedia.mediaId, urlAlert.alertMedia.mediaId] },
    },
  });
  console.log('\nCleanup complete.');
}

main()
  .catch((e) => {
    console.error('VERIFY FAILED:', e.message);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
