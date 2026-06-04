import { AlertTriangle, Activity, Wifi, WifiOff, RotateCcw } from 'lucide-react';
import { STREAM_STATE_CONFIG } from '@/features/monitoring/constants';
import AlertSeverityBadge from '@/features/alerts/components/AlertSeverityBadge';

export default function CameraOverlayHUD({
  stream,
  playerState,
  alertCount = 0,
  latestAlert,
  showDetections = true,
  detectionCounts = {},
}) {
  const state = playerState || stream?.state || 'offline';
  const config = STREAM_STATE_CONFIG[state] || STREAM_STATE_CONFIG.offline;
  const totalDetections = Object.values(detectionCounts).reduce((a, b) => a + b, 0);

  return (
    <>
      <div className="absolute top-2 left-2 z-[8] flex flex-wrap gap-1 pointer-events-none">
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase ${config.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
          {config.label}
        </span>

        {stream?.reconnectCount > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase bg-orange-500/20 text-orange-300 border-orange-500/30">
            <RotateCcw className="w-3 h-3" />
            ×{stream.reconnectCount}
          </span>
        )}

        {alertCount > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-bold uppercase bg-red-500/20 text-red-300 border-red-500/40 animate-pulse">
            <AlertTriangle className="w-3 h-3" />
            {alertCount} alert{alertCount > 1 ? 's' : ''}
          </span>
        )}

        {latestAlert?.severity && (
          <AlertSeverityBadge severity={latestAlert.severity} />
        )}
      </div>

      <div className="absolute top-2 right-2 z-[8] flex flex-col items-end gap-1 pointer-events-none">
        {stream?.fps != null && (
          <MetricChip icon={Activity} label={`${Number(stream.fps).toFixed(1)} cap fps`} tone="emerald" />
        )}
        {stream?.inferenceFps != null && (
          <MetricChip icon={Activity} label={`${Number(stream.inferenceFps).toFixed(1)} inf/s`} tone="purple" />
        )}
        {stream?.latencyMs != null && (
          <MetricChip label={`${Math.round(stream.latencyMs)}ms`} tone="slate" />
        )}
        <MetricChip
          icon={state === 'live' ? Wifi : WifiOff}
          label={stream?.health || (state === 'live' ? 'healthy' : 'no signal')}
          tone={state === 'live' ? 'emerald' : 'slate'}
        />
      </div>

      {showDetections && totalDetections > 0 && (
        <div className="absolute bottom-14 left-2 z-[8] flex flex-wrap gap-1 pointer-events-none">
          {Object.entries(detectionCounts).map(([label, count]) => (
            <span
              key={label}
              className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-red-500/20 text-red-300 border border-red-500/40"
            >
              {label} ×{count}
            </span>
          ))}
        </div>
      )}

      <div className="absolute bottom-0 inset-x-0 z-[8] p-2 bg-gradient-to-t from-black/85 via-black/50 to-transparent pointer-events-none">
        <p className="text-xs font-bold text-white truncate">{stream?.cameraName || 'Unknown camera'}</p>
        <p className="text-[10px] text-slate-400 truncate">{stream?.location || stream?.zone || '—'}</p>
      </div>
    </>
  );
}

function MetricChip({ icon: Icon, label, tone = 'slate' }) {
  const tones = {
    emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    purple: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    slate: 'bg-slate-500/15 text-slate-300 border-slate-600/40',
  };

  return (
    <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded border text-[9px] font-mono ${tones[tone]}`}>
      {Icon ? <Icon className="w-3 h-3" /> : null}
      {label}
    </span>
  );
}
