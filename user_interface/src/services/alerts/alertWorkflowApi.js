import api from '@/api/axiosInstance';

function unwrap(response) {
  const payload = response.data;
  if (payload?.success === false) {
    const err = new Error(payload.error?.message || 'Request failed');
    err.code = payload.error?.code;
    throw err;
  }
  return payload?.data ?? payload;
}

export const alertWorkflowApi = {
  getTimeline: (alertId) => unwrap(api.get(`/alerts/${alertId}/timeline`)),
  acknowledge: (alertId, body = {}) => unwrap(api.patch(`/alerts/${alertId}/acknowledge`, body)),
  resolve: (alertId, body = {}) => unwrap(api.patch(`/alerts/${alertId}/resolve`, body)),
  falsePositive: (alertId, body = {}) => unwrap(api.patch(`/alerts/${alertId}/false-positive`, body)),
  assign: (alertId, body) => unwrap(api.patch(`/alerts/${alertId}/assign`, body)),
  addNote: (alertId, body) => unwrap(api.post(`/alerts/${alertId}/notes`, body)),
};

export const incidentApi = {
  list: (params) => unwrap(api.get('/incidents', { params })),
  create: (body) => unwrap(api.post('/incidents', body)),
};
