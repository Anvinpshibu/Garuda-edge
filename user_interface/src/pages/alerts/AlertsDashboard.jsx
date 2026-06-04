import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  PageHeader,
  PageLoadingState,
  PageErrorState,
  DashboardPanel,
} from '@/components/layout';
import { useAlerts } from '@/hooks/useAlerts';
import { useIncidents } from '@/hooks/useIncidents';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { mapWatchAlertItem, mapWatchIncidentItem } from '@/services/watch/watchMappers';
import AlertFeedItem from '@/features/alerts/components/AlertFeedItem';
import IncidentFeedItem from '@/features/alerts/components/IncidentFeedItem';
import AlertDetailsDrawer from '@/features/alerts/components/AlertDetailsDrawer';
import WatchPagination from '@/features/watch/components/WatchPagination';
import WatchFiltersBar from '@/features/watch/components/WatchFiltersBar';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';

export default function AlertsDashboard() {
  const alertsWatch = useAlerts({ initialParams: { limit: 20 } });
  const incidentsWatch = useIncidents({ initialParams: { limit: 20 } });

  const alertsRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.alerts,
    refreshKey: 'alerts-dashboard',
    onRefresh: ({ silent }) => alertsWatch.refetch({ silent }),
  });

  const incidentsRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.incidents,
    refreshKey: 'incidents-dashboard',
    onRefresh: ({ silent }) => incidentsWatch.refetch({ silent }),
  });

  const lastSync = Math.max(alertsRefresh.lastRefreshedAt || 0, incidentsRefresh.lastRefreshedAt || 0) || null;
  const isSyncing = alertsRefresh.isRefreshing || incidentsRefresh.isRefreshing;
  const isPaused = alertsRefresh.isPaused && incidentsRefresh.isPaused;

  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const alerts = useMemo(() => {
    const items = Array.isArray(alertsWatch.items) ? alertsWatch.items : [];
    return items.map((item) => mapWatchAlertItem(item));
  }, [alertsWatch.items]);

  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedAlertId) || null,
    [alerts, selectedAlertId]
  );

  const incidents = useMemo(() => {
    const items = Array.isArray(incidentsWatch.items) ? incidentsWatch.items : [];
    return items.map((item) => mapWatchIncidentItem(item));
  }, [incidentsWatch.items]);

  const loading = alertsWatch.loading && incidentsWatch.loading;
  const error = alertsWatch.error || incidentsWatch.error;

  const refreshAll = () => {
    alertsRefresh.refreshNow({ silent: false });
    incidentsRefresh.refreshNow({ silent: false });
  };

  if (loading && !alerts.length && !incidents.length) {
    return <PageLoadingState message="Loading alerts from watch APIs…" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts & Incidents"
        description="Alert media and incidents — auto-refresh alerts every 5s, incidents every 30s."
        actions={
          <>
            <AutoRefreshIndicator
              lastRefreshedAt={lastSync}
              isPaused={isPaused}
              isRefreshing={isSyncing}
              intervalMs={REFRESH_INTERVALS.alerts}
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

      {error && !alerts.length && !incidents.length && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Alerts module initialized — APIs unavailable: {error}
        </div>
      )}

      <WatchFiltersBar
        params={alertsWatch.params}
        loading={alertsWatch.loading}
        onChange={(filters) => {
          alertsWatch.updateFilters(filters);
          incidentsWatch.updateFilters(filters);
        }}
        onRefresh={refreshAll}
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        <div className="xl:col-span-3 space-y-4">
          <DashboardPanel
            title="Alerts"
            description={`${alertsWatch.pagination?.total ?? alerts.length} alert media records`}
          >
            <div className="space-y-2 max-h-[520px] overflow-y-auto custom-scrollbar">
              {alerts.map((alert) => (
                <AlertFeedItem
                  key={alert.id}
                  alert={alert}
                  active={selectedAlertId === alert.id}
                  onClick={(item) => {
                    setSelectedAlertId(item.id);
                    setSelectedIncidentId(null);
                    setDrawerOpen(true);
                  }}
                />
              ))}
              {alerts.length === 0 && (
                <p className="text-center py-12 text-[var(--shell-text-muted)] text-sm">
                  No alerts yet — ingest via POST /api/edge/alert
                </p>
              )}
            </div>
            <WatchPagination
              pagination={alertsWatch.pagination}
              onPageChange={alertsWatch.setPage}
              onLimitChange={alertsWatch.setLimit}
            />
          </DashboardPanel>
        </div>

        <DashboardPanel
          title="Incidents"
          description={`${incidentsWatch.pagination?.total ?? incidents.length} incident logs`}
        >
          <div className="space-y-2 max-h-[560px] overflow-y-auto custom-scrollbar">
            {incidents.map((incident) => (
              <IncidentFeedItem
                key={incident.id}
                incident={incident}
                active={selectedIncidentId === incident.id}
                onClick={(item) => {
                  setSelectedIncidentId(item.id);
                  setSelectedAlertId(null);
                }}
              />
            ))}
            {incidents.length === 0 && (
              <p className="text-center py-8 text-[var(--shell-text-muted)] text-xs">
                No incident feature logs yet
              </p>
            )}
          </div>
          <WatchPagination
            pagination={incidentsWatch.pagination}
            onPageChange={incidentsWatch.setPage}
            onLimitChange={incidentsWatch.setLimit}
          />
        </DashboardPanel>
      </div>

      <AlertDetailsDrawer
        alert={selectedAlert}
        open={drawerOpen && Boolean(selectedAlert)}
        onOpenChange={setDrawerOpen}
        onUpdated={refreshAll}
      />
    </div>
  );
}
