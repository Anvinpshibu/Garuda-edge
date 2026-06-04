import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { PageHeader, PageLoadingState, PageErrorState, DashboardPanel } from '@/components/layout';
import { useDeviceHealth } from '@/hooks/useDeviceHealth';
import { mapDeviceHealthEdge, mapDeviceHealthSummary } from '@/services/watch/watchMappers';
import HardwareMetricsWidgets from '@/features/health/components/HardwareMetricsWidgets';
import HealthStateBadge from '@/features/health/components/HealthStateBadge';
import WatchFeedList from '@/features/watch/components/WatchFeedList';
import WatchPagination from '@/features/watch/components/WatchPagination';

export default function DiagnosticsDashboard() {
  const watch = useDeviceHealth({ initialParams: { limit: 10 } });

  const edge = useMemo(() => mapDeviceHealthEdge(watch.summary), [watch.summary]);
  const summary = useMemo(() => mapDeviceHealthSummary(watch.summary), [watch.summary]);

  const events = useMemo(
    () =>
      watch.items.slice(0, 5).map((item) => ({
        id: item.log_id,
        type: item.feature_key,
        featureKey: item.feature_key,
        title: item.message,
        message: item.message,
        payload: item.payload || {},
        eventAt: item.recorded_at,
      })),
    [watch.items]
  );

  if (watch.loading && !watch.items.length) {
    return <PageLoadingState message="Loading diagnostics from watch API…" />;
  }

  if (watch.error && !watch.items.length) {
    return (
      <PageErrorState
        title="Diagnostics unavailable"
        description={watch.error}
        onRetry={watch.refetch}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Diagnostics"
        description="Device health diagnostics sourced from GARUDA EDGE watch APIs."
        badge={summary?.healthState ? <HealthStateBadge state={summary.healthState} /> : null}
        actions={
          <button
            type="button"
            onClick={watch.refetch}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        }
      />

      <HardwareMetricsWidgets edge={edge} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <DiagStat label="CPU" value={`${summary?.cpuUsage ?? 0}%`} />
        <DiagStat label="RAM" value={`${summary?.ramUsage ?? 0}%`} />
        <DiagStat label="Warnings" value={summary?.warnCount ?? 0} />
        <DiagStat label="Errors" value={summary?.errorCount ?? 0} />
      </div>

      <DashboardPanel title="Recent Health Events" description="From /api/watch/device-health">
        <WatchFeedList items={events} emptyTitle="No diagnostic events" />
        <WatchPagination
          pagination={watch.pagination}
          onPageChange={watch.setPage}
          onLimitChange={watch.setLimit}
        />
      </DashboardPanel>
    </div>
  );
}

function DiagStat({ label, value }) {
  return (
    <div className="p-3 rounded-lg border border-[var(--shell-border)]">
      <p className="text-[10px] uppercase text-[var(--shell-text-muted)]">{label}</p>
      <p className="text-lg font-black font-mono">{value}</p>
    </div>
  );
}
