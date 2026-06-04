import { Map } from 'lucide-react';

export default function HeatmapPlaceholder({ reference }) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--shell-border)] bg-[var(--shell-surface-muted)] p-8 text-center">
      <Map className="w-10 h-10 mx-auto text-[var(--shell-text-muted)] mb-3 opacity-50" />
      <p className="text-sm font-semibold text-[var(--shell-text)]">Heatmap Visualization</p>
      <p className="text-xs text-[var(--shell-text-muted)] mt-1">Occupancy & crowd heatmap renderer placeholder</p>
      {reference && (
        <p className="text-[10px] font-mono text-[var(--shell-text-muted)] mt-2">{reference}</p>
      )}
    </div>
  );
}
