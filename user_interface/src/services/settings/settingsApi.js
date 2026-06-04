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

export const settingsApi = {
  get: (params) => unwrap(api.get('/settings', { params })),
  patch: (body) => unwrap(api.patch('/settings', body)),
};

export default settingsApi;
