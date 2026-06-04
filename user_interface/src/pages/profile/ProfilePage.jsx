import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Shield,
  Building2,
  MapPin,
  Server,
  Calendar,
  Clock,
  RefreshCw,
  Save,
  KeyRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { profileApi } from '@/services/profile/profileApi';
import useAuthStore from '@/store/useAuthStore';
import { ROLE_LABELS } from '@/rbac/roles';
import {
  PageHeader,
  PageLoadingState,
  PageErrorState,
  DashboardPanel,
} from '@/components/layout';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    email_alerts: true,
    push_alerts: true,
    critical_only: false,
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  const loadProfile = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await profileApi.getMe();
      const p = data.profile || data;
      setProfile(p);
      setForm({
        full_name: p.full_name || '',
        email: p.email || '',
        email_alerts: p.notification_preferences?.email_alerts ?? true,
        push_alerts: p.notification_preferences?.push_alerts ?? true,
        critical_only: p.notification_preferences?.critical_only ?? false,
      });
    } catch (err) {
      setError(err.message || 'Failed to load profile');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const data = await profileApi.updateMe({
        full_name: form.full_name,
        email: form.email,
        notification_preferences: {
          email_alerts: form.email_alerts,
          push_alerts: form.push_alerts,
          critical_only: form.critical_only,
        },
      });
      setProfile(data.profile || data);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      toast.error('New passwords do not match');
      return;
    }
    setPasswordSaving(true);
    try {
      await profileApi.changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      toast.success('Password updated');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      toast.error(err.message || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading && !profile) {
    return <PageLoadingState message="Loading profile…" />;
  }

  const displayName =
    profile?.full_name ||
    user?.username ||
    user?.name ||
    'Security Operator';

  const roleLabel = ROLE_LABELS[profile?.role || user?.role] || profile?.role || user?.role || 'Security';

  if (error && !profile) {
    return (
      <div className="space-y-6 pb-12">
        <PageHeader title="Profile & Account" description="Session profile (offline fallback)" />
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Profile API unavailable — showing session user. {error}
        </div>
        <DashboardPanel>
          <div className="flex flex-col items-center text-center gap-4 py-6">
            <User className="w-12 h-12 text-[#FF8A00]" />
            <h2 className="text-xl font-black text-gray-900">{displayName}</h2>
            <p className="text-sm text-gray-500">@{user?.username || 'operator'}</p>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#FF8A00] bg-orange-50 border border-orange-100 px-2 py-1 rounded-full">
              {roleLabel}
            </span>
          </div>
        </DashboardPanel>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Profile & Account"
        description="Manage your account, scope, and notification preferences."
        actions={
          <button
            type="button"
            onClick={() => loadProfile({ silent: false })}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <DashboardPanel className="lg:col-span-1">
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <div className="w-20 h-20 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center">
              <User className="w-9 h-9 text-[#FF8A00]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900">{displayName}</h2>
              <p className="text-sm text-gray-500">@{profile?.username || user?.username}</p>
              <span className="inline-block mt-2 text-[10px] font-black uppercase tracking-wider text-[#FF8A00] bg-orange-50 border border-orange-100 px-2 py-1 rounded-full">
                {roleLabel}
              </span>
            </div>
            <div className="w-full space-y-2 text-left text-xs">
              <InfoRow icon={Building2} label="Organization" value={profile?.organization_name} />
              <InfoRow icon={MapPin} label="Branch" value={profile?.branch_name} />
              <InfoRow icon={Server} label="Edge Node" value={profile?.edge_node_name} />
              <InfoRow icon={Shield} label="Status" value={profile?.is_active ? 'Active' : 'Inactive'} />
              <InfoRow
                icon={Shield}
                label="Allowed portal"
                value={Array.isArray(profile?.allowed_portals) ? profile.allowed_portals.join(', ') : 'edge'}
              />
              <InfoRow
                icon={Calendar}
                label="Created"
                value={profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '—'}
              />
              <InfoRow
                icon={Clock}
                label="Last login"
                value={profile?.last_login_at ? new Date(profile.last_login_at).toLocaleString() : '—'}
              />
            </div>
          </div>
        </DashboardPanel>

        <DashboardPanel className="lg:col-span-2" title="Edit Profile">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field
              label="Full name"
              value={form.full_name}
              onChange={(v) => setForm((p) => ({ ...p, full_name: v }))}
            />
            <Field label="Username" value={profile?.username || ''} readOnly />
            <Field
              label="Email"
              icon={Mail}
              value={form.email}
              onChange={(v) => setForm((p) => ({ ...p, email: v }))}
            />
            <Field label="Role" value={roleLabel} readOnly />
          </div>

          <div className="mt-6 pt-6 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 mb-4">Notification preferences</h3>
            <div className="space-y-3">
              <Toggle
                label="Email alerts"
                checked={form.email_alerts}
                onChange={(v) => setForm((p) => ({ ...p, email_alerts: v }))}
              />
              <Toggle
                label="Push alerts"
                checked={form.push_alerts}
                onChange={(v) => setForm((p) => ({ ...p, push_alerts: v }))}
              />
              <Toggle
                label="Critical only"
                checked={form.critical_only}
                onChange={(v) => setForm((p) => ({ ...p, critical_only: v }))}
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveProfile}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider orange-gradient-bg text-white shadow-lg disabled:opacity-60"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save profile
            </button>
          </div>
        </DashboardPanel>
      </div>

      <DashboardPanel title="Change password">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl">
          <Field
            label="Current password"
            type="password"
            value={passwordForm.current_password}
            onChange={(v) => setPasswordForm((p) => ({ ...p, current_password: v }))}
          />
          <Field
            label="New password"
            type="password"
            value={passwordForm.new_password}
            onChange={(v) => setPasswordForm((p) => ({ ...p, new_password: v }))}
          />
          <Field
            label="Confirm password"
            type="password"
            value={passwordForm.confirm_password}
            onChange={(v) => setPasswordForm((p) => ({ ...p, confirm_password: v }))}
          />
        </div>
        <div className="mt-4">
          <button
            type="button"
            disabled={passwordSaving}
            onClick={handleChangePassword}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider border border-gray-200 bg-white hover:border-orange-200 disabled:opacity-60"
          >
            {passwordSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            Update password
          </button>
        </div>
      </DashboardPanel>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-2 text-gray-600">
      <Icon className="w-3.5 h-3.5 text-gray-400 shrink-0" />
      <span className="text-gray-400">{label}:</span>
      <span className="font-semibold text-gray-800 truncate">{value || '—'}</span>
    </div>
  );
}

function Field({ label, value, onChange, readOnly, type = 'text', icon: Icon }) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
        {Icon ? <Icon className="w-3 h-3" /> : null}
        {label}
      </label>
      <input
        type={type}
        readOnly={readOnly}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className={`w-full rounded-xl px-4 py-3 text-sm border ${
          readOnly ? 'bg-gray-50 text-gray-500 border-gray-100' : 'bg-white border-gray-200 focus:border-orange-300 focus:ring-2 focus:ring-orange-100'
        }`}
      />
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between py-2 cursor-pointer">
      <span className="text-sm font-semibold text-gray-800">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-orange-500' : 'bg-gray-200'}`}
      >
        <motion.span
          animate={{ x: checked ? 20 : 2 }}
          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
        />
      </button>
    </label>
  );
}
