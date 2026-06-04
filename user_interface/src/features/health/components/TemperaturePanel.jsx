import { Thermometer } from 'lucide-react';

export default function TemperaturePanel({ edge }) {
  if (!edge) return null;
  const temp = edge.temperature ?? 0;
  const status = temp >= 90 ? 'critical' : temp >= 75 ? 'warning' : 'normal';
  const colors = { critical: 'text-red-500', warning: 'text-amber-500', normal: 'text-emerald-500' };

  return (
    <div className="p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <div className="flex items-center gap-2 mb-3">
        <Thermometer className="w-5 h-5 text-[#FF8A00]" />
        <p className="text-sm font-bold">Temperature</p>
      </div>
      <p className={`text-4xl font-black font-mono ${colors[status]}`}>{temp}°C</p>
      <p className="text-xs text-[var(--shell-text-muted)] mt-2 capitalize">Status: {status}</p>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <TempZone label="CPU" value={Math.round(temp * 0.95)} />
        <TempZone label="GPU" value={Math.round(temp * 1.05)} />
        <TempZone label="Board" value={Math.round(temp * 0.85)} />
      </div>
    </div>
  );
}

function TempZone({ label, value }) {
  return (
    <div className="p-2 rounded-lg bg-[var(--shell-surface-muted)]">
      <p className="text-[10px] uppercase text-[var(--shell-text-muted)]">{label}</p>
      <p className="font-mono font-bold">{value}°</p>
    </div>
  );
}
