import { useMemo, useState } from 'react';
import { Plus, RefreshCw, Search, Camera as CameraIcon } from 'lucide-react';
import { toast } from 'sonner';
import {
  PageContainer,
  PageHeader,
  PageErrorState,
  PageLoadingState,
  DashboardMetricCard,
  DashboardPanel,
} from '@/components/layout';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';
import usePermission from '@/hooks/usePermission';
import { useCameras } from '@/hooks/cameras/useCameras';
import { useCameraPipeline } from '@/hooks/cameras/useCameraPipeline';
import { cameraApi } from '@/services/cameras/cameraApi';
import { pipelineApi } from '@/services/pipeline/pipelineApi';
import CameraCard from './CameraCard';
import AddCameraModal, { EditCameraModal } from './AddCameraModal';
import CameraDiagnosticsModal from './CameraDiagnosticsModal';

export default function CameraManagementDashboard() {
  const { hasPermission } = usePermission();
  const canManage = hasPermission(PERMISSIONS.CAMERA_MANAGE);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { cameras, loading, error, refetch } = useCameras({ search, status: statusFilter || undefined });
  const pipeline = useCameraPipeline();

  const [addOpen, setAddOpen] = useState(false);
  const [editCamera, setEditCamera] = useState(null);
  const [diagCamera, setDiagCamera] = useState(null);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [pipelineSummary, setPipelineSummary] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return cameras;
    return cameras.filter(
      (c) =>
        c.name?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q) ||
        c.id?.toLowerCase().includes(q)
    );
  }, [cameras, search]);

  const stats = useMemo(() => {
    const live = cameras.filter((c) => c.pipeline?.state === 'live').length;
    const reconnecting = cameras.filter((c) => c.pipeline?.state === 'reconnecting').length;
    const offline = cameras.length - live - reconnecting;
    return { live, reconnecting, offline };
  }, [cameras]);

  const refreshAll = async () => {
    setRefreshing(true);
    try {
      const [_, status] = await Promise.all([refetch(), pipelineApi.getStatus().catch(() => null)]);
      setPipelineSummary(status);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSave = async (payload, editing) => {
    setSaving(true);
    try {
      if (editing) {
        await cameraApi.update(editing.id, payload);
        toast.success('Camera updated');
      } else {
        await cameraApi.create(payload);
        toast.success('Camera registered');
      }
      setAddOpen(false);
      setEditCamera(null);
      await refreshAll();
    } catch (err) {
      toast.error(err.message || 'Failed to save camera');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (camera) => {
    if (!confirm(`Delete camera "${camera.name}"? Active pipeline will be stopped.`)) return;
    try {
      await cameraApi.delete(camera.id);
      toast.success('Camera deleted');
      await refreshAll();
    } catch (err) {
      toast.error(err.message || 'Failed to delete camera');
    }
  };

  const handlePipeline = async (camera, action) => {
    try {
      if (action === 'start') await pipeline.startPipeline(camera.id);
      if (action === 'stop') await pipeline.stopPipeline(camera.id);
      if (action === 'restart') await pipeline.restartPipeline(camera.id);
      toast.success(`Pipeline ${action} successful`);
      await refreshAll();
    } catch (err) {
      toast.error(err.message || `Pipeline ${action} failed`);
    }
  };

  if (loading && cameras.length === 0) {
    return (
      <PageContainer>
        <PageLoadingState message="Loading camera registry…" />
      </PageContainer>
    );
  }

  if (error && cameras.length === 0) {
    return (
      <PageContainer>
        <PageErrorState title="Camera registry unavailable" description={error} onRetry={refreshAll} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="space-y-6">
      <PageHeader
        title="Camera Registry & Pipeline Control"
        description="Enterprise edge camera management — registry on GARUDA MAIN, live RTSP pipelines on this edge node."
        actions={
          <>
            <button
              type="button"
              onClick={refreshAll}
              disabled={refreshing}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl border border-[var(--shell-border)] cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Status
            </button>
            <PermissionGate permission={PERMISSIONS.CAMERA_MANAGE}>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-[#FF8A00] to-[#FFA733] text-white cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Camera
              </button>
            </PermissionGate>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardMetricCard icon={CameraIcon} label="Registered" value={cameras.length} tone="orange" />
        <DashboardMetricCard icon={CameraIcon} label="Live Pipelines" value={stats.live} tone="green" />
        <DashboardMetricCard icon={CameraIcon} label="Reconnecting" value={stats.reconnecting} tone="purple" />
        <DashboardMetricCard icon={CameraIcon} label="Inactive / Offline" value={stats.offline} tone="blue" />
      </div>

      <DashboardPanel
        title="Camera Fleet"
        description={
          pipelineSummary
            ? `${pipelineSummary.active_sessions ?? 0} active inference sessions · health monitor ${pipelineSummary.health_monitor_active ? 'on' : 'off'}`
            : 'On-demand status refresh — no websocket polling'
        }
      >
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--shell-text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cameras…"
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-[var(--shell-border)] bg-[var(--shell-bg)]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm rounded-lg border border-[var(--shell-border)] bg-[var(--shell-bg)]"
          >
            <option value="">All statuses</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
            <option value="error">Error</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-[var(--shell-text-muted)] py-8 text-center">
            No cameras match your filters. Add a camera to begin live RTSP inference.
          </p>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filtered.map((camera) => (
              <CameraCard
                key={camera.id}
                camera={camera}
                busy={pipeline.busyId}
                canManage={canManage}
                onStart={(c) => handlePipeline(c, 'start')}
                onStop={(c) => handlePipeline(c, 'stop')}
                onRestart={(c) => handlePipeline(c, 'restart')}
                onEdit={setEditCamera}
                onDelete={handleDelete}
                onDiagnostics={setDiagCamera}
              />
            ))}
          </div>
        )}
      </DashboardPanel>

      <AddCameraModal
        open={addOpen}
        onOpenChange={setAddOpen}
        onSubmit={(payload) => handleSave(payload, null)}
        loading={saving}
      />

      <EditCameraModal
        open={Boolean(editCamera)}
        onOpenChange={(open) => !open && setEditCamera(null)}
        camera={editCamera}
        onSubmit={(payload) => handleSave(payload, editCamera)}
        loading={saving}
      />

      <CameraDiagnosticsModal
        open={Boolean(diagCamera)}
        onOpenChange={(open) => !open && setDiagCamera(null)}
        camera={diagCamera}
      />
    </PageContainer>
  );
}
