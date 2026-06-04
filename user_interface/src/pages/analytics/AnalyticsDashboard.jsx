import { useMemo } from 'react';
import { RefreshCw, Users, Activity } from 'lucide-react';
import {
  PageHeader,
  PageLoadingState,
  DashboardPanel,
} from '@/components/layout';
import { useHeadcount } from '@/hooks/useHeadcount';
import { useCrowd } from '@/hooks/useCrowd';
import { useAlerts } from '@/hooks/useAlerts';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import {
  mapWatchLogItem,
  mapHeadcountSummary,
  mapCrowdSummary,
  mapAnalyticsKpis,
} from '@/services/watch/watchMappers';
import AnalyticsKpiCards from '@/features/analytics/components/AnalyticsKpiCards';
import WatchFeedList from '@/features/watch/components/WatchFeedList';
import WatchPagination from '@/features/watch/components/WatchPagination';
import WatchSummaryCards from '@/features/watch/components/WatchSummaryCards';
import WatchFiltersBar from '@/features/watch/components/WatchFiltersBar';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';

export default function AnalyticsDashboard() {
  const headcount = useHeadcount({ initialParams: { limit: 10 } });
  const crowd = useCrowd({ initialParams: { limit: 10 } });
  const alerts = useAlerts({ initialParams: { limit: 1, page: 1 } });

  const headcountRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.headcount,
    refreshKey: 'analytics-headcount',
    onRefresh: ({ silent }) => headcount.refetch({ silent }),
  });

  const crowdRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.crowd,
    refreshKey: 'analytics-crowd',
    onRefresh: ({ silent }) => crowd.refetch({ silent }),
  });

  const lastSync = Math.max(headcountRefresh.lastRefreshedAt || 0, crowdRefresh.lastRefreshedAt || 0) || null;
  const isSyncing = headcountRefresh.isRefreshing || crowdRefresh.isRefreshing;
  const isPaused = headcountRefresh.isPaused && crowdRefresh.isPaused;

  const loading = headcount.loading && crowd.loading;
  const error = headcount.error || crowd.error;

  const headcountSummary = useMemo(
    () => mapHeadcountSummary(headcount.summary),
    [headcount.summary]
  );
  const crowdSummary = useMemo(() => mapCrowdSummary(crowd.summary), [crowd.summary]);

  const kpis = useMemo(
    () => mapAnalyticsKpis(headcount.summary, crowd.summary, alerts.pagination),
    [headcount.summary, crowd.summary, alerts.pagination]
  );

  const headcountItems = useMemo(
    () => headcount.items.map((item) => mapWatchLogItem(item)),
    [headcount.items]
  );
  const crowdItems = useMemo(
    () => crowd.items.map((item) => mapWatchLogItem(item)),
    [crowd.items]
  );

  const refreshAll = () => {
    headcountRefresh.refreshNow({ silent: false });
    crowdRefresh.refreshNow({ silent: false });
    alerts.refetch({ silent: false });
  };

  if (loading && !headcount.items.length && !crowd.items.length) {
    return <PageLoadingState message="Loading analytics from watch APIs…" />;
  }

  const hasAnalyticsData = headcount.items.length > 0 || crowd.items.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operational Analytics"
        description="Headcount and crowd analytics — auto-refresh every 15s."
        actions={
          <>
            <AutoRefreshIndicator
              lastRefreshedAt={lastSync}
              isPaused={isPaused}
              isRefreshing={isSyncing}
              intervalMs={REFRESH_INTERVALS.headcount}
            />
            <button
              type="button"
              onClick={refreshAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </>
        }
      />

      {error && !hasAnalyticsData && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Analytics APIs unavailable — showing empty state. {error}
        </div>
      )}

      <AnalyticsKpiCards kpis={hasAnalyticsData ? kpis : null} />

      {!hasAnalyticsData && !loading && (
        <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] p-8 text-center">
          <p className="text-sm font-semibold text-[var(--shell-text)]">No analytics data available</p>
          <p className="text-xs text-[var(--shell-text-muted)] mt-2">
            Headcount and crowd events will appear when ingested via the edge pipeline.
          </p>
        </div>
      )}

      <WatchSummaryCards
        cards={[
          {
            icon: Users,
            label: 'Latest Headcount',
            value: headcountSummary?.count ?? '—',
            unit: headcountSummary?.zone ? `· ${headcountSummary.zone}` : '',
            tone: 'orange',
          },
          {
            icon: Activity,
            label: 'Crowd Density',
            value: crowdSummary?.density ?? '—',
            unit: crowdSummary?.occupancy != null ? `· ${crowdSummary.occupancy} occ.` : '',
            tone: 'purple',
          },
        ]}
      />

      <WatchFiltersBar
        params={headcount.params}
        loading={headcount.loading}
        onChange={headcount.updateFilters}
        onRefresh={refreshAll}
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <DashboardPanel title="Headcount Events" description="From /api/watch/headcount">
          <WatchFeedList
            items={headcountItems.map((item) => ({
              id: item.id,
              type: 'headcount',
              featureKey: item.featureKey,
              title: item.title,
              message: item.message,
              payload: item.payload,
              eventAt: item.recordedAt,
            }))}
            emptyTitle="No headcount events"
            emptyDescription="Ingest headcount events via POST /api/edge/event."
          />
          <WatchPagination
            pagination={headcount.pagination}
            onPageChange={headcount.setPage}
            onLimitChange={headcount.setLimit}
          />
        </DashboardPanel>

        <DashboardPanel title="Crowd Analytics" description="From /api/watch/crowd">
          <WatchFeedList
            items={crowdItems.map((item) => ({
              id: item.id,
              type: 'crowd',
              featureKey: item.featureKey,
              title: item.title,
              message: item.message,
              payload: item.payload,
              eventAt: item.recordedAt,
            }))}
            emptyTitle="No crowd analytics events"
            emptyDescription="Ingest crowd events via POST /api/edge/event."
          />
          <WatchPagination
            pagination={crowd.pagination}
            onPageChange={crowd.setPage}
            onLimitChange={crowd.setLimit}
          />
        </DashboardPanel>
      </div>
    </div>
  );
}
