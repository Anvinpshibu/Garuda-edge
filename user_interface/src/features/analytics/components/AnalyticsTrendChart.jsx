import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AnalyticsTrendChart({ data = [], range = '24h' }) {
  if (!data.length) {
    return <p className="text-center py-16 text-sm text-[var(--shell-text-muted)]">No trend data available</p>;
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <XAxis dataKey="time" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Area type="monotone" dataKey="detections" name="Detections" stroke="#FF8A00" fill="#FF8A00" fillOpacity={0.15} />
          <Area type="monotone" dataKey="alerts" name="Alerts" stroke="#EF4444" fill="#EF4444" fillOpacity={0.1} />
        </AreaChart>
      </ResponsiveContainer>
      <p className="text-[10px] text-center text-[var(--shell-text-muted)] mt-2">
        {range === '7d' ? '7-day detection & alert trend' : '24-hour detection & alert trend'}
      </p>
    </div>
  );
}
