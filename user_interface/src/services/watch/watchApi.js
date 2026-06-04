import api from '@/api/axiosInstance';
import { getStoredUser } from '@/services/auth/authStorage';

function unwrap(response) {
  const payload = response.data;
  if (payload?.success === false) {
    const err = new Error(payload.error?.message || 'Watch API request failed');
    err.code = payload.error?.code;
    err.details = payload.error?.details;
    throw err;
  }
  return payload?.data ?? payload;
}

function buildScopeParams(params = {}) {
  const user = getStoredUser();
  return {
    organization_id: params.organization_id || user?.organizationId,
    branch_id: params.branch_id || user?.branchId,
    edge_node_id: params.edge_node_id || user?.edgeNodeId,
    page: params.page,
    limit: params.limit,
    feature_key: params.feature_key,
    start_date: params.start_date,
    end_date: params.end_date,
    log_level: params.log_level,
    media_type: params.media_type,
    alert_id: params.alert_id,
    camera_id: params.camera_id,
  };
}

function cleanParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );
}

async function getWatch(path, params = {}) {
  const response = await api.get(path, { params: cleanParams(buildScopeParams(params)) });
  return unwrap(response);
}

export const watchApi = {
  getHeadcount: (params) => getWatch('/watch/headcount', params),
  getCrowd: (params) => getWatch('/watch/crowd', params),
  getDeviceHealth: (params) => getWatch('/watch/device-health', params),
  getAlerts: (params) => getWatch('/watch/alerts', params),
  getIncidents: (params) => getWatch('/watch/incidents', params),
  getLatest: (params) => getWatch('/watch/latest', params),
  getFeed: (params) => getWatch('/watch/feed', params),
};

export default watchApi;
