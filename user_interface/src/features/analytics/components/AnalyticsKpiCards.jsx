import { Eye, Activity, Users, Clock, AlertTriangle, Camera, TrendingUp, TrendingDown } from 'lucide-react';

export default function AnalyticsKpiCards({ kpis }) {
  if (!kpis) {
    return (
      <div className="p-6 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-center">
        <p className="text-sm text-[var(--shell-text-muted)]">No analytics data available</p>
      </div>
    );
  }

  const cards = [
    {
      icon: Eye,
      label: 'Active Detections',
      value: kpis.detections?.active ?? 0,
      sub: `${kpis.detections?.last_24h ?? 0} in 24h`,
      delta: kpis.detections?.delta_pct,
      tone: 'orange',
    },
    {
      icon: AlertTriangle,
      label: 'Active Alerts',
      value: kpis.alerts?.active ?? 0,
      sub: `${kpis.alerts?.last_24h ?? 0} in 24h`,
      tone: 'red',
    },
    {
      icon: Camera,
      label: 'Camera Uptime',
      value: `${kpis.cameras?.uptime_pct ?? 0}%`,
      sub: `${kpis.cameras?.online ?? 0}/${kpis.cameras?.total ?? 0} online`,
      tone: 'blue',
    },
    {
      icon: Users,
      label: 'Occupancy',
      value: `${kpis.occupancy?.current_pct ?? 0}%`,
      sub: 'Current zone load',
      tone: 'purple',
    },
    {
      icon: Activity,
      label: 'Crowd Density',
      value: kpis.crowd?.density_index ?? 0,
      sub: `${kpis.crowd?.zones_monitored ?? 0} zones`,
      tone: 'cyan',
    },
    {
      icon: Clock,
      label: 'Queue Wait',
      value: `${kpis.queue?.avg_wait_min ?? 0}m`,
      sub: `${kpis.queue?.active_queues ?? 0} active queues`,
      tone: 'amber',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
      {cards.map((c) => (
        <KpiCard key={c.label} {...c} />
      ))}
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, delta, tone }) {
  const colors = {
    orange: 'text-[#FF8A00]',
    red: 'text-red-500',
    blue: 'text-blue-500',
    purple: 'text-purple-500',
    cyan: 'text-cyan-500',
    amber: 'text-amber-500',
  };

  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-2">
        <Icon className="w-3.5 h-3.5" /> {label}
      </div>
      <p className={`text-2xl font-black font-mono ${colors[tone] || 'text-[var(--shell-text)]'}`}>{value}</p>
      <p className="text-[10px] text-[var(--shell-text-muted)] mt-1">{sub}</p>
      {delta !== undefined && delta !== 0 && (
        <p className={`text-[10px] font-semibold mt-1 flex items-center gap-0.5 ${delta >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
          {delta >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          {delta >= 0 ? '+' : ''}{delta}% vs avg
        </p>
      )}
    </div>
  );
}
