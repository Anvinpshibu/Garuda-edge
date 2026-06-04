import { MapPin, Clock, Scan } from 'lucide-react';
import { TYPE_LABELS, formatConfidence, formatDetectedAt } from '@/features/detections/constants';
import DetectionStatusBadge from './DetectionStatusBadge';
import DetectionSeverityBadge from './DetectionSeverityBadge';

export default function DetectionCard({ detection, onClick }) {
  const boxes = detection.boundingBoxes || [];

  return (
    <button
      type="button"
      onClick={() => onClick?.(detection)}
      className="text-left w-full rounded-2xl border border-[var(--shell-border)] bg-[var(--shell-surface)] overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
    >
      <div className="relative aspect-[4/3] bg-slate-950">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)' }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative w-3/4 h-3/4 border-2 border-[#FF8A00]/50 rounded-xl">
            {boxes[0] && (
              <div
                className="absolute border-2 border-emerald-400/60 bg-emerald-400/5"
                style={{
                  left: `${(boxes[0].x / 640) * 100}%`,
                  top: `${(boxes[0].y / 480) * 100}%`,
                  width: `${(boxes[0].width / 640) * 100}%`,
                  height: `${(boxes[0].height / 480) * 100}%`,
                }}
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center">
              <Scan className="w-8 h-8 text-slate-600" />
            </div>
          </div>
        </div>
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/60 text-white text-[10px] font-bold">
          {formatConfidence(detection.confidence)}
        </div>
        <div className="absolute top-2 left-2 flex gap-1">
          <DetectionSeverityBadge severity={detection.severity} />
        </div>
        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-[#FF8A00] text-white text-[10px] font-bold uppercase">
          {TYPE_LABELS[detection.type] || detection.type}
        </div>
      </div>
      <div className="p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-sm text-[var(--shell-text)] truncate">{detection.cameraName || 'Unknown camera'}</p>
          <DetectionStatusBadge status={detection.status} />
        </div>
        <div className="flex items-center justify-between text-xs text-[var(--shell-text-muted)]">
          <span className="flex items-center gap-1 truncate"><MapPin className="w-3 h-3 shrink-0" />{detection.location || '—'}</span>
          <span className="flex items-center gap-1 shrink-0"><Clock className="w-3 h-3" />{formatDetectedAt(detection.detectedAt)}</span>
        </div>
      </div>
    </button>
  );
}
