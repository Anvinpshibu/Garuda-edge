import { Clock, Activity } from 'lucide-react';
import { formatUptime } from '@/features/health/constants';

export default function RuntimeUptimeCard({ edge }) {
  if (!edge) return null;

  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-[var(--shell-text-muted)] mb-2">
        <Clock className="w-3.5 h-3.5" /> Runtime Uptime
      </div>
      <p className="text-2xl font-black font-mono text-[#FF8A00]">
        {edge.runtimeUptimeLabel || formatUptime(edge.runtimeUptime)}
      </p>
      <div className="mt-3 space-y-1 text-xs text-[var(--shell-text-muted)]">
        <p className="flex items-center gap-1"><Activity className="w-3 h-3" /> FPS: {edge.metadata?.inference_fps ?? '—'}</p>
        <p>Streams: {edge.metadata?.active_streams ?? '—'} · Queue: {edge.metadata?.queue_depth ?? '—'}</p>
      </div>
    </div>
  );
}
