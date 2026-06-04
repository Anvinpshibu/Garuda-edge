import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Loader2, Wifi, Activity, Server } from 'lucide-react';
import InferenceDiagnosticsPanel from '@/features/inference/components/InferenceDiagnosticsPanel';

export default function StreamDiagnosticsModal({ open, onOpenChange, diagnostics, loading, cameraName, inferenceDiagnostics }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-slate-900 border-slate-700 text-slate-200">
        <DialogHeader>
          <DialogTitle className="text-white">Stream Diagnostics — {cameraName}</DialogTitle>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#FF8A00]" />
          </div>
        ) : diagnostics ? (
          <div className="space-y-4 text-sm">
            <StatusRow icon={Wifi} label="Stream State" value={diagnostics.stream_state} highlight />
            <StatusRow icon={Activity} label="Health Score" value={`${diagnostics.health?.score ?? 0}%`} />
            <StatusRow icon={Server} label="Latency" value={diagnostics.health?.latency_ms != null ? `${diagnostics.health.latency_ms}ms` : '—'} />

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-700">
              <Metric label="Transport" value={diagnostics.transport} />
              <Metric label="Codec" value={diagnostics.codec} />
              <Metric label="Resolution" value={diagnostics.resolution} />
              <Metric label="FPS" value={diagnostics.configured_fps} />
              <Metric label="Bitrate" value={`${diagnostics.metrics?.bitrate_kbps || 0} kbps`} />
              <Metric label="Packet Loss" value={`${diagnostics.metrics?.packet_loss_pct || 0}%`} />
              <Metric label="Reconnects" value={diagnostics.metrics?.reconnect_count || 0} />
              <Metric label="Uptime" value={`${diagnostics.metrics?.uptime_pct || 0}%`} />
            </div>

            <div className="p-3 rounded-lg bg-slate-800 border border-slate-700 text-xs space-y-1">
              <p className="font-semibold text-slate-300">Gateway Status</p>
              <p className="text-slate-500">{diagnostics.gateway?.message}</p>
              {diagnostics.gateway?.protocol && (
                <p className="text-emerald-400 font-mono">{diagnostics.gateway.protocol.toUpperCase()} · {diagnostics.gateway.pipeline || 'active'}</p>
              )}
              {diagnostics.stream_status?.hls_url && (
                <p className="text-slate-400 truncate">HLS: {diagnostics.stream_status.hls_url}</p>
              )}
              {diagnostics.ffmpeg_available === false && (
                <p className="text-amber-400">FFmpeg not detected — install FFmpeg to enable streaming</p>
              )}
            </div>

            {diagnostics.validation && (
              <p className="text-xs text-slate-500">
                Validation: {diagnostics.validation.message} ({diagnostics.validation.valid ? 'valid' : 'invalid'})
              </p>
            )}

            <InferenceDiagnosticsPanel diagnostics={{ inference: inferenceDiagnostics, session: inferenceDiagnostics?.session }} />
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-8 text-center">No diagnostics available</p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatusRow({ icon: Icon, label, value, highlight }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-slate-400">
        <Icon className="w-4 h-4" />
        {label}
      </span>
      <span className={`font-mono font-bold ${highlight ? 'text-[#FF8A00]' : 'text-white'}`}>{value}</span>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="p-2 rounded-lg bg-slate-800/50">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="font-mono text-xs text-slate-200 mt-0.5">{value ?? '—'}</p>
    </div>
  );
}
