import { Camera, MapPin, Play, Square, RotateCcw, Activity, Stethoscope } from 'lucide-react';
import CameraStatusBadge, { CameraHealthBadge, CameraHealthScore } from './CameraStatusBadge';
import PipelineMetricsPanel from './PipelineMetricsPanel';

export default function CameraCard({
  camera,
  busy,
  canManage,
  onStart,
  onStop,
  onRestart,
  onEdit,
  onDelete,
  onDiagnostics,
}) {
  const pipeline = camera.pipeline;
  const isLive = pipeline?.state === 'live' || pipeline?.state === 'connecting';
  const isBusy = busy === camera.id;

  return (
    <article className="rounded-2xl border border-[var(--shell-border)] bg-[var(--shell-surface)] shadow-sm overflow-hidden">
      <div className="p-5 border-b border-[var(--shell-border)]">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5 text-[#FF8A00]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-[var(--shell-text)] truncate">{camera.name}</h3>
              <p className="text-xs text-[var(--shell-text-muted)] font-mono truncate">{camera.id}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <CameraStatusBadge status={camera.status} pipeline={pipeline} />
            <CameraHealthBadge health={camera.health} pipeline={pipeline} />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--shell-text-muted)]">
          <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{camera.location || 'No location'}</span>
          <span>Zone: {camera.zone || 'default'}</span>
          <span>Health: <CameraHealthScore health={camera.health} /></span>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <PipelineMetricsPanel pipeline={pipeline} compact />

        {canManage ? (
          <div className="flex flex-wrap gap-2">
            {!isLive ? (
              <ActionBtn icon={Play} label="Start" tone="primary" disabled={isBusy || !camera.enabled} onClick={() => onStart?.(camera)} />
            ) : (
              <ActionBtn icon={Square} label="Stop" tone="danger" disabled={isBusy} onClick={() => onStop?.(camera)} />
            )}
            <ActionBtn icon={RotateCcw} label="Restart" disabled={isBusy || !isLive} onClick={() => onRestart?.(camera)} />
            <ActionBtn icon={Stethoscope} label="Diagnostics" disabled={isBusy} onClick={() => onDiagnostics?.(camera)} />
            <ActionBtn icon={Activity} label="Edit" disabled={isBusy} onClick={() => onEdit?.(camera)} />
            <ActionBtn icon={Square} label="Delete" tone="ghost" disabled={isBusy} onClick={() => onDelete?.(camera)} />
          </div>
        ) : (
          <ActionBtn icon={Stethoscope} label="View Diagnostics" onClick={() => onDiagnostics?.(camera)} />
        )}
      </div>
    </article>
  );
}

function ActionBtn({ icon: Icon, label, onClick, disabled, tone = 'default' }) {
  const tones = {
    primary: 'bg-gradient-to-r from-[#FF8A00] to-[#FFA733] text-white border-transparent',
    danger: 'bg-red-500/10 text-red-600 border-red-200',
    ghost: 'bg-transparent text-[var(--shell-text-muted)] border-[var(--shell-border)]',
    default: 'bg-[var(--shell-bg)] text-[var(--shell-text)] border-[var(--shell-border)]',
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-50 ${tones[tone]}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}
