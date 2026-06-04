import { Loader2, WifiOff, AlertTriangle, RefreshCw } from 'lucide-react';
import { STREAM_STATE_CONFIG } from '@/features/monitoring/constants';

export default function StreamLoadingState({ message = 'Connecting stream…' }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-slate-400">
      <Loader2 className="w-8 h-8 animate-spin text-[#FF8A00] mb-3" />
      <p className="text-xs font-semibold uppercase tracking-wider">{message}</p>
    </div>
  );
}

export function StreamOfflinePlaceholder({ state = 'offline', message, onRetry }) {
  const config = STREAM_STATE_CONFIG[state] || STREAM_STATE_CONFIG.offline;
  const Icon = state === 'failed' || state === 'error' ? AlertTriangle : state === 'reconnecting' ? RefreshCw : WifiOff;

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 text-slate-500">
      <Icon className={`w-10 h-10 mb-3 opacity-50 ${state === 'reconnecting' ? 'animate-spin' : ''}`} />
      <p className="text-sm font-semibold text-slate-400">{config.label}</p>
      <p className="text-xs mt-1 text-center max-w-[200px] text-slate-600">{message || 'Stream unavailable'}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-3 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer">
          Retry
        </button>
      )}
    </div>
  );
}
