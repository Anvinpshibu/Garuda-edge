import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, ResponsiveContainer, Tooltip, CartesianGrid, XAxis, YAxis,
} from 'recharts';
import {
  Server, Cpu, Activity, Rocket, ShieldCheck,
  RotateCcw, Users, Stethoscope,
  Clock, AlertTriangle, XCircle, Zap, RefreshCw, Camera,
} from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';
import { useCameras } from '@/hooks/cameras/useCameras';
import { useDeviceHealth } from '@/hooks/useDeviceHealth';
import { useWatchFeed } from '@/hooks/useWatchFeed';
import { useRuntimeOverview } from '@/hooks/useRuntimeOverview';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { mapDeviceHealthSummary, mapWatchLogItem } from '@/services/watch/watchMappers';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';

const c = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } };
const v = { hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } };

const BADGE = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50  text-amber-700  border-amber-200',
  info:    'bg-blue-50   text-blue-700   border-blue-200',
  error:   'bg-red-50    text-red-600    border-red-200',
};

const QUICK = [
  { icon: Rocket,      label: 'Deploy Model',    to: '/dashboard/edge-admin/deployments', style: 'bg-orange-50 text-[#FF8A00] border-orange-200 hover:bg-orange-100' },
  { icon: Users,       label: 'Manage Users',    to: '/dashboard/edge-admin/users',       style: 'bg-blue-50   text-blue-600   border-blue-200   hover:bg-blue-100' },
  { icon: RotateCcw,   label: 'Runtime Control', to: '/dashboard/edge-admin/runtime',     style: 'bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100' },
  { icon: Stethoscope, label: 'Run Diagnostics', to: '/dashboard/edge-admin/diagnostics', style: 'bg-red-50    text-red-500    border-red-200    hover:bg-red-100' },
];

const Bar = ({ val }) => (
  <div className="flex items-center gap-2">
    <div className="w-14 bg-gray-100 rounded-full h-1.5">
      <div
        className={`h-1.5 rounded-full transition-all duration-700 ${val > 85 ? 'bg-red-500' : val > 65 ? 'bg-amber-500' : 'bg-emerald-500'}`}
        style={{ width: `${Math.min(val || 0, 100)}%` }}
      />
    </div>
    <span className="text-xs font-mono text-gray-600 w-8">{Math.round(val || 0)}%</span>
  </div>
);

const statusDot = { online: 'bg-emerald-500 animate-pulse', warning: 'bg-amber-500 animate-pulse', offline: 'bg-red-400', error: 'bg-red-400', reconnecting: 'bg-amber-500 animate-pulse', inactive: 'bg-gray-400' };
const statusLabel = { online: 'Online', warning: 'Warning', offline: 'Offline', error: 'Error', reconnecting: 'Reconnecting', inactive: 'Inactive' };
const statusBadge = {
  online: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  offline: 'bg-red-50 text-red-600 border-red-200',
  error: 'bg-red-50 text-red-600 border-red-200',
  reconnecting: 'bg-amber-50 text-amber-700 border-amber-200',
  inactive: 'bg-gray-50 text-gray-600 border-gray-200',
};

