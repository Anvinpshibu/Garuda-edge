import { useState } from 'react';
import { toast } from 'sonner';
import { PageHeader, PageLoadingState, PageErrorState, DashboardPanel } from '@/components/layout';
import { useRuntimeOverview, useRuntimeDiagnostics } from '@/hooks/runtime/useRuntime';
import { runtimeApi } from '@/services/runtime/runtimeApi';
import useRuntimeStore from '@/store/useRuntimeStore';
import RuntimeStatusCard from '@/features/runtime/components/RuntimeStatusCard';
import { RuntimeHealthIndicator } from '@/features/runtime/components/RuntimeStatusBadge';
import RuntimeMetricsPanel from '@/features/runtime/components/RuntimeMetricsPanel';
import PipelineMonitoringTable from '@/features/runtime/components/PipelineMonitoringTable';
import RuntimeControlPanel from '@/features/runtime/components/RuntimeControlPanel';
import RuntimeLogsViewer from '@/features/runtime/components/RuntimeLogsViewer';
import RuntimeEventFeed from '@/features/runtime/components/RuntimeEventFeed';
import ActiveModelsOverview from '@/features/runtime/components/ActiveModelsOverview';
import RuntimeDiagnosticsModal from '@/features/runtime/components/RuntimeDiagnosticsModal';

export default function RuntimeControlCenter() {
  const { loading, error, refetch } = useRuntimeOverview();
  const runtime = useRuntimeStore((s) => s.runtime);
  const health = useRuntimeStore((s) => s.health);
  const metrics = useRuntimeStore((s) => s.metrics);
  const pipelines = useRuntimeStore((s) => s.pipelines);
  const activeModels = useRuntimeStore((s) => s.activeModels);
  const events = useRuntimeStore((s) => s.events);
  const logs = useRuntimeStore((s) => s.logs);
  const wsStatus = useRuntimeStore((s) => s.wsStatus);

  const { diagnostics, loading: diagLoading, fetchDiagnostics } = useRuntimeDiagnostics();
  const [controlLoading, setControlLoading] = useState(false);
  const [pipelineLoadingId, setPipelineLoadingId] = useState(null);
  const [diagOpen, setDiagOpen] = useState(false);

  const runAction = async (fn, successMsg) => {
    setControlLoading(true);
    try {
      const result = await fn();
      toast.success(result.message || successMsg);
      await refetch();
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setControlLoading(false);
    }
  };

  const runPipelineAction = async (id, fn, successMsg) => {
    setPipelineLoadingId(id);
    try {
      await fn();
      toast.success(successMsg);
      await refetch();
    } catch (err) {
      toast.error(err.message || 'Pipeline action failed');
    } finally {
      setPipelineLoadingId(null);
    }
  };

  const openDiagnostics = async () => {
    setDiagOpen(true);
    await fetchDiagnostics();
  };

  if (loading) return <PageLoadingState message="Loading AI runtime…" />;
  if (error) return <PageErrorState title="Runtime unavailable" description={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Runtime Control Center"
        description="Monitor inference engines, pipeline health, and system metrics on this edge node."
        badge={
          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${wsStatus === 'connected' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-500/10 text-slate-500'}`}>
            WS {wsStatus}
          </span>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <RuntimeStatusCard runtime={runtime} metrics={metrics} />
          <RuntimeMetricsPanel metrics={metrics} runtime={runtime} />
        </div>
        <div className="space-y-4">
          <div className="p-5 rounded-2xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
            <RuntimeHealthIndicator score={health?.score} status={health?.status} />
          </div>
          <RuntimeControlPanel
            runtime={runtime}
            loading={controlLoading}
            onRestart={() => runAction(runtimeApi.restartRuntime, 'Runtime restart initiated')}
            onStop={() => runAction(runtimeApi.stopRuntime, 'Runtime stopped')}
            onStart={() => runAction(runtimeApi.startRuntime, 'Runtime starting')}
            onRecover={() => runAction(runtimeApi.recoverRuntime, 'Recovery initiated')}
            onDiagnostics={openDiagnostics}
          />
        </div>
      </div>

      <DashboardPanel title="Active Pipelines" description="Inference pipeline monitoring and lifecycle control">
        <PipelineMonitoringTable
          pipelines={pipelines}
          loadingId={pipelineLoadingId}
          onRestart={(p) => runPipelineAction(p.pipeline_id, () => runtimeApi.restartPipeline(p.pipeline_id), 'Pipeline restart queued')}
          onStop={(p) => runPipelineAction(p.pipeline_id, () => runtimeApi.stopPipeline(p.pipeline_id), 'Pipeline stopped')}
          onStart={(p) => runPipelineAction(p.pipeline_id, () => runtimeApi.startPipeline(p.pipeline_id), 'Pipeline starting')}
        />
      </DashboardPanel>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ActiveModelsOverview models={activeModels} />
        <RuntimeEventFeed events={events} />
      </div>

      <RuntimeLogsViewer logs={logs} />

      <RuntimeDiagnosticsModal
        open={diagOpen}
        onOpenChange={setDiagOpen}
        diagnostics={diagnostics}
        loading={diagLoading}
      />
    </div>
  );
}
