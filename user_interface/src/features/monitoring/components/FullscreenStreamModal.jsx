import { Minimize2 } from 'lucide-react';
import StreamPlayerCard from './StreamPlayerCard';

export default function FullscreenStreamModal({ stream, alertSummary, open, onClose, onInvestigate }) {
  if (!open || !stream) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/95 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-white">{stream.cameraName}</h2>
          <p className="text-xs text-slate-500">{stream.location || stream.zone}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
        >
          <Minimize2 className="w-4 h-4" />
          Exit fullscreen
        </button>
      </div>

      <div className="flex-1 p-3 min-h-0">
        <div className="h-full max-w-[1600px] mx-auto">
          <StreamPlayerCard
            stream={stream}
            alertSummary={alertSummary}
            enableStream
            showOverlays
            onInvestigate={onInvestigate}
          />
        </div>
      </div>
    </div>
  );
}
