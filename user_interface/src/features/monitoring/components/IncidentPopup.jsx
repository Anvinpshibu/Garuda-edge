import { toast } from 'sonner';
import { AlertTriangle, X } from 'lucide-react';
import useMonitoringStore from '@/store/useMonitoringStore';

const SEVERITY_BORDER = {
  high: 'border-l-red-500',
  medium: 'border-l-amber-500',
  low: 'border-l-blue-500',
};

export default function IncidentPopup() {
  const incidents = useMonitoringStore((s) => s.incidents);
  const dismissIncident = useMonitoringStore((s) => s.dismissIncident);
  const setFocusCameraId = useMonitoringStore((s) => s.setFocusCameraId);

  const latest = incidents[0];
  if (!latest) return null;

  const handleView = () => {
    if (latest.camera_id) setFocusCameraId(latest.camera_id);
    dismissIncident(latest.id);
    toast.info(`Focused on ${latest.camera_name || 'camera'}`);
  };

  return (
    <div className={`fixed bottom-4 right-4 z-40 w-80 bg-slate-900 border border-slate-700 border-l-4 ${SEVERITY_BORDER[latest.severity] || SEVERITY_BORDER.low} rounded-xl shadow-2xl animate-in slide-in-from-bottom-4`}>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            <div>
              <p className="text-sm font-bold text-white">{latest.title}</p>
              <p className="text-xs text-slate-400 mt-0.5">{latest.zone} · {latest.severity} severity</p>
            </div>
          </div>
          <button type="button" onClick={() => dismissIncident(latest.id)} className="text-slate-500 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex gap-2 mt-3">
          <button type="button" onClick={handleView} className="flex-1 py-1.5 text-xs font-semibold rounded-lg bg-[#FF8A00] text-white cursor-pointer">
            View Camera
          </button>
          <button type="button" onClick={() => dismissIncident(latest.id)} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 text-slate-400 cursor-pointer">
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
