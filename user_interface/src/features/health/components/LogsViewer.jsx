import { useState } from 'react';

const LEVELS = ['', 'info', 'warn', 'error', 'debug'];

export default function LogsViewer({ logs = [], loading, onFilter }) {
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const [source, setSource] = useState('');

  const handleFilter = () => {
    onFilter?.({ search, level: level || undefined, source: source || undefined });
  };

  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[#0f172a] overflow-hidden">
      <div className="flex flex-wrap gap-2 p-3 border-b border-slate-700 bg-slate-900">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search logs…"
          className="flex-1 min-w-[120px] h-8 px-2 text-xs rounded bg-slate-800 border border-slate-600 text-slate-200"
        />
        <select value={level} onChange={(e) => setLevel(e.target.value)} className="h-8 px-2 text-xs rounded bg-slate-800 border border-slate-600 text-slate-200">
          {LEVELS.map((l) => <option key={l} value={l}>{l || 'All levels'}</option>)}
        </select>
        <button type="button" onClick={handleFilter} className="px-3 py-1 text-xs font-semibold rounded bg-[#FF8A00] text-white cursor-pointer">Filter</button>
      </div>
      <div className="max-h-96 overflow-y-auto custom-scrollbar p-3 font-mono text-xs">
        {loading ? (
          <p className="text-slate-500">Loading logs…</p>
        ) : logs.length === 0 ? (
          <p className="text-slate-500">No logs match filters</p>
        ) : (
          logs.map((l) => (
            <div key={l.id} className="py-0.5 border-b border-slate-800/50">
              <span className="text-slate-500">{new Date(l.timestamp).toLocaleTimeString()}</span>
              {' '}
              <span className={levelColor(l.level)}>[{l.level}]</span>
              {' '}
              <span className="text-cyan-400">{l.source}</span>
              {' '}
              <span className="text-slate-300">{l.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function levelColor(level) {
  if (level === 'error') return 'text-red-400';
  if (level === 'warn') return 'text-amber-400';
  if (level === 'debug') return 'text-slate-500';
  return 'text-emerald-400';
}
