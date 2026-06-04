import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function IncidentCreationModal({ open, onOpenChange, alert, onSubmit, loading }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('high');
  const [note, setNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      title: title || `Incident — ${alert?.title || alert?.id}`,
      description,
      severity,
      note,
      alert_ids: alert ? [alert.mediaId || alert.id].filter(Boolean) : [],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create Incident</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Title">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={alert?.title || 'Security incident'}
              className="field-input w-full px-3 py-2 text-sm rounded-lg border"
              required
            />
          </Field>
          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="field-input w-full px-3 py-2 text-sm rounded-lg border"
            />
          </Field>
          <Field label="Severity">
            <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="w-full px-3 py-2 text-sm rounded-lg border">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </Field>
          <Field label="Opening note">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Initial investigation note"
              className="w-full px-3 py-2 text-sm rounded-lg border"
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm rounded-lg border cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-[#FF8A00] to-[#FFA733] text-white cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Creating…' : 'Create Incident'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-[var(--shell-text-muted)]">{label}</span>
      {children}
    </label>
  );
}
