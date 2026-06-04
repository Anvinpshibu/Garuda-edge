import useWebSocketStore from '../store/useWebSocketStore';

const STATUS_CONFIG = {
  connected: {
    label: 'Live',
    dotClass: 'bg-emerald-400',
    textClass: 'text-emerald-400',
    bgClass: 'bg-emerald-500/10 border-emerald-500/20',
  },
  connecting: {
    label: 'Connecting',
    dotClass: 'bg-amber-400 animate-pulse',
    textClass: 'text-amber-400',
    bgClass: 'bg-amber-500/10 border-amber-500/20',
  },
  disconnected: {
    label: 'Offline',
    dotClass: 'bg-slate-500',
    textClass: 'text-slate-400',
    bgClass: 'bg-slate-500/10 border-slate-500/20',
  },
  error: {
    label: 'Error',
    dotClass: 'bg-red-400',
    textClass: 'text-red-400',
    bgClass: 'bg-red-500/10 border-red-500/20',
  },
};

export default function useWebSocketStatus() {
  const status = useWebSocketStore((s) => s.status);
  const lastConnectedAt = useWebSocketStore((s) => s.lastConnectedAt);
  const lastError = useWebSocketStore((s) => s.lastError);
  const connect = useWebSocketStore((s) => s.connect);
  const disconnect = useWebSocketStore((s) => s.disconnect);

  const config = STATUS_CONFIG[status] || STATUS_CONFIG.disconnected;

  return {
    status,
    config,
    lastConnectedAt,
    lastError,
    connect,
    disconnect,
    isLive: status === 'connected',
  };
}
