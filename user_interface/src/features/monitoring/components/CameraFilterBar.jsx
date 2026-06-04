import { Search, Filter, LayoutGrid } from 'lucide-react';
import useMonitoringStore from '@/store/useMonitoringStore';

export default function CameraFilterBar({
  groups = [],
  streamStats = {},
  onRefresh,
  refreshing,
}) {
  const filters = useMonitoringStore((s) => s.filters);
  const setFilters = useMonitoringStore((s) => s.setFilters);

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <LayoutGrid className="w-4 h-4 text-[#FF8A00]" />
          Camera Wall
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono">
          <StatPill label="Live" value={streamStats.live || 0} color="text-emerald-400" />
          <StatPill label="Reconnect" value={streamStats.reconnecting || 0} color="text-orange-400" />
          <StatPill label="Offline" value={streamStats.offline || 0} color="text-slate-400" />
          <StatPill label="Total" value={streamStats.total || 0} color="text-slate-300" />
        </div>
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <label className="relative flex-1 min-w-[180px] max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
          <input
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            placeholder="Search cameras…"
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg bg-slate-900 border border-slate-700 text-slate-200 placeholder:text-slate-500"
          />
        </label>

        <label className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <Filter className="w-3.5 h-3.5" />
          <select
            value={filters.groupId}
            onChange={(e) => setFilters({ groupId: e.target.value })}
            className="px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs"
          >
            <option value="">All zones</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </label>

        <select
          value={filters.status}
          onChange={(e) => setFilters({ status: e.target.value })}
          className="px-2 py-2 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-xs"
        >
          <option value="">All status</option>
          <option value="online">Online</option>
          <option value="reconnecting">Reconnecting</option>
          <option value="offline">Offline</option>
          <option value="error">Error</option>
        </select>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-700 bg-slate-900 text-slate-300 hover:text-white cursor-pointer disabled:opacity-60"
        >
          {refreshing ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>
    </div>
  );
}

function StatPill({ label, value, color }) {
  return (
    <span>
      <span className="text-slate-500">{label}:</span>{' '}
      <span className={`font-bold ${color}`}>{value}</span>
    </span>
  );
}
