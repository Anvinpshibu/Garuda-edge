import { AlertTriangle } from 'lucide-react';

export default function HealthAlertsPanel({ alerts = [] }) {
  if (!alerts.length) {
    return <p className="text-xs text-[var(--shell-text-muted)] text-center py-6">No active health alerts</p>;
  }

  return (
    <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
      {alerts.map((a) => (
        <div key={a.id} className={`flex items-start gap-2 p-2 rounded-lg border ${a.severity === 'critical' ? 'border-red-200 bg-red-50/50' : 'border-amber-200 bg-amber-50/30'}`}>
          <AlertTriangle className={`w-4 h-4 shrink-0 mt-0.5 ${a.severity === 'critical' ? 'text-red-500' : 'text-amber-500'}`} />
          <div>
            <p className="text-xs font-semibold">{a.message}</p>
            <p className="text-[10px] text-[var(--shell-text-muted)] capitalize">{a.metric}{a.service ? ` · ${a.service}` : ''}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
