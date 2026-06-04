export default function DiagnosticsTimeline({ timeline = [] }) {
  if (!timeline.length) {
    return <p className="text-xs text-[var(--shell-text-muted)] text-center py-6">No timeline events</p>;
  }

  return (
    <div className="relative pl-3 border-l-2 border-[var(--shell-border)] space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
      {timeline.map((e) => (
        <div key={e.id} className="relative">
          <div className="absolute -left-[15px] top-1 w-2 h-2 rounded-full bg-[#FF8A00]" />
          <p className="text-xs font-semibold">{e.title}</p>
          <p className="text-[10px] text-[var(--shell-text-muted)] capitalize">{e.type}{e.state ? ` · ${e.state}` : ''}</p>
          <p className="text-[9px] font-mono text-[var(--shell-text-muted)]">{new Date(e.at).toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
