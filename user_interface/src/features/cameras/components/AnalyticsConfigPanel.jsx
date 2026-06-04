import { DashboardPanel } from '@/components/layout';
import { BrainCircuit } from 'lucide-react';

export default function AnalyticsConfigPanel({ camera, canManage, onToggle }) {
  return (
    <DashboardPanel
      title="Analytics Configuration"
      description="Configure AI detection and analytics pipeline for this camera"
    >
      <div className="space-y-4">
        <label className={`flex items-center justify-between p-4 rounded-xl border ${canManage ? 'cursor-pointer hover:bg-[var(--shell-surface-muted)]' : 'opacity-80'}`}>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <div>
              <p className="font-semibold text-sm">AI Analytics</p>
              <p className="text-xs text-[var(--shell-text-muted)]">Enable detection pipeline via AI runtime</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={camera?.analyticsEnabled || false}
            disabled={!canManage}
            onChange={(e) => onToggle?.(e.target.checked)}
            className="w-4 h-4"
          />
        </label>

        <div className="p-4 rounded-xl bg-[var(--shell-surface-muted)] border border-dashed border-[var(--shell-border)] text-xs text-[var(--shell-text-muted)]">
          <p className="font-semibold text-[var(--shell-text)] mb-1">Future analytics options</p>
          <ul className="list-disc list-inside space-y-0.5">
            <li>Detection model selection</li>
            <li>Confidence threshold</li>
            <li>Alert rule binding</li>
            <li>Frame sampling rate</li>
          </ul>
        </div>
      </div>
    </DashboardPanel>
  );
}
