import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '@/services/admin/adminApi';

export function useAdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchUsers = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const list = await adminApi.listUsers();
      setUsers(list);
      return list;
    } catch (err) {
      setError(err.message || 'Failed to load users');
      throw err;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers().catch(() => {});
  }, [fetchUsers]);

  const createUser = useCallback(async (body) => {
    setSaving(true);
    try {
      const user = await adminApi.createUser(body);
      setUsers((prev) => [...prev, user]);
      return user;
    } finally {
      setSaving(false);
    }
  }, []);

  const updateUser = useCallback(async (id, body) => {
    setSaving(true);
    try {
      const user = await adminApi.updateUser(id, body);
      setUsers((prev) => prev.map((u) => (u.id === id ? user : u)));
      return user;
    } finally {
      setSaving(false);
    }
  }, []);

  const toggleUserStatus = useCallback(async (id, isActive) => {
    setSaving(true);
    try {
      const user = await adminApi.updateUserStatus(id, isActive);
      setUsers((prev) => prev.map((u) => (u.id === id ? user : u)));
      return user;
    } finally {
      setSaving(false);
    }
  }, []);

  return {
    users,
    loading,
    error,
    saving,
    refetch: fetchUsers,
    createUser,
    updateUser,
    toggleUserStatus,
  };
}

export default useAdminUsers;
