import { BrainCircuit } from 'lucide-react';

export default function ActiveModelsOverview({ models = [] }) {
  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--shell-border)] flex items-center gap-2">
        <BrainCircuit className="w-4 h-4 text-[#FF8A00]" />
        <h3 className="text-sm font-bold text-[var(--shell-text)]">Active Models</h3>
      </div>
      <div className="divide-y divide-[var(--shell-border)]">
        {models.length === 0 ? (
          <p className="text-sm text-[var(--shell-text-muted)] p-4 text-center">No models loaded</p>
        ) : (
          models.map((m) => (
            <div key={m.model_id} className="px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-sm">{m.name}</p>
                <p className="text-xs text-[var(--shell-text-muted)]">{m.version} · {m.backend}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">{m.status}</span>
                <p className="text-[10px] font-mono text-[var(--shell-text-muted)] mt-1">{Number(m.inferences).toLocaleString()} inf</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
