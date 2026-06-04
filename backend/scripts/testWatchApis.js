require('dotenv').config();
const watchService = require('../services/watchService');
const edgeEventService = require('../services/edgeEventService');
const edgeAlertService = require('../services/edgeAlertService');
const prisma = require('../db/prisma');

const SCOPE = {
  organization_id: 'org_garuda_001',
  branch_id: 'branch_hq_001',
  edge_node_id: 'edge_node_001',
};

const user = {
  organization_id: SCOPE.organization_id,
  branch_id: SCOPE.branch_id,
  edge_node_id: SCOPE.edge_node_id,
};

async function seedProbeData() {
  await edgeEventService.ingestEvent({
    ...SCOPE,
    feature_key: 'headcount',
    message: 'Watch test headcount',
    payload: { count: 23, zone: 'main_gate' },
  });

  await edgeEventService.ingestEvent({
    ...SCOPE,
    feature_key: 'crowd',
    message: 'Watch test crowd',
    payload: { density: 0.72, occupancy: 120 },
  });

  await edgeEventService.ingestEvent({
    ...SCOPE,
    feature_key: 'device-health',
    message: 'Watch test device health',
    log_level: 'warn',
    payload: { health_state: 'degraded', cpu_usage: 81, ram_usage: 74 },
  });

  await edgeAlertService.ingestAlert({
    feature_log: {
      ...SCOPE,
      feature_key: 'crowd_alert',
      message: 'Watch test alert',
      log_level: 'warn',
      payload: { count: 55 },
    },
    media: {
      storage_path: '/watch/test_alert.jpg',
      metadata: { camera_id: 'cam_watch_01' },
    },
  });
}

async function main() {
  console.log('=== Watch API Verification ===\n');
  await seedProbeData();

  const query = { ...SCOPE, limit: 5, page: 1 };

  const headcount = await watchService.getHeadcount(query, user);
  console.log('1. Headcount:', headcount.items.length > 0, headcount.summary?.metrics?.count);

  const crowd = await watchService.getCrowd(query, user);
  console.log('2. Crowd:', crowd.items.length > 0, crowd.summary?.metrics?.density);

  const health = await watchService.getDeviceHealth(query, user);
  console.log('3. Device health:', health.items.length > 0, health.summary?.metrics?.health_state);

  const alerts = await watchService.getAlerts(query, user);
  console.log('4. Alerts:', alerts.items.length > 0, alerts.items[0]?.type);

  const incidents = await watchService.getIncidents(query, user);
  console.log('5. Incidents query:', Array.isArray(incidents.items));

  const latest = await watchService.getLatest(query, user);
  console.log('6. Latest:', latest.items.length > 0, latest.pagination.total >= 4);

  const feed = await watchService.getFeed(query, user);
  console.log('7. Feed:', feed.items.length > 0, feed.items.some((i) => i.media));

  const paged = await watchService.getLatest({ ...query, limit: 2, page: 1 }, user);
  console.log('8. Pagination:', paged.pagination.limit === 2, paged.pagination.page === 1);

  const jsonFiltered = await watchService.getHeadcount(
    { ...query, start_date: new Date(Date.now() - 3600000).toISOString() },
    user
  );
  console.log('9. Date filter:', jsonFiltered.items.length > 0);

  await prisma.featureLog.deleteMany({
    where: {
      organizationId: SCOPE.organization_id,
      message: { startsWith: 'Watch test' },
    },
  });
  await prisma.alertMedia.deleteMany({
    where: {
      organizationId: SCOPE.organization_id,
      storagePath: '/watch/test_alert.jpg',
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
