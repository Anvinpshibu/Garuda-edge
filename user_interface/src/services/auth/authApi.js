import api from '../../api/axiosInstance';

function unwrapResponse(response) {
  const payload = response.data;

  if (payload?.success === false) {
    const message = payload.error?.message || 'Request failed';
    const error = new Error(message);
    error.code = payload.error?.code;
    error.details = payload.error?.details;
    throw error;
  }

  return payload?.data ?? payload;
}

export async function loginRequest(username, password) {
  const payload = unwrapResponse(await api.post('/auth/login', { username, password }));
  return {
    ...payload,
    access_token: payload.access_token || payload.token,
    user: payload.user,
    expires_in: payload.expires_in || 900,
  };
}

export async function refreshSessionRequest() {
  const payload = unwrapResponse(await api.post('/auth/refresh'));
  return {
    ...payload,
    access_token: payload.access_token || payload.token,
    user: payload.user,
    expires_in: payload.expires_in || 900,
  };
}

export async function logoutRequest() {
  const data = unwrapResponse(await api.post('/auth/logout'));
  return data;
}

export async function fetchCurrentUserRequest() {
  const data = unwrapResponse(await api.get('/auth/me'));
  return data.user;
}

export async function validateSessionRequest() {
  const data = unwrapResponse(await api.get('/auth/session'));
  return data;
}

export async function fetchPermissionsRequest() {
  const data = unwrapResponse(await api.get('/auth/permissions'));
  return data;
}
