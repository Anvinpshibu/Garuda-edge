import { RefreshCw } from 'lucide-react';

export default function WatchFiltersBar({ params, onChange, onRefresh, loading }) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-end gap-3 p-4 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)]">
      <FilterField label="Feature key">
        <input
          type="text"
          value={params.feature_key || ''}
          onChange={(e) => onChange({ feature_key: e.target.value || undefined })}
          placeholder="e.g. headcount"
          className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--shell-border)] bg-[var(--shell-bg)]"
        />
      </FilterField>
      <FilterField label="Start date">
        <input
          type="datetime-local"
          value={toInputValue(params.start_date)}
          onChange={(e) => onChange({ start_date: fromInputValue(e.target.value) })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--shell-border)] bg-[var(--shell-bg)]"
        />
      </FilterField>
      <FilterField label="End date">
        <input
          type="datetime-local"
          value={toInputValue(params.end_date)}
          onChange={(e) => onChange({ end_date: fromInputValue(e.target.value) })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--shell-border)] bg-[var(--shell-bg)]"
        />
      </FilterField>
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
        Refresh
      </button>
    </div>
  );
}

function FilterField({ label, children }) {
  return (
    <label className="flex-1 text-xs font-semibold text-[var(--shell-text-muted)]">
      {label}
      <div className="mt-1">{children}</div>
    </label>
  );
}

function toInputValue(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function fromInputValue(value) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}
