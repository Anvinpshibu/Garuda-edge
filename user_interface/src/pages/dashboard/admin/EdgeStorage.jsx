import { useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { Database, RefreshCw } from 'lucide-react';
import { useDeviceHealth } from '@/hooks/useDeviceHealth';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { mapDeviceHealthSummary, mapWatchLogItem } from '@/services/watch/watchMappers';
import { PageLoadingState, PageErrorState } from '@/components/layout';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';
import useAuthStore from '@/store/useAuthStore';

export default function EdgeStorage() {
  const { user } = useAuthStore();
  const healthWatch = useDeviceHealth({ initialParams: { limit: 24, page: 1 } });

  const refresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.deviceHealth,
    refreshKey: 'edge-storage',
    onRefresh: ({ silent }) => healthWatch.refetch({ silent }),
  });

  const summary = useMemo(() => mapDeviceHealthSummary(healthWatch.summary), [healthWatch.summary]);

  const series = useMemo(() => {
    return healthWatch.items.slice(0, 24).reverse().map((item, index) => {
      const mapped = mapWatchLogItem(item);
      const payload = mapped.payload || {};
      return {
        t: index,
        used: Math.round(payload.disk_usage ?? payload.storage_usage ?? summary?.diskUsage ?? summary?.storageUsage ?? 0),
      };
    });
  }, [healthWatch.items, summary]);

  const nodes = useMemo(() => {
    const usedGb = summary?.storageUsage || summary?.diskUsage || 0;
    const totalGb = 512;
    return [
      {
        id: user?.edge_node_id || 'edge',
        name: user?.edge_node_name || 'Edge Node',
        total: totalGb,
        used: Math.round((usedGb / 100) * totalGb) || Math.round(usedGb),
      },
    ];
  }, [summary, user]);

  if (healthWatch.loading && !healthWatch.items.length) {
    return <PageLoadingState message="Loading storage metrics from device health API…" />;
  }

  if (healthWatch.error && !healthWatch.items.length) {
    return (
      <PageErrorState
        title="Storage metrics unavailable"
        description={healthWatch.error}
        onRetry={() => refresh.refreshNow({ silent: false })}
      />
    );
  }

  const warning = (used, total) => (used / total) * 100 > 80;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shadow-sm">
            <Database className="w-5 h-5 text-[#FF8A00]" />
          </div>
          <div>
            <h1 className="text-lg font-bold">Edge Storage</h1>
            <p className="text-sm text-gray-500">Storage utilization from /api/watch/device-health</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AutoRefreshIndicator
            lastRefreshedAt={refresh.lastRefreshedAt}
            isPaused={refresh.isPaused}
            isRefreshing={refresh.isRefreshing}
            intervalMs={REFRESH_INTERVALS.deviceHealth}
          />
          <button
            type="button"
            onClick={() => refresh.refreshNow({ silent: false })}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refresh.isRefreshing ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <p className="text-sm font-bold">Storage Utilization (%)</p>
        {series.length === 0 ? (
          <p className="text-center py-16 text-xs text-gray-400">No storage samples in feature_logs yet</p>
        ) : (
          <div style={{ width: '100%', height: 220 }} className="mt-2">
            <ResponsiveContainer>
              <AreaChart data={series} margin={{ top: 6, right: 8, left: -12, bottom: 6 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="t" hide />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Used']} />
                <Area type="monotone" dataKey="used" stroke="#2563EB" fill="#2563EB" fillOpacity={0.15} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {nodes.map((n) => (
          <div key={n.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between">
              <p className="font-semibold">{n.name}</p>
              <span className={`text-xs font-black px-2 py-0.5 rounded-full border ${
                warning(n.used, n.total) ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {Math.round((n.used / n.total) * 100)}%
              </span>
            </div>
            <div className="mt-3 text-sm text-gray-600">{n.used}GB used of {n.total}GB</div>
            <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
              <div className="h-2 rounded-full bg-[#FF8A00]" style={{ width: `${Math.min(100, (n.used / n.total) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
