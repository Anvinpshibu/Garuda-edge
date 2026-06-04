import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Camera, 
  Activity, 
  Cpu, 
  Clock, 
  FileText, 
  ArrowUpRight, 
  TrendingUp, 
  Lock, 
  Server,
  Heart
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import useAuthStore from '../../store/useAuthStore';
import { ensureArray } from '@/utils/safeData';
import { useAlerts } from '@/hooks/useAlerts';
import { useWatchFeed } from '@/hooks/useWatchFeed';
import { useHeadcount } from '@/hooks/useHeadcount';
import { useDeviceHealth } from '@/hooks/useDeviceHealth';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { mapHeadcountSummary, mapDeviceHealthSummary } from '@/services/watch/watchMappers';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';

// Custom Tooltip for Chart
const CustomChartTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-200 p-3 rounded-xl shadow-lg min-w-[120px]">
        <p className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider mb-1">{label}</p>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 bg-[#FF8A00] rounded-full" />
          <p className="text-sm font-bold text-[#111827]">
            {payload[0].value} <span className="text-[10px] text-[#6B7280] font-normal">Events</span>
          </p>
        </div>
      </div>
    );
  }
  return null;
};

const SecurityDashboard = () => {
  const { user } = useAuthStore();
  const alertsWatch = useAlerts({ initialParams: { limit: 1, page: 1 } });
  const feedWatch = useWatchFeed({ initialParams: { limit: 10, page: 1 } });
  const headcountWatch = useHeadcount({ initialParams: { limit: 1, page: 1 } });
  const healthWatch = useDeviceHealth({ initialParams: { limit: 1, page: 1 } });

  const alertsRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.alerts,
    refreshKey: 'security-alerts',
    onRefresh: ({ silent }) => alertsWatch.refetch({ silent }),
  });

  const feedRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.monitoring,
    refreshKey: 'security-feed',
    onRefresh: ({ silent }) => feedWatch.refetch({ silent }),
  });

  const headcountRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.headcount,
    refreshKey: 'security-headcount',
    onRefresh: ({ silent }) => headcountWatch.refetch({ silent }),
  });

  const healthRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.deviceHealth,
    refreshKey: 'security-health',
    onRefresh: ({ silent }) => healthWatch.refetch({ silent }),
  });

  const lastSync = useMemo(
    () =>
      Math.max(
        alertsRefresh.lastRefreshedAt || 0,
        feedRefresh.lastRefreshedAt || 0,
        headcountRefresh.lastRefreshedAt || 0,
        healthRefresh.lastRefreshedAt || 0
      ) || null,
    [alertsRefresh.lastRefreshedAt, feedRefresh.lastRefreshedAt, headcountRefresh.lastRefreshedAt, healthRefresh.lastRefreshedAt]
  );

  const isSyncing =
    alertsRefresh.isRefreshing || feedRefresh.isRefreshing || headcountRefresh.isRefreshing || healthRefresh.isRefreshing;
  const isPaused =
    alertsRefresh.isPaused && feedRefresh.isPaused && headcountRefresh.isPaused && healthRefresh.isPaused;

  const alertItems = ensureArray(alertsWatch.items);
  const feedItems = ensureArray(feedWatch.items);

  const activeAlerts = alertsWatch.pagination?.total ?? 0;
  const criticalAlerts = alertItems.filter(
    (item) => item?.feature_log?.log_level === 'error' || item?.log_level === 'error'
  ).length;
  const totalEventsToday = feedWatch.pagination?.total ?? 0;
  const latestHeadcount = mapHeadcountSummary(headcountWatch.summary)?.count ?? 0;
  const health = mapDeviceHealthSummary(healthWatch.summary);
  const systemHealthPct = health?.healthState === 'healthy'
    ? Math.max(85, 100 - (health.errorCount || 0) * 5)
    : health?.healthState === 'degraded'
      ? 72
      : health?.errorCount
        ? Math.max(50, 100 - health.errorCount * 10)
        : '—';

  const securityScore = Math.max(50, 100 - (criticalAlerts * 15) - (activeAlerts * 5));

  const hourlyData =
    feedItems.length > 0
      ? feedItems.slice(0, 6).map((item, index) => ({
          hour: `${String(index * 4).padStart(2, '0')}:00`,
          events: item?.feature_log?.payload?.count ?? item?.payload?.count ?? index + 1,
        }))
      : [
          { hour: '00:00', events: 0 },
          { hour: '04:00', events: 0 },
          { hour: '08:00', events: 0 },
          { hour: '12:00', events: 0 },
        ];

  const recentEvents = feedItems.slice(0, 4).map((item, index) => {
    const log = item.feature_log || item;
    return {
      id: log.log_id || `feed_${index}`,
      timestamp: log.recorded_at || new Date().toISOString(),
      event: log.message || 'Edge event',
      ip: log.edge_node_id || 'edge',
      status: log.log_level === 'error' ? 'Blocked' : 'Success',
    };
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 text-[#111827] pb-12 font-sans"
    >
      {/* Welcome banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center border border-orange-100">
            <ShieldAlert className="w-6 h-6 text-[#FF8A00]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Security Operations Center
            </h1>
            <p className="text-[#6B7280] text-sm">
              Welcome back, {user?.username || user?.name || 'Security Operator'} &bull; Health: {health?.healthState || 'loading…'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <AutoRefreshIndicator
            lastRefreshedAt={lastSync}
            isPaused={isPaused}
            isRefreshing={isSyncing}
            intervalMs={REFRESH_INTERVALS.security}
          />
          <div className="text-xs font-mono bg-white border border-gray-200 px-3 py-1.5 rounded-lg text-[#6B7280] flex items-center gap-2 shadow-sm">
            <Clock className="w-3.5 h-3.5 text-[#FF8A00]" />
            <span>Last sync: {lastSync ? new Date(lastSync).toLocaleTimeString() : '—'}</span>
          </div>
        </div>
      </div>

      {/* Analytics stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Threat analytics */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">Critical Threats</span>
            <div className="flex items-baseline gap-2">
              <h3 className="text-2xl font-black text-gray-900">{criticalAlerts}</h3>
              {criticalAlerts > 0 && (
                <span className="text-[10px] text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded border border-red-200 animate-pulse">ACTIVE</span>
              )}
            </div>
          </div>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
            criticalAlerts > 0 ? 'bg-red-50 border-red-200 text-red-600' : 'bg-gray-50 border-gray-200 text-[#9CA3AF]'
          }`}>
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        {/* Latest headcount */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">Latest Headcount</span>
            <h3 className="text-2xl font-black text-gray-900">{latestHeadcount}</h3>
          </div>
          <div className="w-10 h-10 bg-orange-50 border border-orange-100 rounded-xl flex items-center justify-center text-[#FF8A00]">
            <Camera className="w-5 h-5" />
          </div>
        </div>

        {/* AI detections */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">AI Detections Today</span>
            <h3 className="text-2xl font-black text-gray-900">{totalEventsToday}</h3>
          </div>
          <div className="w-10 h-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        {/* System Health */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between shadow-sm">
          <div>
            <span className="text-xs font-bold text-[#6B7280] uppercase tracking-wider block mb-1.5">System Health</span>
            <h3 className="text-2xl font-black text-emerald-600">
              {typeof systemHealthPct === 'number' ? `${systemHealthPct}%` : systemHealthPct}
            </h3>
          </div>
          <div className="w-10 h-10 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
            <Heart className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Incident Chart */}
        <div className="lg:col-span-2 bg-white border border-gray-200 p-6 rounded-3xl flex flex-col justify-between h-[400px] shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#FF8A00]" />
                <span>Live Incident Volume</span>
              </h3>
              <p className="text-xs text-[#6B7280]">Event timeline hourly activity chart</p>
            </div>
            <Link 
              to="/dashboard/security/alerts"
              className="text-xs text-[#FF8A00] hover:text-[#FFA733] font-semibold flex items-center gap-1"
            >
              <span>Manage Alerts</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="w-full flex-1 min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="secGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF8A00" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#FF8A00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="hour" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 10 }}
                />
                <Tooltip content={<CustomChartTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="events" 
                  stroke="#FF8A00" 
                  strokeWidth={2.5}
                  fill="url(#secGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Security Score Widget */}
        <div className="bg-white border border-gray-200 p-6 rounded-3xl flex flex-col justify-between h-[400px] shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-1">
              <Lock className="w-4 h-4 text-[#FF8A00]" />
              <span>Security Score</span>
            </h3>
            <p className="text-xs text-[#6B7280] mb-6">Derived from live device health metrics</p>
          </div>

          <div className="flex items-center justify-center flex-1 relative">
            <div className="w-36 h-36 rounded-full border-4 border-gray-100 flex flex-col items-center justify-center relative shadow-sm bg-white">
              <div 
                className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#FF8A00] animate-spin-slow"
                style={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }}
              />
              <span className="text-4xl font-black text-gray-900 tracking-tight">{securityScore}</span>
              <span className="text-[10px] text-[#6B7280] font-bold uppercase tracking-wider mt-1">Index Rating</span>
            </div>

            <div className="absolute w-24 h-24 bg-[#FF8A00]/5 blur-2xl rounded-full" />
          </div>

          <div className="space-y-2 text-xs border-t border-gray-100 pt-4">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-[#6B7280]"><ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Health State</span>
              <span className="font-semibold text-emerald-600 uppercase">{health?.healthState || '—'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1.5 text-[#6B7280]"><Server className="w-3.5 h-3.5 text-emerald-600" /> Active Alerts</span>
              <span className="font-mono font-semibold text-gray-900">{activeAlerts}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Infrastructure Telemetry & Recent Detections */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* System Node Hardware health */}
        <div className="xl:col-span-1 bg-white border border-gray-200 p-6 rounded-3xl space-y-5 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
            <Cpu className="w-4 h-4 text-[#FF8A00]" />
            <span>Infrastructure Telemetry</span>
          </h3>

          <div className="space-y-4">
            {/* CPU */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#6B7280]">Host Processor</span>
                <span className="text-gray-900">{Math.round(health?.cpuUsage ?? 0)}%</span>
              </div>
              <div className="h-1.5 bg-[#F5F6FA] rounded-full overflow-hidden border border-gray-100">
                <div className="h-full bg-gradient-to-r from-[#FF8A00] to-[#FFA733] rounded-full" style={{ width: `${Math.min(health?.cpuUsage ?? 0, 100)}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#6B7280]">AI Accelerator (GPU)</span>
                <span className="text-gray-900">{Math.round(health?.gpuUsage ?? 0)}%</span>
              </div>
              <div className="h-1.5 bg-[#F5F6FA] rounded-full overflow-hidden border border-gray-100">
                <div className="h-full bg-gradient-to-r from-[#FF8A00] to-[#FFA733] rounded-full" style={{ width: `${Math.min(health?.gpuUsage ?? 0, 100)}%` }} />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-[#6B7280]">System Memory</span>
                <span className="text-gray-900">{Math.round(health?.ramUsage ?? 0)}%</span>
              </div>
              <div className="h-1.5 bg-[#F5F6FA] rounded-full overflow-hidden border border-gray-100">
                <div className="h-full bg-gradient-to-r from-[#FF8A00] to-[#FFA733] rounded-full" style={{ width: `${Math.min(health?.ramUsage ?? 0, 100)}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Detections list */}
        <div className="xl:col-span-2 bg-white border border-gray-200 p-6 rounded-3xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#FF8A00]" />
              <span>Real-Time Incident Stream</span>
            </h3>
            <Link 
              to="/dashboard/security/logs"
              className="text-xs text-[#FF8A00] hover:text-[#FFA733] font-semibold flex items-center gap-1"
            >
              <span>View Audit Logs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
            {recentEvents.length === 0 && (
              <p className="text-xs text-[#6B7280] text-center py-6">No recent edge events — data loads from /api/watch/feed</p>
            )}
            {recentEvents.map((log) => (
              <div 
                key={log.id}
                className="flex items-center justify-between p-2.5 bg-[#F5F6FA] border border-gray-150 rounded-xl hover:border-gray-200 transition-colors"
              >
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#9CA3AF] font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  <span className="text-gray-800 font-medium">{log.event}</span>
                  <span className="text-[#6B7280] text-[10px] bg-white px-1.5 py-0.5 rounded border border-gray-200 font-mono">IP: {log.ip}</span>
                </div>

                <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                  log.status === 'Success' 
                    ? 'border-emerald-200 text-emerald-600 bg-emerald-50'
                    : log.status === 'Blocked'
                    ? 'border-purple-200 text-purple-600 bg-purple-50'
                    : 'border-red-200 text-red-600 bg-red-50'
                }`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SecurityDashboard;
