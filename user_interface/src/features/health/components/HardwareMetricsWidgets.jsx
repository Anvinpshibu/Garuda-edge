import { Cpu, Zap, MemoryStick, HardDrive, Database } from 'lucide-react';

const METRICS = [
  { key: 'cpuUsage', label: 'CPU', icon: Cpu, color: '#FF8A00' },
  { key: 'gpuUsage', label: 'GPU', icon: Zap, color: '#7C3AED' },
  { key: 'ramUsage', label: 'RAM', icon: MemoryStick, color: '#2563EB' },
  { key: 'diskUsage', label: 'Disk', icon: HardDrive, color: '#64748B' },
  { key: 'storageUsage', label: 'Storage', icon: Database, color: '#0891B2' },
];

import { DEMO_EDGE_METRICS } from '@/constants/demoTelemetry';

export default function HardwareMetricsWidgets({ edge }) {
  const metrics = edge || DEMO_EDGE_METRICS;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
      {METRICS.map(({ key, label, icon: Icon, color }) => {
        const value = metrics[key] ?? 0;
        return (
          <div key={key} className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[var(--shell-text-muted)] mb-2">
              <Icon className="w-3.5 h-3.5" /> {label}
            </div>
            <p className="text-2xl font-black font-mono" style={{ color }}>{value}%</p>
            <div className="mt-2 w-full bg-[var(--shell-surface-muted)] rounded-full h-1.5">
              <div className="h-1.5 rounded-full transition-all" style={{ width: `${value}%`, backgroundColor: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
