const alertWorkflowRepo = require('../repositories/alertWorkflowRepository');
const featureLogRepo = require('../repositories/featureLogRepository');
const { resolveScope } = require('../repositories/watchQuery');
const {
  extractWorkflow,
  extractTimeline,
  extractNotes,
  toAlertWorkflowResponse,
  toIncidentJSON,
} = require('../mappers/alertWorkflowMapper');
const { generateIncidentId, generateTimelineId } = require('../utils/edgeIds');

function actorFromUser(user) {
  return {
    actor_id: user.user_id || user.id,
    actor_name: user.username || user.user_id || 'operator',
  };
}

function buildTimelineEntry(action, user, message, meta = {}) {
  const actor = actorFromUser(user);
  return {
    id: generateTimelineId(),
    action,
    message: message || action,
    actor_id: actor.actor_id,
    actor_name: actor.actor_name,
    at: new Date().toISOString(),
    meta,
  };
}

function mergePayload(log, patch) {
  const payload = typeof log.payload === 'object' && log.payload ? { ...log.payload } : {};
  return { ...payload, ...patch };
}

async function persistWorkflow({ media, log }, user, action, workflowPatch, { note, meta } = {}) {
  if (!log) {
    const err = new Error('Alert feature log not found for workflow update');
    err.statusCode = 422;
    err.code = 'ALERT_LOG_MISSING';
    throw err;
  }

  const scope = {
    organizationId: log.organizationId,
    branchId: log.branchId,
    edgeNodeId: log.edgeNodeId,
  };

  const currentPayload = mergePayload(log, {});
  const workflow = {
    ...extractWorkflow(currentPayload, media?.metadata || {}),
    ...workflowPatch,
    updated_at: new Date().toISOString(),
    updated_by: user.username || user.user_id,
  };

  const timeline = [...extractTimeline(currentPayload), buildTimelineEntry(action, user, note, meta)];
  let notes = extractNotes(currentPayload);

  if (note && action !== 'note_added') {
    notes = [
      ...notes,
      {
        id: generateTimelineId(),
        text: note,
        author_id: user.user_id || user.id,
        author_name: user.username,
        at: new Date().toISOString(),
      },
    ];
  }

  const nextPayload = {
    ...currentPayload,
    status: workflow.state,
    workflow,
    timeline,
    notes,
  };

  const updatedLog = await featureLogRepo.updateByLogId(log.logId, scope, {
    payload: nextPayload,
  });

  let updatedMedia = media;
  if (media) {
    const nextMetadata = {
      ...(media.metadata || {}),
      status: workflow.state,
      severity: workflow.severity,
      workflow,
    };
    updatedMedia = await alertWorkflowRepo.updateMediaMetadata(media.mediaId, scope, nextMetadata);
  }

  return toAlertWorkflowResponse({ media: updatedMedia, log: updatedLog });
}

async function getAlert(alertRef, user) {
  const scope = resolveScope({}, user);
  const ctx = await alertWorkflowRepo.resolveAlertReference(alertRef, scope);
  return toAlertWorkflowResponse(ctx);
}

async function getTimeline(alertRef, user) {
  const alert = await getAlert(alertRef, user);
  return {
    alert_id: alert.alert_id,
    timeline: alert.timeline,
    notes: alert.notes,
    workflow: alert.workflow,
  };
}

async function acknowledgeAlert(alertRef, user, body = {}) {
  const scope = resolveScope({}, user);
  const ctx = await alertWorkflowRepo.resolveAlertReference(alertRef, scope);
  const actor = actorFromUser(user);

  return persistWorkflow(
    ctx,
    user,
    'acknowledged',
    {
      state: 'acknowledged',
      acknowledged_at: new Date().toISOString(),
      acknowledged_by: actor.actor_name,
      acknowledged_by_id: actor.actor_id,
    },
    { note: body.note }
  );
}

async function resolveAlert(alertRef, user, body = {}) {
  const scope = resolveScope({}, user);
  const ctx = await alertWorkflowRepo.resolveAlertReference(alertRef, scope);
  const actor = actorFromUser(user);

  return persistWorkflow(
    ctx,
    user,
    'resolved',
    {
      state: 'resolved',
      resolved_at: new Date().toISOString(),
      resolved_by: actor.actor_name,
      resolved_by_id: actor.actor_id,
    },
    { note: body.note }
  );
}

