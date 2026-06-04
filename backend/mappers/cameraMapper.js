function parseDescriptionMeta(description) {
  if (!description) return { zone: 'default', notes: '' };
  try {
    const parsed = JSON.parse(description);
    if (parsed && typeof parsed === 'object') {
      return {
        zone: parsed.zone || 'default',
        notes: parsed.notes || parsed.label || '',
      };
    }
  } catch {
    // plain text description — treat as zone label
  }
  return { zone: description, notes: '' };
}

function toDescriptionMeta(zone, notes = '') {
  return JSON.stringify({ zone: zone || 'default', notes: notes || '' });
}

const STATUS_TO_API = {
  ONLINE: 'online',
  OFFLINE: 'offline',
  MAINTENANCE: 'inactive',
  ERROR: 'error',
  RECORDING: 'online',
};

const STATUS_TO_DB = {
  online: 'ONLINE',
  offline: 'OFFLINE',
  inactive: 'MAINTENANCE',
  error: 'ERROR',
  reconnecting: 'OFFLINE',
};

function mapStatusFromDb(status) {
  return STATUS_TO_API[status] || String(status || 'offline').toLowerCase();
}

function mapStatusToDb(status) {
  return STATUS_TO_DB[status] || 'OFFLINE';
}

function toCameraJSON(row, extras = {}) {
  if (!row) return null;
  const meta = parseDescriptionMeta(row.description);

  return {
    camera_id: row.id,
    camera_name: row.name,
    rtsp_url: row.rtspUrl,
    ip_address: row.ipAddress,
    location: row.location || '',
    zone: meta.zone,
    organization_id: row.organizationId,
    branch_id: row.departmentId,
    edge_node_id: row.edgeNodeId,
    enabled: row.isActive,
    status: mapStatusFromDb(row.status),
    model: row.model,
    firmware: row.firmware,
    created_at: row.createdAt,
    updated_at: row.updatedAt,
    pipeline: extras.pipeline || null,
    health: extras.health || null,
    latest_detections: extras.latest_detections || [],
  };
}

function fromCreatePayload(body, user) {
  return {
    name: body.camera_name || body.name,
    rtspUrl: body.rtsp_url || body.rtspUrl || null,
    ipAddress: body.ip_address || body.ipAddress || null,
    location: body.location || '',
    description: toDescriptionMeta(body.zone, body.notes),
    organizationId: body.organization_id || user.organization_id,
    departmentId: body.branch_id || user.branch_id,
    edgeNodeId: body.edge_node_id || user.edge_node_id,
    status: mapStatusToDb(body.status || 'offline'),
    model: body.model || null,
    firmware: body.firmware || null,
    isActive: body.enabled !== false,
    userId: user.id || null,
  };
}

function fromUpdatePayload(body) {
  const patch = {};

  if (body.camera_name !== undefined || body.name !== undefined) {
    patch.name = body.camera_name || body.name;
  }
  if (body.rtsp_url !== undefined || body.rtspUrl !== undefined) {
    patch.rtspUrl = body.rtsp_url ?? body.rtspUrl;
  }
  if (body.ip_address !== undefined || body.ipAddress !== undefined) {
    patch.ipAddress = body.ip_address ?? body.ipAddress;
  }
  if (body.location !== undefined) patch.location = body.location;
  if (body.zone !== undefined || body.notes !== undefined) {
    patch.description = toDescriptionMeta(body.zone, body.notes);
  }
  if (body.branch_id !== undefined) patch.departmentId = body.branch_id;
  if (body.edge_node_id !== undefined) patch.edgeNodeId = body.edge_node_id;
  if (body.enabled !== undefined) patch.isActive = body.enabled;
  if (body.status !== undefined) patch.status = mapStatusToDb(body.status);
  if (body.model !== undefined) patch.model = body.model;
  if (body.firmware !== undefined) patch.firmware = body.firmware;

  return patch;
}

module.exports = {
  toCameraJSON,
  fromCreatePayload,
  fromUpdatePayload,
  mapStatusFromDb,
  mapStatusToDb,
  parseDescriptionMeta,
};
