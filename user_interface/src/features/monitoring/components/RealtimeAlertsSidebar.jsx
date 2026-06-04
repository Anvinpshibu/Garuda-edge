import { AlertTriangle, Bell, X, Eye } from 'lucide-react';
import useMonitoringStore from '@/store/useMonitoringStore';

const SEVERITY_STYLES = {
  high: 'border-red-500/40 bg-red-500/10 text-red-300',
  medium: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  low: 'border-blue-500/40 bg-blue-500/10 text-blue-300',
};

export default function RealtimeAlertsSidebar() {
  const incidents = useMonitoringStore((s) => s.incidents);
  const dismissIncident = useMonitoringStore((s) => s.dismissIncident);

  return (
    <div className="h-full flex flex-col bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-2">
        <Bell className="w-4 h-4 text-[#FF8A00]" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Alerts</h3>
        {incidents.length > 0 && (
          <span className="ml-auto px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-red-500/20 text-red-400">{incidents.length}</span>
        )}
      </div>
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-2">
        {incidents.length === 0 ? (
          <p className="text-xs text-slate-600 text-center py-8">No active incidents</p>
        ) : (
          incidents.map((incident) => (
            <div
              key={incident.id}
              className={`p-3 rounded-lg border ${SEVERITY_STYLES[incident.severity] || SEVERITY_STYLES.low}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 min-w-0">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{incident.title}</p>
                    <p className="text-[10px] opacity-70 mt-0.5">{incident.zone} · {incident.camera_name}</p>
                  </div>
                </div>
                <button type="button" onClick={() => dismissIncident(incident.id)} className="p-0.5 hover:opacity-70 cursor-pointer">
                  <X className="w-3 h-3" />
                </button>
              </div>
              <button type="button" className="mt-2 text-[10px] font-semibold flex items-center gap-1 opacity-80 hover:opacity-100 cursor-pointer">
                <Eye className="w-3 h-3" /> View camera
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
