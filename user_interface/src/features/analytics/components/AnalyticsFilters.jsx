import useAnalyticsStore from '@/store/useAnalyticsStore';
import { ANALYTICS_TYPES, TYPE_LABELS } from '@/features/analytics/constants';

export default function AnalyticsFilters({ meta }) {
  const filters = useAnalyticsStore((s) => s.filters);
  const setFilters = useAnalyticsStore((s) => s.setFilters);
  const types = meta?.enabled_types || ANALYTICS_TYPES;

  return (
    <div className="flex flex-col lg:flex-row gap-2">
      <input
        type="text"
        value={filters.search || ''}
        onChange={(e) => setFilters({ search: e.target.value })}
        placeholder="Search analytics…"
        className="flex-1 h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm"
      />
      <select
        value={filters.analytics_type || ''}
        onChange={(e) => setFilters({ analytics_type: e.target.value || null })}
        className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm"
      >
        <option value="">All types</option>
        {types.map((t) => (
          <option key={t} value={t}>{TYPE_LABELS[t] || t}</option>
        ))}
      </select>
      <select
        value={filters.range || '24h'}
        onChange={(e) => setFilters({ range: e.target.value })}
        className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm"
      >
        <option value="24h">Last 24 hours</option>
        <option value="7d">Last 7 days</option>
      </select>
    </div>
  );
}
