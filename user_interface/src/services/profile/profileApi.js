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

export const profileApi = {
  getMe: () => unwrap(api.get('/profile/me')),
  updateMe: (body) => unwrap(api.patch('/profile/me', body)),
  changePassword: (body) => unwrap(api.patch('/profile/password', body)),
  uploadAvatar: (body) => unwrap(api.post('/profile/avatar', body)),
};

export default profileApi;
