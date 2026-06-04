function logLevelToSeverity(level) {
  switch (level) {
    case 'error':
      return 'critical';
    case 'warn':
      return 'high';
    case 'info':
      return 'medium';
    default:
      return 'low';
  }
}


function workflowFromSources(payload = {}, metadata = {}) {
  const workflow = payload.workflow || metadata.workflow || {};
  return {
    state: workflow.state || payload.status || metadata.status || 'active',
    severity: workflow.severity || metadata.severity || null,
    assignedTo: workflow.assigned_to || null,
    incidentId: workflow.incident_id || null,
    falsePositive: workflow.false_positive || false,
  };
}

export function mapWatchLogItem(item) {
  const log = item.feature_log || item;
  const payload = log.payload || {};
  const workflow = workflowFromSources(payload, {});

  return {
    id: log.log_id,
    logId: log.log_id,
    featureKey: log.feature_key,
    title: log.message,
    message: payload.detail || log.message,
    severity: workflow.severity || logLevelToSeverity(log.log_level),
    status: workflow.state,
    logLevel: log.log_level,
    payload,
    workflow,
    source: log.source,
    correlationId: log.correlation_id,
    recordedAt: log.recorded_at,
    organizationId: log.organization_id,
    branchId: log.branch_id,
    edgeNodeId: log.edge_node_id,
    cameraId: payload.camera_id || payload.cameraId || null,
    cameraName: payload.camera_name || payload.cameraName || payload.camera_id || null,
    location: payload.zone || payload.location || '',
    assignedTo: workflow.assignedTo,
    incidentId: workflow.incidentId,
    falsePositive: workflow.falsePositive,
  };
}

export function mapWatchAlertItem(item) {
  const log = item.feature_log ? mapWatchLogItem({ feature_log: item.feature_log }) : null;
  const metadata = item.metadata || {};
  const workflow = workflowFromSources(log?.payload || {}, metadata);

  return {
    id: item.media_id || log?.id,
    mediaId: item.media_id,
    alertId: item.alert_id || log?.id,
    title: log?.title || metadata.title || 'Alert',
    message: log?.message || metadata.message || '',
    severity: workflow.severity || log?.severity || metadata.severity || 'medium',
    status: workflow.state,
    cameraId: item.camera_id || log?.cameraId,
    cameraName: item.camera_id || log?.cameraName || '—',
    location: log?.location || '',
    triggeredAt: item.captured_at || log?.recordedAt,
    storagePath: item.storage_path,
    mediaType: item.media_type,
    mimeType: item.mime_type,
    metadata,
    workflow,
    assignedTo: workflow.assignedTo,
    incidentId: workflow.incidentId,
    falsePositive: workflow.falsePositive,
    featureLog: log,
    media: item,
  };
}

export function mapWatchIncidentItem(item) {
  const log = mapWatchLogItem(item);
  const payload = log.payload || {};

  return {
    id: log.id,
    title: log.title,
    severity: log.severity,
    status: payload.status || payload.incident_status || 'open',
    openedAt: log.recordedAt,
    description: payload.description || log.message,
    payload,
  };
}

export function mapWatchFeedItem(item) {
  const log = item.feature_log ? mapWatchLogItem({ feature_log: item.feature_log }) : null;
  const media = item.media || null;

  return {
    id: log?.id || media?.media_id || `feed_${item.event_at}`,
    type: item.type,
    eventAt: item.event_at || log?.recordedAt,
    title: log?.title || media?.storage_path || 'Event',
    message: log?.message || '',
    featureKey: log?.featureKey,
    logLevel: log?.logLevel,
    payload: log?.payload || {},
    media,
    log,
  };
}

export function mapHeadcountSummary(summary) {
  if (!summary) return null;

  const metrics = summary.metrics || {};
  const latestPayload = summary.latest?.payload || {};

  return {
    count: metrics.count ?? latestPayload.count ?? null,
    zone: latestPayload.zone || null,
    lastUpdated: summary.last_updated,
    total: summary.stats?.total ?? 0,
    latest: summary.latest,
  };
}

export function mapCrowdSummary(summary) {
  if (!summary) return null;

  const metrics = summary.metrics || {};
  const latestPayload = summary.latest?.payload || {};

  return {
    density: metrics.density ?? latestPayload.density ?? null,
    occupancy: metrics.occupancy ?? latestPayload.occupancy ?? null,
    lastUpdated: summary.last_updated,
    total: summary.stats?.total ?? 0,
    latest: summary.latest,
  };
}

export function mapDeviceHealthSummary(summary) {
  if (!summary) return null;

  const metrics = summary.metrics || {};
  const latestPayload = summary.latest?.payload || {};

  return {
    healthState: metrics.health_state || latestPayload.health_state || 'unknown',
    cpuUsage: metrics.cpu_usage ?? latestPayload.cpu_usage ?? 0,
    ramUsage: metrics.memory_usage ?? latestPayload.ram_usage ?? 0,
    gpuUsage: latestPayload.gpu_usage ?? 0,
    diskUsage: latestPayload.disk_usage ?? 0,
    storageUsage: latestPayload.storage_usage ?? 0,
    temperature: latestPayload.temperature ?? 0,
    runtimeUptime: latestPayload.runtime_uptime ?? 0,
    lastUpdated: summary.last_updated,
    total: summary.stats?.total ?? 0,
    warnCount: summary.stats?.warn_count ?? 0,
    errorCount: summary.stats?.error_count ?? 0,
  };
}

export function mapDeviceHealthEdge(summary) {
  const mapped = mapDeviceHealthSummary(summary);
  if (!mapped) return null;

  return {
    healthState: mapped.healthState,
    cpuUsage: mapped.cpuUsage,
    gpuUsage: mapped.gpuUsage,
    ramUsage: mapped.ramUsage,
    diskUsage: mapped.diskUsage,
    storageUsage: mapped.storageUsage,
    temperature: mapped.temperature,
    runtimeUptime: mapped.runtimeUptime,
    cameras: [],
  };
}

export function mapAnalyticsKpis(headcountSummary, crowdSummary, alertsPagination) {
  const headcount = mapHeadcountSummary(headcountSummary);
  const crowd = mapCrowdSummary(crowdSummary);

  return {
    detections: { active: headcount?.count ?? 0, last_24h: headcount?.total ?? 0 },
    alerts: { active: alertsPagination?.total ?? 0, last_24h: alertsPagination?.total ?? 0 },
    cameras: { uptime_pct: 0, online: 0, total: 0 },
    occupancy: {
      current_pct: crowd?.occupancy ?? (headcount?.count != null ? Math.min(100, headcount.count) : 0),
    },
    crowd: {
      density_index: crowd?.density ?? 0,
      zones_monitored: crowd?.occupancy != null ? 1 : 0,
    },
    queue: { avg_wait_min: 0, active_queues: 0 },
  };
}
