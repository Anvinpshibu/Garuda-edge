import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Camera, Zap, Scan, BrainCircuit } from 'lucide-react';
import { toast } from 'sonner';
import {
  PageContainer,
  PageHeader,
  PageErrorState,
  PageLoadingState,
  DashboardPanel,
} from '@/components/layout';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';
import usePermission from '@/hooks/usePermission';
import { useCamera } from '@/hooks/cameras/useCameras';
import { cameraApi } from '@/services/cameras/cameraApi';
import CameraStatusBadge from '@/features/cameras/components/CameraStatusBadge';
import CameraHealthIndicator from '@/features/cameras/components/CameraHealthIndicator';
import StreamPreviewModal from '@/features/cameras/components/StreamPreviewModal';
import RoiConfigPanel from '@/features/cameras/components/RoiConfigPanel';
import AnalyticsConfigPanel from '@/features/cameras/components/AnalyticsConfigPanel';
import CameraFormModal from '@/features/cameras/components/CameraFormModal';
import { useCameraGroups, useCameraMeta } from '@/hooks/cameras/useCameras';
import { CAMERA_TYPE_LABELS, formatLastSeen } from '@/features/cameras/constants';

const TABS = [
  { id: 'overview', label: 'Overview', icon: Camera },
  { id: 'stream', label: 'Stream Config', icon: Zap },
  { id: 'roi', label: 'ROI', icon: Scan },
  { id: 'analytics', label: 'Analytics', icon: BrainCircuit },
];

