import { useMemo } from 'react';
import { RefreshCw, HeartPulse } from 'lucide-react';
import {
  PageHeader,
  PageLoadingState,
  PageErrorState,
  DashboardPanel,
} from '@/components/layout';
import { useDeviceHealth } from '@/hooks/useDeviceHealth';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import {
  mapWatchLogItem,
  mapDeviceHealthSummary,
  mapDeviceHealthEdge,
} from '@/services/watch/watchMappers';
import HardwareMetricsWidgets from '@/features/health/components/HardwareMetricsWidgets';
import HealthStateBadge from '@/features/health/components/HealthStateBadge';
import WatchFeedList from '@/features/watch/components/WatchFeedList';
import WatchPagination from '@/features/watch/components/WatchPagination';
import WatchSummaryCards from '@/features/watch/components/WatchSummaryCards';
import WatchFiltersBar from '@/features/watch/components/WatchFiltersBar';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';
import { DEMO_EDGE_METRICS } from '@/constants/demoTelemetry';

export default function HealthDashboard() {
  const watch = useDeviceHealth({ initialParams: { limit: 20 } });

  const healthRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.deviceHealth,
    refreshKey: 'device-health',
    onRefresh: ({ silent }) => watch.refetch({ silent }),
  });

  const summary = useMemo(() => mapDeviceHealthSummary(watch.summary), [watch.summary]);
  const edge = useMemo(() => mapDeviceHealthEdge(watch.summary), [watch.summary]);
  const usingDemoTelemetry = !!watch.error;
  const displayEdge = usingDemoTelemetry ? DEMO_EDGE_METRICS : edge;
  
  const events = useMemo(
    () =>
      watch.items.map((item) => {
        const mapped = mapWatchLogItem(item);
        return {
          id: mapped.id,
          type: mapped.featureKey,
          featureKey: mapped.featureKey,
          title: mapped.title,
          message: mapped.message,
          payload: mapped.payload,
          eventAt: mapped.recordedAt,
        };
      }),
    [watch.items]
  );

  if (watch.loading && !watch.items.length) {
    return <PageLoadingState message="Loading device health from watch API…" />;
  }

  if (watch.error && !watch.items.length) {
    return (
      <PageErrorState
        title="Device health unavailable"
        description={watch.error}
        onRetry={() => healthRefresh.refreshNow({ silent: false })}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edge Health"
        description="Device and runtime health — auto-refresh every 20s."
        badge={summary?.healthState ? <HealthStateBadge state={summary.healthState} /> : null}
        actions={
          <>
            <AutoRefreshIndicator
              lastRefreshedAt={healthRefresh.lastRefreshedAt}
              isPaused={healthRefresh.isPaused}
              isRefreshing={healthRefresh.isRefreshing}
              intervalMs={REFRESH_INTERVALS.deviceHealth}
            />
            <button
              type="button"
              onClick={() => healthRefresh.refreshNow({ silent: false })}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${healthRefresh.isRefreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </>
        }
      />

      <WatchSummaryCards
        cards={[
          {
            icon: HeartPulse,
            label: 'Health State',
            value: summary?.healthState || 'unknown',
            tone: 'green',
          },
          {
            icon: HeartPulse,
            label: 'Warn Events',
            value: summary?.warnCount ?? 0,
            tone: 'orange',
          },
          {
            icon: HeartPulse,
            label: 'Error Events',
            value: summary?.errorCount ?? 0,
            tone: 'orange',
          },
        ]}
      />

      {watch.error && usingDemoTelemetry && (
        <p className="text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
          Telemetry API unavailable — showing demo system metrics.
        </p>
      )}

      <HardwareMetricsWidgets edge={displayEdge} />

      <WatchFiltersBar
        params={watch.params}
        loading={watch.loading}
        onChange={watch.updateFilters}
        onRefresh={() => healthRefresh.refreshNow({ silent: false })}
      />

      <DashboardPanel title="Device Health Events" description="From /api/watch/device-health">
        <WatchFeedList
          items={events}
          emptyTitle="No health events"
          emptyDescription="Ingest device-health events via POST /api/edge/event."
        />
        <WatchPagination
          pagination={watch.pagination}
          onPageChange={watch.setPage}
          onLimitChange={watch.setLimit}
        />
      </DashboardPanel>
    </div>
  );
}
