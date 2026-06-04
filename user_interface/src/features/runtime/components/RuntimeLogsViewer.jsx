import { ScrollText } from 'lucide-react';

const LEVEL_STYLES = {
  debug: 'text-slate-400',
  info: 'text-blue-400',
  warn: 'text-amber-400',
  error: 'text-red-400',
};

export default function RuntimeLogsViewer({ logs = [] }) {
  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-slate-950 overflow-hidden">
      <div className="px-4 py-2 border-b border-slate-800 flex items-center gap-2">
        <ScrollText className="w-4 h-4 text-[#FF8A00]" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Runtime Logs</h3>
      </div>
      <div className="h-64 overflow-y-auto custom-scrollbar p-3 font-mono text-[11px] space-y-1">
        {logs.length === 0 ? (
          <p className="text-slate-600 text-center py-8">No log entries</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex gap-2">
              <span className="text-slate-600 shrink-0">{new Date(log.timestamp).toLocaleTimeString()}</span>
              <span className={`uppercase font-bold shrink-0 w-12 ${LEVEL_STYLES[log.level] || LEVEL_STYLES.info}`}>{log.level}</span>
              <span className="text-slate-300">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
