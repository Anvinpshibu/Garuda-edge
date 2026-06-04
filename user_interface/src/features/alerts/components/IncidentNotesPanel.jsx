import { useState } from 'react';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '@/rbac/permissions';

export default function IncidentNotesPanel({ notes = [], onAddNote }) {
  const [body, setBody] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    onAddNote?.(body.trim());
    setBody('');
  };

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-2">Incident Notes</p>
      <div className="space-y-2 max-h-32 overflow-y-auto mb-3">
        {notes.length === 0 ? (
          <p className="text-xs text-[var(--shell-text-muted)]">No notes yet</p>
        ) : (
          notes.map((n) => (
            <div key={n.id || n.created_at} className="p-2 rounded-lg bg-[var(--shell-surface-muted)] text-xs">
              <p className="font-semibold">{n.author}</p>
              <p className="text-[var(--shell-text-muted)] mt-0.5">{n.body}</p>
            </div>
          ))
        )}
      </div>
      <PermissionGate permission={PERMISSIONS.INCIDENT_NOTE}>
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input value={body} onChange={(e) => setBody(e.target.value)} placeholder="Add note…" className="flex-1 h-9 px-3 text-xs rounded-lg border border-[var(--shell-border)]" />
          <button type="submit" className="px-3 py-1 text-xs font-semibold rounded-lg bg-[#FF8A00] text-white cursor-pointer">Add</button>
        </form>
      </PermissionGate>
    </div>
  );
}
