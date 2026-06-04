import useMonitoringStore from '@/store/useMonitoringStore';

export default function MonitoringFilters() {
  const filters = useMonitoringStore((s) => s.filters);
  const setFilters = useMonitoringStore((s) => s.setFilters);
  const groups = useMonitoringStore((s) => s.groups);

  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        value={filters.search || ''}
        onChange={(e) => setFilters({ search: e.target.value })}
        placeholder="Filter cameras…"
        className="h-8 px-2 text-xs rounded-lg bg-slate-800 border border-slate-700 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-[#FF8A00]/50 w-32 lg:w-40"
      />
      <select
        value={filters.groupId || ''}
        onChange={(e) => setFilters({ groupId: e.target.value || null })}
        className="h-8 px-2 text-xs rounded-lg bg-slate-800 border border-slate-700 text-slate-300 focus:outline-none"
      >
        <option value="">All groups</option>
        {groups.map((g) => (
          <option key={g.group_id} value={g.group_id}>{g.name}</option>
        ))}
      </select>
    </div>
  );
}
