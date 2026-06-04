import { Eye, Pencil, Trash2, RefreshCw, Camera } from 'lucide-react';
import CameraStatusBadge from './CameraStatusBadge';
import CameraHealthIndicator from './CameraHealthIndicator';
import { CAMERA_TYPE_LABELS, formatLastSeen } from '@/features/cameras/constants';

export default function CameraTable({
  cameras,
  groups = [],
  canManage = false,
  onView,
  onEdit,
  onDelete,
  onValidate,
}) {
  const groupMap = Object.fromEntries(groups.map((g) => [g.group_id, g.name]));

  if (cameras.length === 0) {
    return (
      <div className="text-center py-16 text-[var(--shell-text-muted)]">
        <Camera className="w-10 h-10 mx-auto mb-3 opacity-40" />
        <p className="font-medium">No cameras registered on this edge node</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--shell-border)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[var(--shell-surface-muted)] text-left text-xs uppercase tracking-wider text-[var(--shell-text-muted)]">
            <th className="px-4 py-3 font-bold">Camera</th>
            <th className="px-4 py-3 font-bold">Type</th>
            <th className="px-4 py-3 font-bold">Location</th>
            <th className="px-4 py-3 font-bold">Group</th>
            <th className="px-4 py-3 font-bold">Status</th>
            <th className="px-4 py-3 font-bold">Health</th>
            <th className="px-4 py-3 font-bold">Last Seen</th>
            <th className="px-4 py-3 font-bold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--shell-border)]">
          {cameras.map((camera) => (
            <tr key={camera.id} className="bg-[var(--shell-surface)] hover:bg-[var(--shell-surface-muted)]/50 transition-colors">
              <td className="px-4 py-3">
                <p className="font-semibold text-[var(--shell-text)]">{camera.name}</p>
                <p className="text-xs text-[var(--shell-text-muted)] font-mono">{camera.ipAddress || '—'}</p>
              </td>
              <td className="px-4 py-3 text-[var(--shell-text-muted)]">{CAMERA_TYPE_LABELS[camera.type]}</td>
              <td className="px-4 py-3 text-[var(--shell-text-muted)]">{camera.location || '—'}</td>
              <td className="px-4 py-3 text-[var(--shell-text-muted)]">{groupMap[camera.groupId] || '—'}</td>
              <td className="px-4 py-3"><CameraStatusBadge status={camera.status} /></td>
              <td className="px-4 py-3">
                <CameraHealthIndicator health={camera.health} status={camera.status} compact />
              </td>
              <td className="px-4 py-3 text-xs text-[var(--shell-text-muted)]">{formatLastSeen(camera.lastSeen)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <button type="button" onClick={() => onView?.(camera)} className="p-2 rounded-lg hover:bg-[var(--shell-surface-muted)] cursor-pointer" title="View">
                    <Eye className="w-4 h-4" />
                  </button>
                  {canManage && (
                    <>
                      <button type="button" onClick={() => onValidate?.(camera)} className="p-2 rounded-lg hover:bg-[var(--shell-surface-muted)] cursor-pointer" title="Validate stream">
                        <RefreshCw className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => onEdit?.(camera)} className="p-2 rounded-lg hover:bg-[var(--shell-surface-muted)] cursor-pointer" title="Edit">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button type="button" onClick={() => onDelete?.(camera)} className="p-2 rounded-lg hover:bg-red-50 text-red-500 cursor-pointer" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
