import { Search } from 'lucide-react';

export default function CameraFilters({ filters, onChange, groups = [], meta = {} }) {
  return (
    <div className="flex flex-col lg:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 text-[var(--shell-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={filters.search || ''}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search cameras by name, location, IP…"
          className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm focus:outline-none focus:border-[#FF8A00]/50"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <select
          value={filters.status || ''}
          onChange={(e) => onChange({ ...filters, status: e.target.value || undefined })}
          className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm"
        >
          <option value="">All statuses</option>
          {(meta.camera_statuses || []).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select
          value={filters.camera_type || ''}
          onChange={(e) => onChange({ ...filters, camera_type: e.target.value || undefined })}
          className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm"
        >
          <option value="">All types</option>
          {(meta.camera_types || []).map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          value={filters.group_id || ''}
          onChange={(e) => onChange({ ...filters, group_id: e.target.value || undefined })}
          className="h-10 px-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface)] text-sm"
        >
          <option value="">All groups</option>
          {groups.map((g) => (
            <option key={g.group_id} value={g.group_id}>{g.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
