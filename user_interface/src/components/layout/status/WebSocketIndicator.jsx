import { Database } from 'lucide-react';

export default function WebSocketIndicator() {
  return (
    <div
      title="GARUDA EDGE uses on-demand /api/watch reads — no websocket polling"
      className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold bg-blue-500/10 border-blue-500/20 text-blue-600"
    >
      <Database className="w-3.5 h-3.5" />
      <span>Watch API</span>
      <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
    </div>
  );
}
