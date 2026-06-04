import { formatDetectedAt, TYPE_LABELS, formatConfidence, STATE_CONFIG } from '@/features/detections/constants';
import DetectionSeverityBadge from './DetectionSeverityBadge';

export default function DetectionTimeline({ detections = [] }) {
  if (!detections.length) {
    return <p className="text-xs text-[var(--shell-text-muted)] text-center py-8">No detections in timeline</p>;
  }

  return (
    <div className="relative pl-4 border-l-2 border-[var(--shell-border)] space-y-4">
      {detections.slice(0, 20).map((d) => (
        <div key={d.id} className="relative">
          <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#FF8A00] ring-4 ring-[var(--shell-bg)]" />
          <div className="p-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface-muted)]/50">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-xs font-bold text-[var(--shell-text)]">{TYPE_LABELS[d.type] || d.type}</p>
              <DetectionSeverityBadge severity={d.severity} />
            </div>
            <p className="text-[10px] text-[var(--shell-text-muted)]">{d.cameraName} · {formatConfidence(d.confidence)}</p>
            <p className="text-[10px] font-mono text-[var(--shell-text-muted)] mt-1">{formatDetectedAt(d.detectedAt)} · {STATE_CONFIG[d.status]?.label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
