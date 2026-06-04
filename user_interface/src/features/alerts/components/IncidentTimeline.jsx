export default function IncidentTimeline({ timeline = [] }) {
  if (!timeline.length) {
    return <p className="text-xs text-[var(--shell-text-muted)]">No timeline entries</p>;
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)]">Incident Timeline</p>
      <div className="relative pl-3 border-l-2 border-[var(--shell-border)] space-y-3 max-h-40 overflow-y-auto">
        {timeline.map((t, i) => (
          <div key={i} className="relative">
            <div className="absolute -left-[15px] top-1 w-2 h-2 rounded-full bg-[#FF8A00]" />
            <p className="text-xs font-semibold capitalize">{t.state}</p>
            <p className="text-[10px] text-[var(--shell-text-muted)]">{t.message}</p>
            <p className="text-[9px] font-mono text-[var(--shell-text-muted)]">{new Date(t.at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
