import { useState } from 'react';
import { motion } from 'framer-motion';
import { Users, UserPlus, RefreshCw, Shield, Pencil, ToggleLeft, ToggleRight } from 'lucide-react';
import { toast } from 'sonner';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '../../rbac/permissions';
import { useAdminUsers } from '@/hooks/useAdminUsers';
import { PageLoadingState, PageErrorState, DashboardPanel } from '@/components/layout';
import { ROLE_LABELS } from '@/rbac/roles';

const ROLES = [
  { value: 'security', label: 'Security' },
  { value: 'edge_admin', label: 'Edge Admin' },
];

function UserFormModal({ open, onClose, onSubmit, saving, initial }) {
  const [form, setForm] = useState(
    initial || { username: '', password: '', role: 'security' }
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xl w-full max-w-md p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">
          {initial ? 'Edit User' : 'Add Edge User'}
        </h3>
        <div className="space-y-4">
          <Field label="Username" value={form.username} onChange={(v) => setForm((p) => ({ ...p, username: v }))} />
          {!initial && (
            <Field label="Password" type="password" value={form.password} onChange={(v) => setForm((p) => ({ ...p, password: v }))} />
          )}
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              className="w-full mt-1 rounded-xl px-4 py-3 text-sm border border-gray-200"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-xl border">Cancel</button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSubmit(form)}
            className="px-4 py-2 text-sm font-semibold rounded-xl orange-gradient-bg text-white disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full mt-1 rounded-xl px-4 py-3 text-sm border border-gray-200"
      />
    </div>
  );
}

const EdgeAdminUsers = () => {
  const { users, loading, error, saving, refetch, createUser, updateUser, toggleUserStatus } = useAdminUsers();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const handleCreate = async (form) => {
    try {
      await createUser(form);
      toast.success('User created');
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to create user');
    }
  };

  const handleUpdate = async (form) => {
    try {
      await updateUser(editing.id, { username: form.username, role: form.role });
      toast.success('User updated');
      setEditing(null);
    } catch (err) {
      toast.error(err.message || 'Failed to update user');
    }
  };

  const handleToggle = async (user) => {
    if (String(user.id).startsWith('usr_mock_')) {
      toast.error('Mock users cannot be modified in dev mode');
      return;
    }
    try {
      await toggleUserStatus(user.id, !user.isActive);
      toast.success(user.isActive ? 'User deactivated' : 'User activated');
    } catch (err) {
      toast.error(err.message || 'Failed to update status');
    }
  };

  if (loading && !users.length) {
    return <PageLoadingState message="Loading users from admin API…" />;
  }

  if (error && !users.length) {
    return <PageErrorState title="Users unavailable" description={error} onRetry={() => refetch()} />;
  }

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-[#FF8A00]" />
            User Management
          </h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Organization-scoped edge operator accounts — live from /api/admin/users
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refetch({ silent: false })}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <PermissionGate permission={PERMISSIONS.USER_MANAGE}>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-[#FF8A00] to-[#FFA733] text-white text-sm font-semibold rounded-xl shadow-md cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              Add Edge User
            </button>
          </PermissionGate>
        </div>
      </div>

      <DashboardPanel title={`Edge Users (${users.length})`} noPadding>
        {users.length === 0 ? (
          <div className="p-12 text-center">
            <Shield className="w-10 h-10 text-[#FF8A00] mx-auto mb-3 opacity-60" />
            <p className="text-sm text-gray-500">No users found for this edge scope</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50/60">
                  <th className="px-6 py-3 text-left">Username</th>
                  <th className="px-4 py-3 text-left">Role</th>
                  <th className="px-4 py-3 text-left">Status</th>
                  <th className="px-4 py-3 text-left">Last Login</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-3.5 font-semibold text-gray-900">{user.username}</td>
                    <td className="px-4 py-3.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#FF8A00] bg-orange-50 px-2 py-1 rounded-full border border-orange-100">
                        {ROLE_LABELS[user.role] || user.role}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`text-xs font-bold ${user.isActive ? 'text-emerald-600' : 'text-gray-400'}`}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-500 font-mono">
                      {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <PermissionGate permission={PERMISSIONS.USER_MANAGE}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEditing(user)}
                            className="p-2 text-gray-400 hover:text-orange-500 rounded-lg"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggle(user)}
                            className="p-2 text-gray-400 hover:text-orange-500 rounded-lg"
                            title={user.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {user.isActive ? <ToggleRight className="w-4 h-4" /> : <ToggleLeft className="w-4 h-4" />}
                          </button>
                        </div>
                      </PermissionGate>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DashboardPanel>

      <UserFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSubmit={handleCreate} saving={saving} />
      <UserFormModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        onSubmit={handleUpdate}
        saving={saving}
        initial={editing ? { username: editing.username, role: editing.role, password: '' } : null}
      />
    </motion.div>
  );
};

export default EdgeAdminUsers;
