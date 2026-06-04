import { motion } from 'framer-motion';
import { LineChart, TrendingUp, Activity, Eye } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import useSecurityStore from '../../store/useSecurityStore';

const chartData = [
  { time: '00:00', detections: 12, alerts: 2 },
  { time: '04:00', detections: 8, alerts: 1 },
  { time: '08:00', detections: 45, alerts: 5 },
  { time: '12:00', detections: 62, alerts: 8 },
  { time: '16:00', detections: 38, alerts: 4 },
  { time: '20:00', detections: 28, alerts: 3 },
];

const SecurityAnalytics = () => {
  const { alerts, cameras } = useSecurityStore();
  const activeAlerts = alerts.filter((a) => a.status === 'active').length;
  const onlineCameras = cameras.filter((c) => c.status === 'online').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
          <LineChart className="w-6 h-6 text-[#FF8A00]" />
          Security Analytics
        </h1>
        <p className="text-sm text-[#6B7280] mt-1">
          Detection trends, alert patterns, and monitoring KPIs for this edge node.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#6B7280] text-xs font-bold uppercase tracking-wider mb-2">
            <Eye className="w-4 h-4" /> Active Detections
          </div>
          <p className="text-3xl font-black text-gray-900">847</p>
          <p className="text-xs text-emerald-600 font-semibold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +14% vs last 24h
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#6B7280] text-xs font-bold uppercase tracking-wider mb-2">
            <Activity className="w-4 h-4" /> Active Alerts
          </div>
          <p className="text-3xl font-black text-gray-900">{activeAlerts}</p>
          <p className="text-xs text-[#6B7280] mt-1">{alerts.length} total in queue</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#6B7280] text-xs font-bold uppercase tracking-wider mb-2">
            <LineChart className="w-4 h-4" /> Camera Uptime
          </div>
          <p className="text-3xl font-black text-gray-900">{onlineCameras}/{cameras.length}</p>
          <p className="text-xs text-[#6B7280] mt-1">Online streams</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
        <h2 className="text-sm font-bold text-gray-900 mb-4">24-Hour Detection & Alert Trend</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <XAxis dataKey="time" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="detections" stroke="#FF8A00" fill="#FF8A00" fillOpacity={0.15} />
              <Area type="monotone" dataKey="alerts" stroke="#EF4444" fill="#EF4444" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

export default SecurityAnalytics;
