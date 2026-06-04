import { RUNTIME_STATE_CONFIG } from '@/features/runtime/constants';

export default function RuntimeStatusBadge({ state }) {
  const config = RUNTIME_STATE_CONFIG[state] || RUNTIME_STATE_CONFIG.stopped;
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${config.className}`}>
      {config.label}
    </span>
  );
}

export function RuntimeHealthIndicator({ score, status }) {
  const tone = score >= 80 ? 'text-emerald-500' : score >= 50 ? 'text-amber-500' : 'text-red-500';
  return (
    <div className="flex items-center gap-3">
      <div className={`text-2xl font-black font-mono ${tone}`}>{score ?? '—'}%</div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Runtime Health</p>
        <p className="text-sm font-semibold capitalize text-[var(--shell-text)]">{status || 'unknown'}</p>
      </div>
    </div>
  );
}
