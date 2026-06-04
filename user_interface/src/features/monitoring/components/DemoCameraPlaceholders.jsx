import { Camera, WifiOff } from 'lucide-react';

const DEMO_SLOTS = [
  { id: 'demo-1', name: 'Camera Slot 1', zone: 'Zone A' },
  { id: 'demo-2', name: 'Camera Slot 2', zone: 'Zone B' },
  { id: 'demo-3', name: 'Camera Slot 3', zone: 'Zone C' },
  { id: 'demo-4', name: 'Camera Slot 4', zone: 'Zone D' },
];

export default function DemoCameraPlaceholders() {
  return (
    <div className="space-y-4">
      <p className="text-center text-slate-400 text-sm py-2">
        No camera streams connected — showing demo layout until cameras are registered.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {DEMO_SLOTS.map((slot) => (
          <div
            key={slot.id}
            className="aspect-video rounded-xl border border-dashed border-slate-600 bg-slate-900/80 flex flex-col items-center justify-center gap-3"
          >
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
              <Camera className="w-6 h-6 text-slate-500" />
            </div>
            <div className="text-center">
              <p className="text-sm font-semibold text-slate-300">{slot.name}</p>
              <p className="text-xs text-slate-500 flex items-center justify-center gap-1 mt-1">
                <WifiOff className="w-3 h-3" /> {slot.zone} · offline
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
