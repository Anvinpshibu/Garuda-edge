import api from '@/api/axiosInstance';

function unwrapArray(response) {
  const payload = response.data;
  if (Array.isArray(payload)) return payload;
  if (payload?.success === false) {
    const err = new Error(payload.error?.message || payload.message || 'Request failed');
    err.code = payload.error?.code;
    throw err;
  }
  return payload?.data?.users ?? payload?.data ?? payload?.users ?? payload ?? [];
}

function unwrapObject(response) {
  const payload = response.data;
  if (payload?.success === false) {
    const err = new Error(payload.error?.message || payload.message || 'Request failed');
    err.code = payload.error?.code;
    throw err;
  }
  return payload?.data ?? payload;
}

export function normalizeAdminUser(raw) {
  return {
    id: raw.id || raw.user_id,
    username: raw.username,
    email: raw.email,
    role: raw.role,
    organizationId: raw.organization_id || raw.organizationId,
    branchId: raw.branch_id || raw.branchId,
    edgeNodeId: raw.edge_node_id || raw.edgeNodeId,
    isActive: raw.is_active ?? raw.isActive ?? true,
    lastLoginAt: raw.last_login_at || raw.lastLoginAt || raw.lastLogin,
  };
}

export const adminApi = {
  listUsers: async () => {
    const data = await unwrapArray(await api.get('/admin/users'));
    return (Array.isArray(data) ? data : []).map(normalizeAdminUser);
  },
  createUser: async (body) => {
    const data = unwrapObject(await api.post('/admin/users', body));
    return normalizeAdminUser(data.user || data);
  },
  updateUser: async (id, body) => {
    const data = unwrapObject(await api.put(`/admin/users/${id}`, body));
    return normalizeAdminUser(data.user || data);
  },
  updateUserStatus: async (id, isActive) => {
    const data = unwrapObject(await api.patch(`/admin/users/${id}/status`, { isActive }));
    return normalizeAdminUser(data.user || data);
  },
};

export default adminApi;
