require('dotenv').config();
const alertWorkflowService = require('../services/alertWorkflowService');
const edgeAlertService = require('../services/edgeAlertService');
const prisma = require('../db/prisma');

const SCOPE = {
  organization_id: 'org_garuda_001',
  branch_id: 'branch_hq_001',
  edge_node_id: 'edge_node_001',
};

const operator = {
  user_id: 'usr_test_operator',
  username: 'security1',
  organization_id: SCOPE.organization_id,
  branch_id: SCOPE.branch_id,
  edge_node_id: SCOPE.edge_node_id,
};

async function seedAlert() {
  const result = await edgeAlertService.ingestAlert({
    feature_log: {
      ...SCOPE,
      feature_key: 'crowd_alert',
      message: 'Workflow test alert',
      log_level: 'warn',
      payload: { count: 88, status: 'active' },
    },
    media: {
      storage_path: '/workflow/test_alert.jpg',
      metadata: { camera_id: 'cam_workflow_01', severity: 'high' },
    },
  });

  const alertId = result?.alertMedia?.mediaId || result?.featureLog?.logId;
  if (!alertId) {
    throw new Error('Failed to seed alert for workflow test');
  }
  return alertId;
}

async function assert(label, condition, detail = '') {
  const ok = Boolean(condition);
  console.log(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) {
    throw new Error(`Assertion failed: ${label}`);
  }
}

async function main() {
  console.log('=== Alert Workflow Verification ===\n');

  const alertId = await seedAlert();
  console.log('Seeded alert:', alertId);

  const ack = await alertWorkflowService.acknowledgeAlert(alertId, operator, { note: 'Investigating' });
  await assert('1. Acknowledge', ack.workflow?.state === 'acknowledged');

  const note = await alertWorkflowService.addNote(alertId, operator, { text: 'Operator note persisted' });
  await assert('2. Notes persist', note.notes?.some((n) => n.text === 'Operator note persisted'));

  const assign = await alertWorkflowService.assignAlert(alertId, operator, {
    assigned_to: 'security1',
    severity: 'critical',
  });
  await assert('3. Assign operator/severity', assign.workflow?.assigned_to === 'security1' && assign.workflow?.severity === 'critical');

  const incident = await alertWorkflowService.createIncident(operator, {
    title: 'Workflow test incident',
    description: 'Created from alert workflow test',
    severity: 'high',
    alert_ids: [alertId],
    note: 'Initial incident note',
  });
  await assert('4. Create incident', Boolean(incident.incident?.incident_id || incident.incident?.id));

  const timeline = await alertWorkflowService.getTimeline(alertId, operator);
  await assert(
    '5. Timeline updates',
    timeline.timeline?.length >= 4,
    `${timeline.timeline?.length || 0} events`
  );

  const resolve = await alertWorkflowService.resolveAlert(alertId, operator, { note: 'Resolved after review' });
  await assert('6. Resolve alert', resolve.workflow?.state === 'resolved');

  const list = await alertWorkflowService.listIncidents({ limit: 5 }, operator);
  await assert('7. List incidents', list.incidents?.some((i) => (i.id || i.incident_id) === incident.incident.incident_id));

  const fpAlertId = await seedAlert();
  const fp = await alertWorkflowService.markFalsePositive(fpAlertId, operator, { note: 'Test false positive' });
  await assert('8. False positive', fp.workflow?.false_positive === true && fp.workflow?.state === 'archived');

  console.log('\nAll alert workflow checks passed.');
}

main()
  .catch((err) => {
    console.error('\nAlert workflow verification failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
