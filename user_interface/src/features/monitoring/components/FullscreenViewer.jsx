import { X, Minimize2 } from 'lucide-react';
import StreamCard from './StreamCard';

export default function FullscreenViewer({ stream, onClose, onDiagnostics, onSnapshot, onPlayback, canManage }) {
  if (!stream) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col">
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900 border-b border-slate-800">
        <div>
          <h2 className="text-sm font-bold text-white">{stream.cameraName}</h2>
          <p className="text-xs text-slate-500">{stream.location}</p>
        </div>
        <button type="button" onClick={onClose} className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer">
          <Minimize2 className="w-5 h-5" />
        </button>
      </div>
      <div className="flex-1 p-2">
        <StreamCard
          stream={stream}
          isFocused
          showOverlays
          onDiagnostics={onDiagnostics}
          onSnapshot={onSnapshot}
          onPlayback={onPlayback}
          canManage={canManage}
        />
      </div>
    </div>
  );
}

export function FocusModeViewer({ stream, streams, onClose, onSwitch, onDiagnostics, canManage }) {
  if (!stream) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Focus Mode</h3>
        <button type="button" onClick={onClose} className="text-xs text-slate-500 hover:text-white cursor-pointer flex items-center gap-1">
          <X className="w-3 h-3" /> Exit focus
        </button>
      </div>
      <StreamCard stream={stream} isFocused showOverlays onDiagnostics={onDiagnostics} canManage={canManage} />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {streams.filter((s) => s.cameraId !== stream.cameraId).map((s) => (
          <button
            key={s.cameraId}
            type="button"
            onClick={() => onSwitch(s)}
            className="shrink-0 px-3 py-1.5 text-xs rounded-lg bg-slate-800 text-slate-400 hover:text-white border border-slate-700 cursor-pointer"
          >
            {s.cameraName}
          </button>
        ))}
      </div>
    </div>
  );
}
