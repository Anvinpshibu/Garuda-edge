import { Activity, Cpu, ShieldCheck, Radio } from 'lucide-react';
import useMonitoringStore from '@/store/useMonitoringStore';
import useWebSocketStatus from '@/hooks/useWebSocketStatus';

export default function MonitoringStatusBar() {
  const runtime = useMonitoringStore((s) => s.runtime);
  const streamStats = useMonitoringStore((s) => s.streamStats);
  const { config, isLive } = useWebSocketStatus();

  const items = [
    {
      id: 'ws',
      label: 'Realtime',
      value: config.label,
      icon: Radio,
      tone: isLive ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' : 'text-slate-400 bg-slate-500/10 border-slate-500/20',
    },
    {
      id: 'streams',
      label: 'Streams',
      value: `${streamStats.live || 0}/${streamStats.total || 0} live`,
      icon: Activity,
      tone: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    },
    {
      id: 'edge',
      label: 'Edge Node',
      value: runtime?.status === 'online' ? 'Active' : 'Unknown',
      icon: ShieldCheck,
      tone: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    },
    {
      id: 'pipeline',
      label: 'Pipeline',
      value: runtime?.pipeline || 'Nominal',
      icon: Cpu,
      tone: 'text-orange-400 bg-orange-500/10 border-orange-500/20',
    },
  ];

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-semibold ${item.tone}`}
          >
            <Icon className="w-3 h-3" />
            <span className="opacity-70">{item.label}:</span>
            <span>{item.value}</span>
          </div>
        );
      })}
    </div>
  );
}
