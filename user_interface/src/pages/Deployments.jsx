import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Plus, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '../rbac/permissions';
import ActiveDeploymentsTable from '../components/tables/ActiveDeploymentsTable';
import DeploymentQueue from '../components/deployments/DeploymentQueue';
import RollbackPolicyCard from '../components/deployments/RollbackPolicyCard';
import { useRuntimeOverview } from '@/hooks/useRuntimeOverview';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { PageLoadingState, PageErrorState } from '@/components/layout';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';

function mapPipelineToDeployment(session) {
  const metrics = session.metrics || {};
  return {
    model: session.model_name || session.camera_id || 'Pipeline',
    version: session.model_version || session.pipeline_id || '—',
    runtime: session.runtime || 'TensorRT',
    status: session.state === 'live' ? 'Live' : session.state === 'starting' ? 'Starting' : 'Idle',
    uptime: session.uptime_sec ? `${Math.floor(session.uptime_sec / 3600)}h ${Math.floor((session.uptime_sec % 3600) / 60)}m` : '—',
    inferences: metrics.inference_count != null ? String(metrics.inference_count) : `${Math.round(metrics.inference_fps || 0)} fps`,
  };
}

function mapQueueItem(session) {
  return {
    model: session.model_name || session.camera_id || 'Pipeline',
    status: session.state === 'starting' ? 'Deploying' : session.state === 'stopped' ? 'Queued' : session.state,
  };
}

const Deployments = () => {
  const runtimeWatch = useRuntimeOverview();

  const refresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.monitoring,
    refreshKey: 'deployments',
    onRefresh: ({ silent }) => runtimeWatch.refetch({ silent }),
  });

  const deployments = useMemo(
    () => (runtimeWatch.pipelines || []).filter((p) => p.state === 'live' || p.state === 'running').map(mapPipelineToDeployment),
    [runtimeWatch.pipelines]
  );

  const queue = useMemo(
    () => (runtimeWatch.pipelines || []).filter((p) => p.state !== 'live' && p.state !== 'running').map(mapQueueItem),
    [runtimeWatch.pipelines]
  );

  if (runtimeWatch.loading && !runtimeWatch.pipelines?.length) {
    return <PageLoadingState message="Loading pipeline deployments from runtime API…" />;
  }

  if (runtimeWatch.error && !runtimeWatch.pipelines?.length) {
    return (
      <PageErrorState
        title="Deployments unavailable"
        description={runtimeWatch.error}
        onRetry={() => refresh.refreshNow({ silent: false })}
      />
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-[#111827]">Deployments</h1>
          <p className="text-[#6B7280] mt-1">Live AI models and pipelines on this edge node</p>
        </div>
        <div className="flex items-center gap-2">
          <AutoRefreshIndicator
            lastRefreshedAt={refresh.lastRefreshedAt}
            isPaused={refresh.isPaused}
            isRefreshing={refresh.isRefreshing}
            intervalMs={REFRESH_INTERVALS.monitoring}
          />
          <button
            type="button"
            onClick={() => refresh.refreshNow({ silent: false })}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refresh.isRefreshing ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <PermissionGate permission={PERMISSIONS.DEPLOYMENT_MANAGE}>
            <button
              type="button"
              onClick={() => toast.message('Deploy models via Runtime Manager or inference service')}
              className="flex items-center gap-2 bg-gradient-to-tr from-orange-500 to-amber-400 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg"
            >
              <Plus className="w-5 h-5" />
              New Deployment
            </button>
          </PermissionGate>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <ActiveDeploymentsTable deployments={deployments} />
        </div>
        <div className="space-y-8">
          <DeploymentQueue queue={queue} />
          <RollbackPolicyCard />
        </div>
      </div>
    </motion.div>
  );
};

export default Deployments;