async function markFalsePositive(alertRef, user, body = {}) {
  const scope = resolveScope({}, user);
  const ctx = await alertWorkflowRepo.resolveAlertReference(alertRef, scope);
  const actor = actorFromUser(user);

  return persistWorkflow(
    ctx,
    user,
    'false_positive',
    {
      state: 'archived',
      false_positive: true,
      resolved_at: new Date().toISOString(),
      resolved_by: actor.actor_name,
      resolved_by_id: actor.actor_id,
    },
    { note: body.note || 'Marked as false positive' }
  );
}

async function assignAlert(alertRef, user, body = {}) {
  const scope = resolveScope({}, user);
  const ctx = await alertWorkflowRepo.resolveAlertReference(alertRef, scope);

  const patch = {};
  if (body.assigned_to) patch.assigned_to = body.assigned_to;
  if (body.assigned_operator_id) patch.assigned_operator_id = body.assigned_operator_id;
  if (body.severity) patch.severity = body.severity;
  if (body.incident_id) patch.incident_id = body.incident_id;

  return persistWorkflow(ctx, user, 'assigned', patch, {
    note: body.note,
    meta: patch,
  });
}

async function addNote(alertRef, user, body = {}) {
  if (!body.text?.trim()) {
    const err = new Error('Note text is required');
    err.statusCode = 400;
    err.code = 'NOTE_REQUIRED';
    throw err;
  }

  const scope = resolveScope({}, user);
  const ctx = await alertWorkflowRepo.resolveAlertReference(alertRef, scope);
  const { log, media } = ctx;

  if (!log) {
    const err = new Error('Alert feature log not found');
    err.statusCode = 422;
    err.code = 'ALERT_LOG_MISSING';
    throw err;
  }

  const logScope = {
    organizationId: log.organizationId,
    branchId: log.branchId,
    edgeNodeId: log.edgeNodeId,
  };

  const currentPayload = mergePayload(log, {});
  const notes = [
    ...extractNotes(currentPayload),
    {
      id: generateTimelineId(),
      text: body.text.trim(),
      author_id: user.user_id || user.id,
      author_name: user.username,
      at: new Date().toISOString(),
    },
  ];

  const timeline = [
    ...extractTimeline(currentPayload),
    buildTimelineEntry('note_added', user, body.text.trim()),
  ];

  const updatedLog = await featureLogRepo.updateByLogId(log.logId, logScope, {
    payload: { ...currentPayload, notes, timeline },
  });

  return toAlertWorkflowResponse({ media, log: updatedLog });
}

async function createIncident(user, body = {}) {
  if (!body.title?.trim()) {
    const err = new Error('title is required');
    err.statusCode = 400;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  const scope = resolveScope(body, user);
  const alertIds = body.alert_ids || body.alertIds || [];
  const incidentId = generateIncidentId();

  const incidentLog = await featureLogRepo.create({
    logId: incidentId,
    organizationId: scope.organizationId,
    branchId: scope.branchId,
    edgeNodeId: scope.edgeNodeId,
    featureKey: 'incident',
    logLevel: body.severity === 'critical' ? 'error' : body.severity === 'high' ? 'warn' : 'info',
    message: body.title.trim(),
    payload: {
      title: body.title.trim(),
      description: body.description || '',
      severity: body.severity || 'medium',
      status: 'open',
      assigned_to: body.assigned_to || user.username,
      alert_ids: alertIds,
      notes: body.note
        ? [{
            id: generateTimelineId(),
            text: body.note,
            author_id: user.user_id || user.id,
            author_name: user.username,
            at: new Date().toISOString(),
          }]
        : [],
      opened_by: user.username,
      opened_at: new Date().toISOString(),
    },
    source: 'edge.soc',
    correlationId: incidentId,
  });

  for (const alertId of alertIds) {
    try {
      await assignAlert(alertId, user, {
        incident_id: incidentId,
        note: `Linked to incident ${incidentId}`,
      });
    } catch {
      // alert may not exist in scope — continue
    }
  }

  return { incident: toIncidentJSON(incidentLog) };
}

async function listIncidents(query, user) {
  const scope = resolveScope(query, user);
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));

  const result = await alertWorkflowRepo.findIncidentsPaginated(scope, { page, limit });

  return {
    incidents: result.items.map(toIncidentJSON),
    pagination: {
      page,
      limit,
      total: result.total,
      total_pages: limit > 0 ? Math.ceil(result.total / limit) : 0,
    },
  };
}

module.exports = {
  getAlert,
  getTimeline,
  acknowledgeAlert,
  resolveAlert,
  markFalsePositive,
  assignAlert,
  addNote,
  createIncident,
  listIncidents,
};
