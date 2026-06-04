import useDetectionStore from '@/store/useDetectionStore';

export default function DetectionFilters({ meta = {} }) {
  const filters = useDetectionStore((s) => s.filters);
  const setFilters = useDetectionStore((s) => s.setFilters);

  return (
    <div className="flex flex-col lg:flex-row gap-2">
      <input
        type="text"
        value={filters.search || ''}
        onChange={(e) => setFilters({ search: e.target.value })}
        placeholder="Search detections, cameras, tracking ID…"
        className="flex-1 h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm focus:outline-none focus:border-[#FF8A00]/50"
      />
      <select value={filters.detection_type || ''} onChange={(e) => setFilters({ detection_type: e.target.value || null })} className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm">
        <option value="">All types</option>
        {(meta.detection_types || []).map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      <select value={filters.severity || ''} onChange={(e) => setFilters({ severity: e.target.value || null })} className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm">
        <option value="">All severity</option>
        {(meta.severity_levels || []).map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select value={filters.status || ''} onChange={(e) => setFilters({ status: e.target.value || null })} className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm">
        <option value="">All states</option>
        {(meta.detection_states || []).map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </div>
  );
}
