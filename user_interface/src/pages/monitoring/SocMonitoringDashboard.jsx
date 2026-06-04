import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { PageHeader, PageLoadingState, PageErrorState, DashboardPanel } from '@/components/layout';
import { useWatchFeed } from '@/hooks/useWatchFeed';
import { useAlerts } from '@/hooks/useAlerts';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { mapWatchFeedItem, mapWatchAlertItem } from '@/services/watch/watchMappers';
import WatchFeedList from '@/features/watch/components/WatchFeedList';
import WatchPagination from '@/features/watch/components/WatchPagination';
import WatchFiltersBar from '@/features/watch/components/WatchFiltersBar';
import AlertFeedItem from '@/features/alerts/components/AlertFeedItem';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';

export default function SocMonitoringDashboard() {
  const feed = useWatchFeed({ initialParams: { limit: 20 } });
  const alerts = useAlerts({ initialParams: { limit: 5, page: 1 } });

  const feedRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.monitoring,
    refreshKey: 'watch-feed',
    onRefresh: ({ silent }) => feed.refetch({ silent }),
  });

  const alertsRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.alerts,
    refreshKey: 'watch-alerts-sidebar',
    onRefresh: ({ silent }) => alerts.refetch({ silent }),
  });

  const lastSync = Math.max(feedRefresh.lastRefreshedAt || 0, alertsRefresh.lastRefreshedAt || 0) || null;
  const isSyncing = feedRefresh.isRefreshing || alertsRefresh.isRefreshing;
  const isPaused = feedRefresh.isPaused && alertsRefresh.isPaused;

  const feedItems = useMemo(
    () => feed.items.map((item) => mapWatchFeedItem(item)),
    [feed.items]
  );

  const sidebarAlerts = useMemo(
    () => alerts.items.map((item) => mapWatchAlertItem(item)),
    [alerts.items]
  );

  const refreshAll = () => {
    feedRefresh.refreshNow({ silent: false });
    alertsRefresh.refreshNow({ silent: false });
  };

  if (feed.loading && !feedItems.length) {
    return <PageLoadingState message="Loading monitoring feed…" />;
  }

  if (feed.error && !feedItems.length) {
    return (
      <PageErrorState
        title="Monitoring feed unavailable"
        description={feed.error}
        onRetry={refreshAll}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="SOC Monitoring"
        description="Live monitoring feed — auto-refresh every 10s (pauses when tab hidden)."
        actions={
          <>
            <AutoRefreshIndicator
              lastRefreshedAt={lastSync}
              isPaused={isPaused}
              isRefreshing={isSyncing}
              intervalMs={REFRESH_INTERVALS.monitoring}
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

      <WatchFiltersBar
        params={feed.params}
        loading={feed.loading}
        onChange={feed.updateFilters}
        onRefresh={refreshAll}
      />

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-6">
        <DashboardPanel title="Monitoring Feed" description="From /api/watch/feed">
          <WatchFeedList
            items={feedItems}
            emptyTitle="Monitoring feed is empty"
            emptyDescription="Events appear here when edge services POST to /api/edge/event or /api/edge/alert."
          />
          <WatchPagination
            pagination={feed.pagination}
            onPageChange={feed.setPage}
            onLimitChange={feed.setLimit}
          />
        </DashboardPanel>

        <DashboardPanel title="Recent Alerts" description="From /api/watch/alerts">
          <div className="space-y-2 max-h-[560px] overflow-y-auto custom-scrollbar">
            {sidebarAlerts.map((alert) => (
              <AlertFeedItem key={alert.id} alert={alert} />
            ))}
            {sidebarAlerts.length === 0 && (
              <p className="text-center py-8 text-[var(--shell-text-muted)] text-xs">
                No recent alerts
              </p>
            )}
          </div>
        </DashboardPanel>
      </div>
    </div>
  );
}