export default function CameraDetailPage({ basePath = '/dashboard/edge-admin/cameras' }) {
  const { cameraId } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = usePermission();
  const canManage = hasPermission(PERMISSIONS.CAMERA_MANAGE);

  const { camera, loading, error, refetch } = useCamera(cameraId);
  const { groups } = useCameraGroups();
  const meta = useCameraMeta();

  const [tab, setTab] = useState('overview');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);

  const handleValidate = async () => {
    setValidating(true);
    try {
      const result = await cameraApi.validateStream(cameraId);
      toast.success(result.message || 'Stream validated');
      refetch();
    } catch (err) {
      toast.error(err.message || 'Validation failed');
    } finally {
      setValidating(false);
    }
  };

  const handleSnapshot = async () => {
    try {
      const result = await cameraApi.snapshotTest(cameraId);
      toast.success(result.message || 'Snapshot test queued');
    } catch (err) {
      toast.error(err.message || 'Snapshot test failed');
    }
  };

  const handleAnalyticsToggle = async (enabled) => {
    try {
      await cameraApi.updateAnalytics(cameraId, { analytics_enabled: enabled });
      toast.success('Analytics configuration updated');
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to update analytics');
    }
  };

  const handleRoiSave = async (roiConfig) => {
    try {
      await cameraApi.updateRoi(cameraId, roiConfig);
      toast.success('ROI configuration saved');
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to save ROI');
    }
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      await cameraApi.update(cameraId, payload);
      toast.success('Camera updated');
      setEditOpen(false);
      refetch();
    } catch (err) {
      toast.error(err.message || 'Failed to update camera');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <PageLoadingState message="Loading camera details…" />
      </PageContainer>
    );
  }

  if (error || !camera) {
    return (
      <PageContainer>
        <PageErrorState title="Camera not found" description={error} onRetry={refetch} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(basePath)}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--shell-text-muted)] hover:text-[var(--shell-text)] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to cameras
      </button>

      <PageHeader
        title={camera.name}
        description={camera.location || 'No location configured'}
        badge={<CameraStatusBadge status={camera.status} />}
        actions={
          <>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="px-4 py-2 text-sm font-semibold rounded-xl border border-[var(--shell-border)] cursor-pointer"
            >
              Stream Preview
            </button>
            <PermissionGate permission={PERMISSIONS.CAMERA_MANAGE}>
              <button
                type="button"
                onClick={handleValidate}
                disabled={validating}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border border-[var(--shell-border)] cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${validating ? 'animate-spin' : ''}`} />
                Validate Stream
              </button>
              <button
                type="button"
                onClick={handleSnapshot}
                className="px-4 py-2 text-sm font-semibold rounded-xl border border-[var(--shell-border)] cursor-pointer"
              >
                Snapshot Test
              </button>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FFA733] text-white cursor-pointer"
              >
                Edit Camera
              </button>
            </PermissionGate>
          </>
        }
      />

      <div className="flex flex-wrap gap-2 border-b border-[var(--shell-border)] pb-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-t-lg cursor-pointer transition-colors ${
              tab === id
                ? 'text-[#FF8A00] border-b-2 border-[#FF8A00]'
                : 'text-[var(--shell-text-muted)] hover:text-[var(--shell-text)]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <CameraHealthIndicator health={camera.health} status={camera.status} />
            <DashboardPanel title="Camera Information">
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <Detail label="Camera ID" value={camera.cameraId} mono />
                <Detail label="Type" value={CAMERA_TYPE_LABELS[camera.type]} />
                <Detail label="IP Address" value={camera.ipAddress} mono />
                <Detail label="Last Seen" value={formatLastSeen(camera.lastSeen)} />
                <Detail label="Organization" value={camera.organizationId} mono />
                <Detail label="Branch" value={camera.branchId} mono />
                <Detail label="Edge Node" value={camera.edgeNodeId} mono />
                <Detail label="Analytics" value={camera.analyticsEnabled ? 'Enabled' : 'Disabled'} />
              </dl>
            </DashboardPanel>
          </div>
          <DashboardPanel title="Quick Actions">
            <p className="text-sm text-[var(--shell-text-muted)] mb-4">
              Stream preview uses registered RTSP endpoint. Live rendering connects via AI runtime gateway when enabled.
            </p>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="w-full py-2.5 text-sm font-semibold rounded-xl bg-slate-900 text-white cursor-pointer"
            >
              Open Stream Preview
            </button>
          </DashboardPanel>
        </div>
      )}

      {tab === 'stream' && (
        <DashboardPanel title="RTSP / Stream Configuration">
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <Detail label="RTSP URL" value={camera.rtspUrl} mono className="sm:col-span-2" />
            <Detail label="Transport" value={camera.streamConfig?.transport} />
            <Detail label="Codec" value={camera.streamConfig?.codec} />
            <Detail label="Resolution" value={camera.streamConfig?.resolution} />
            <Detail label="FPS" value={camera.streamConfig?.fps} />
          </dl>
          {camera.onvifConfig?.enabled && (
            <div className="mt-6 pt-6 border-t border-[var(--shell-border)]">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-3">ONVIF</h4>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <Detail label="Endpoint" value={camera.onvifConfig?.endpoint} mono className="sm:col-span-2" />
                <Detail label="Profile" value={camera.onvifConfig?.profile} />
              </dl>
            </div>
          )}
        </DashboardPanel>
      )}

      {tab === 'roi' && (
        <RoiConfigPanel camera={camera} canManage={canManage} onSave={handleRoiSave} />
      )}

      {tab === 'analytics' && (
        <AnalyticsConfigPanel camera={camera} canManage={canManage} onToggle={handleAnalyticsToggle} />
      )}

      <StreamPreviewModal open={previewOpen} onOpenChange={setPreviewOpen} camera={camera} />

      <CameraFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        camera={camera}
        groups={groups}
        meta={meta}
        onSubmit={handleSave}
        loading={saving}
      />
    </PageContainer>
  );
}

function Detail({ label, value, mono, className = '' }) {
  return (
    <div className={className}>
      <dt className="text-[10px] font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">{label}</dt>
      <dd className={`mt-0.5 text-[var(--shell-text)] ${mono ? 'font-mono text-xs break-all' : ''}`}>{value || '—'}</dd>
    </div>
  );
}
