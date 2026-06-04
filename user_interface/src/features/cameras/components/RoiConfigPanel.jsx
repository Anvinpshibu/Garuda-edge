import { DashboardPanel } from '@/components/layout';
import { Scan } from 'lucide-react';

export default function RoiConfigPanel({ camera, canManage, onSave }) {
  const zones = camera?.roiConfig?.zones || [];

  return (
    <DashboardPanel
      title="ROI Configuration"
      description="Define regions of interest for AI detection zones"
      actions={
        canManage && (
          <button
            type="button"
            onClick={() => onSave?.({ enabled: true, zones })}
            className="text-xs font-semibold text-[#FF8A00] hover:underline cursor-pointer"
          >
            Save ROI
          </button>
        )
      }
    >
      <div className="aspect-video rounded-xl bg-slate-900/5 border-2 border-dashed border-[var(--shell-border)] flex flex-col items-center justify-center text-[var(--shell-text-muted)]">
        <Scan className="w-10 h-10 mb-2 opacity-40" />
        <p className="text-sm font-medium">ROI zone editor placeholder</p>
        <p className="text-xs mt-1 text-center max-w-sm">
          Visual polygon editor will overlay on stream preview when live rendering is enabled.
        </p>
        {zones.length > 0 && (
          <div className="mt-4 text-left w-full max-w-md">
            <p className="text-xs font-bold uppercase tracking-wider mb-2">{zones.length} zone(s) configured</p>
            {zones.map((z) => (
              <div key={z.id} className="text-xs p-2 rounded-lg bg-[var(--shell-surface-muted)] mb-1">
                {z.name} ({z.type})
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardPanel>
  );
}