function formatRelativeTime(iso) {
  if (!iso) return '—';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const camerasWatch = useCameras();
  const healthWatch = useDeviceHealth({ initialParams: { limit: 12, page: 1 } });
  const feedWatch = useWatchFeed({ initialParams: { limit: 8, page: 1 } });
  const runtimeWatch = useRuntimeOverview();

  const refreshAll = async ({ silent }) => {
    await Promise.all([
      camerasWatch.refetch(),
      healthWatch.refetch({ silent }),
      feedWatch.refetch({ silent }),
      runtimeWatch.refetch({ silent }),
    ]);
  };

  const dashboardRefresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.monitoring,
    refreshKey: 'admin-dashboard',
    onRefresh: refreshAll,
  });

  const health = useMemo(() => mapDeviceHealthSummary(healthWatch.summary), [healthWatch.summary]);
  const cameras = camerasWatch.cameras || [];
  const onlineCameras = cameras.filter((c) => c.status === 'online').length;

  const chartData = useMemo(() => {
    return healthWatch.items.slice(0, 12).reverse().map((item, index) => {
      const payload = item.feature_log?.payload || item.payload || {};
      return {
        t: index,
        cpu: Math.round(payload.cpu_usage ?? health?.cpuUsage ?? 0),
        gpu: Math.round(payload.gpu_usage ?? health?.gpuUsage ?? 0),
        ram: Math.round(payload.ram_usage ?? payload.memory_usage ?? health?.ramUsage ?? 0),
        net: Math.round(payload.network_usage ?? 0),
      };
    });
  }, [healthWatch.items, health]);

  const activity = useMemo(() => {
    return feedWatch.items.slice(0, 5).map((item, index) => {
      const mapped = mapWatchLogItem(item);
      const level = mapped.logLevel || 'info';
      const badge = level === 'error' ? 'error' : level === 'warn' ? 'warning' : 'info';
      const icon = level === 'error' ? XCircle : level === 'warn' ? AlertTriangle : Activity;
      return {
        id: mapped.id || index,
        icon,
        color: badge === 'error' ? 'text-red-600 bg-red-50' : badge === 'warning' ? 'text-amber-600 bg-amber-50' : 'text-blue-600 bg-blue-50',
        badge,
        msg: mapped.title || mapped.message || 'Edge event',
        time: formatRelativeTime(mapped.recordedAt),
      };
    });
  }, [feedWatch.items]);

  const gpuUtil = runtimeWatch.metrics?.gpu_usage ?? health?.gpuUsage ?? 0;
  const livePipelines = runtimeWatch.runtime?.live_pipelines ?? 0;
  const totalPipelines = runtimeWatch.runtime?.active_pipelines ?? runtimeWatch.pipelines?.length ?? 0;
  const inferenceFps = Math.round(runtimeWatch.metrics?.inference_fps ?? 0);
  const healthScore = health?.healthState === 'healthy' ? 94 : health?.healthState === 'degraded' ? 72 : health?.errorCount ? 60 : 85;

  const KPIS = [
    { icon: Camera, label: 'Cameras Online', value: onlineCameras, unit: `/ ${cameras.length || 0}`, color: 'text-[#FF8A00]', bg: 'bg-orange-50', to: '/dashboard/edge-admin/cameras' },
    { icon: Cpu, label: 'GPU Utilization', value: Math.round(gpuUtil), unit: '%', color: 'text-purple-600', bg: 'bg-purple-50', to: '/dashboard/edge-admin/runtime' },
    { icon: Activity, label: 'Inference FPS', value: inferenceFps, unit: 'fps', color: 'text-blue-600', bg: 'bg-blue-50', to: '/dashboard/edge-admin/runtime' },
    { icon: Rocket, label: 'Live Pipelines', value: livePipelines, unit: `/ ${totalPipelines}`, color: 'text-emerald-600', bg: 'bg-emerald-50', to: '/dashboard/edge-admin/runtime' },
    { icon: ShieldCheck, label: 'System Health', value: healthScore, unit: '/ 100', color: 'text-emerald-600', bg: 'bg-emerald-50', to: '/dashboard/edge-admin/edge-health' },
  ];

  const edgeNodeRow = {
    id: user?.edge_node_id || 'edge',
    name: user?.edge_node_name || 'Edge Node',
    loc: user?.branch_name || user?.branch_id || '—',
    status: health?.healthState === 'healthy' ? 'online' : health?.errorCount ? 'warning' : 'online',
    cpu: health?.cpuUsage ?? 0,
    gpu: health?.gpuUsage ?? 0,
    temp: health?.temperature ?? 0,
    uptime: health?.runtimeUptime ? `${Math.floor(health.runtimeUptime / 3600)}h` : '—',
  };

  const isLoading = camerasWatch.loading && healthWatch.loading && !cameras.length;

  return (
    <motion.div initial="hidden" animate="visible" variants={c} className="space-y-6 pb-12 font-sans text-[#111827]">
      <motion.div variants={v} className="flex items-center justify-between border-b border-gray-200 pb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shadow-sm">
            <Zap className="w-5 h-5 text-[#FF8A00]" />
          </div>
          <div>
            <h1 className="text-xl font-black text-gray-900 tracking-tight">Admin Overview</h1>
            <p className="text-sm text-gray-400">
              Live edge infrastructure · <span className="font-semibold text-gray-600">{user?.username}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <AutoRefreshIndicator
            lastRefreshedAt={dashboardRefresh.lastRefreshedAt}
            isPaused={dashboardRefresh.isPaused}
            isRefreshing={dashboardRefresh.isRefreshing}
            intervalMs={REFRESH_INTERVALS.monitoring}
          />
          <button
            type="button"
            onClick={() => dashboardRefresh.refreshNow({ silent: false })}
            className="flex items-center gap-2 text-[10px] font-mono font-bold bg-white border border-gray-200 px-3 py-2 rounded-xl text-gray-400 shadow-sm hover:border-gray-300 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#FF8A00] ${dashboardRefresh.isRefreshing ? 'animate-spin' : ''}`} />
            REFRESH
          </button>
        </div>
      </motion.div>

      {isLoading && (
        <div className="text-sm text-gray-400 py-8 text-center">Loading live dashboard data…</div>
      )}

      <motion.div variants={c} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {KPIS.map((k) => (
          <motion.div
            key={k.label}
            variants={v}
            onClick={() => navigate(k.to)}
            className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#FF8A00]/30 transition-all cursor-pointer flex flex-col gap-2"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${k.bg}`}>
              <k.icon className={`w-4 h-4 ${k.color}`} />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{k.label}</p>
              <p className="text-2xl font-black text-gray-900 mt-0.5">
                {k.value}
                <span className="text-sm font-semibold text-gray-400 ml-1">{k.unit}</span>
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={v} className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900">System Telemetry</h2>
            <div className="flex items-center gap-3 text-[10px] font-bold text-gray-400">
              {[['CPU', '#2563EB'], ['GPU', '#FF8A00'], ['RAM', '#7C3AED'], ['Net', '#059669']].map(([label, color]) => (
                <span key={label} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                  {label}
                </span>
              ))}
            </div>
          </div>
          {chartData.length === 0 ? (
            <p className="text-xs text-gray-400 py-16 text-center">No telemetry samples yet — data from /api/watch/device-health</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData} margin={{ top: 6, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />
                <XAxis dataKey="t" tick={{ fontSize: 9, fill: '#9CA3AF' }} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#9CA3AF' }} tickLine={false} domain={[0, 100]} />
                <Tooltip contentStyle={{ fontSize: 11, border: '1px solid #E5E7EB', borderRadius: 8, boxShadow: 'none' }} formatter={(val, name) => [`${val}%`, String(name).toUpperCase()]} />
                <Line type="monotone" dataKey="cpu" stroke="#2563EB" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="gpu" stroke="#FF8A00" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ram" stroke="#7C3AED" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="net" stroke="#059669" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        <motion.div variants={v} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {QUICK.map((q) => (
              <button
                key={q.label}
                type="button"
                onClick={() => q.to && navigate(q.to)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${q.style}`}
              >
                <q.icon className="w-4 h-4 shrink-0" />
                {q.label}
              </button>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={v} className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <h2 className="text-sm font-bold text-gray-900">Edge Node & Camera Health</h2>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50/60">
                <th className="px-6 py-3 text-left">Node / Camera</th>
                <th className="px-4 py-3 text-left">Status</th>
                <th className="px-4 py-3 text-left">CPU</th>
                <th className="px-4 py-3 text-left">GPU</th>
                <th className="px-4 py-3 text-left">Temp</th>
                <th className="px-4 py-3 text-left">Uptime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr className="hover:bg-gray-50/50 transition-colors bg-orange-50/30">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[edgeNodeRow.status]}`} />
                    <div>
                      <p className="font-semibold text-gray-900 text-xs leading-none">{edgeNodeRow.name}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{edgeNodeRow.loc}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${statusBadge[edgeNodeRow.status]}`}>
                    {statusLabel[edgeNodeRow.status]}
                  </span>
                </td>
                <td className="px-4 py-3.5"><Bar val={edgeNodeRow.cpu} /></td>
                <td className="px-4 py-3.5"><Bar val={edgeNodeRow.gpu} /></td>
                <td className="px-4 py-3.5">
                  <span className={`text-xs font-mono font-semibold ${edgeNodeRow.temp > 80 ? 'text-red-500' : edgeNodeRow.temp > 65 ? 'text-amber-600' : 'text-gray-600'}`}>
                    {edgeNodeRow.temp ? `${Math.round(edgeNodeRow.temp)}°C` : '—'}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-xs font-mono text-gray-500">{edgeNodeRow.uptime}</td>
              </tr>
              {cameras.slice(0, 6).map((cam) => (
                <tr key={cam.id} className="hover:bg-gray-50/50 transition-colors cursor-pointer" onClick={() => navigate(`/dashboard/edge-admin/cameras/${cam.id}`)}>
                  <td className="px-6 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[cam.status] || statusDot.offline}`} />
                      <p className="font-semibold text-gray-900 text-xs leading-none">{cam.name || cam.id}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${statusBadge[cam.status] || statusBadge.offline}`}>
                      {statusLabel[cam.status] || cam.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">—</td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">—</td>
                  <td className="px-4 py-3.5 text-xs text-gray-400">—</td>
                  <td className="px-4 py-3.5 text-xs font-mono text-gray-500">{cam.fps ? `${cam.fps} fps` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        <motion.div variants={v} className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-gray-900">Recent Activity</h2>
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </span>
          </div>
          {activity.length === 0 ? (
            <p className="text-xs text-gray-400 py-8 text-center">No recent events — data from /api/watch/feed</p>
          ) : (
            <div className="space-y-4">
              {activity.map((a) => (
                <div key={a.id} className="flex gap-3 items-start">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${a.color}`}>
                    <a.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-800 font-semibold leading-snug">{a.msg}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded border ${BADGE[a.badge]}`}>
                        {a.badge.toUpperCase()}
                      </span>
                      <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" />
                        {a.time}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default AdminDashboard;
