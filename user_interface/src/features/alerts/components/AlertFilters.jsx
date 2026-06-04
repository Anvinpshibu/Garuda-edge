import useAlertStore from '@/store/useAlertStore';

export default function AlertFilters({ meta = {} }) {
  const filters = useAlertStore((s) => s.filters);
  const setFilters = useAlertStore((s) => s.setFilters);

  return (
    <div className="flex flex-col lg:flex-row gap-2">
      <input
        type="text"
        value={filters.search || ''}
        onChange={(e) => setFilters({ search: e.target.value })}
        placeholder="Search alerts…"
        className="flex-1 h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm"
      />
      <select value={filters.severity || ''} onChange={(e) => setFilters({ severity: e.target.value || null })} className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm">
        <option value="">All severity</option>
        {(meta.severities || []).map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select value={filters.status || ''} onChange={(e) => setFilters({ status: e.target.value || null })} className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm">
        <option value="">All status</option>
        {(meta.alert_states || []).map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );
}
