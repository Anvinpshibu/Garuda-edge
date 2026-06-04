import { CheckCircle, XCircle, UserPlus, Flag, Archive } from 'lucide-react';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';

export default function AlertActionPanel({
  alert,
  busy,
  onAcknowledge,
  onResolve,
  onFalsePositive,
  onCreateIncident,
  onAssign,
}) {
  const disabled = busy || !alert;
  const state = alert?.status;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <PermissionGate permission={PERMISSIONS.ALERT_ACKNOWLEDGE}>
          <ActionBtn
            icon={CheckCircle}
            label="Acknowledge"
            disabled={disabled || state === 'acknowledged' || state === 'resolved'}
            onClick={onAcknowledge}
          />
          <ActionBtn
            icon={Archive}
            label="Resolve"
            disabled={disabled || state === 'resolved' || state === 'archived'}
            onClick={onResolve}
          />
          <ActionBtn
            icon={XCircle}
            label="False Positive"
            disabled={disabled || state === 'archived'}
            onClick={onFalsePositive}
            tone="muted"
          />
        </PermissionGate>
        <PermissionGate permission={PERMISSIONS.ALERT_ACKNOWLEDGE}>
          <ActionBtn
            icon={Flag}
            label="Create Incident"
            disabled={disabled}
            onClick={onCreateIncident}
            tone="primary"
          />
        </PermissionGate>
      </div>

      <PermissionGate permission={PERMISSIONS.ALERT_ACKNOWLEDGE}>
        <div className="flex gap-2 items-end">
          <label className="flex-1 space-y-1">
            <span className="text-[10px] font-semibold uppercase text-[var(--shell-text-muted)]">Assign operator</span>
            <input
              id="assign-operator"
              defaultValue={alert?.assignedTo || ''}
              placeholder="operator username"
              className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--shell-border)]"
              onBlur={(e) => {
                if (e.target.value && e.target.value !== alert?.assignedTo) {
                  onAssign?.({ assigned_to: e.target.value });
                }
              }}
            />
          </label>
          <label className="w-28 space-y-1">
            <span className="text-[10px] font-semibold uppercase text-[var(--shell-text-muted)]">Severity</span>
            <select
              defaultValue={alert?.severity || 'medium'}
              className="w-full px-2 py-2 text-sm rounded-lg border border-[var(--shell-border)]"
              onChange={(e) => onAssign?.({ severity: e.target.value })}
              disabled={disabled}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </label>
          <UserPlus className="w-4 h-4 text-[var(--shell-text-muted)] mb-2.5" />
        </div>
      </PermissionGate>
    </div>
  );
}

function ActionBtn({ icon: Icon, label, onClick, disabled, tone = 'default' }) {
  const tones = {
    default: 'border-[var(--shell-border)] bg-[var(--shell-surface)]',
    primary: 'border-orange-200 bg-orange-50 text-[#FF8A00]',
    muted: 'border-[var(--shell-border)] text-[var(--shell-text-muted)]',
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer disabled:opacity-50 ${tones[tone]}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}
