import { useState } from 'react';
import { Plus, Trash2, FolderOpen } from 'lucide-react';
import { DashboardPanel } from '@/components/layout';
import { cameraApi } from '@/services/cameras/cameraApi';
import { toast } from 'sonner';

export default function CameraGroupManager({ groups, canManage, onChanged }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await cameraApi.createGroup({ name, description });
      toast.success('Camera group created');
      setName('');
      setDescription('');
      onChanged?.();
    } catch (err) {
      toast.error(err.message || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (groupId) => {
    if (!confirm('Delete this camera group? Cameras will be unassigned.')) return;
    try {
      await cameraApi.deleteGroup(groupId);
      toast.success('Group deleted');
      onChanged?.();
    } catch (err) {
      toast.error(err.message || 'Failed to delete group');
    }
  };

  return (
    <DashboardPanel title="Camera Groups" description="Organize cameras by zone or operational area">
      {canManage && (
        <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-2 mb-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Group name" className="field-input flex-1" required />
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="field-input flex-1" />
          <button type="submit" disabled={loading} className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#FF8A00] text-white cursor-pointer disabled:opacity-60">
            <Plus className="w-4 h-4" /> Add
          </button>
        </form>
      )}

      <div className="space-y-2">
        {groups.length === 0 ? (
          <p className="text-sm text-[var(--shell-text-muted)] py-4 text-center">No camera groups defined</p>
        ) : (
          groups.map((g) => (
            <div key={g.group_id} className="flex items-center justify-between p-3 rounded-xl border border-[var(--shell-border)] bg-[var(--shell-surface-muted)]/50">
              <div className="flex items-center gap-3">
                <FolderOpen className="w-4 h-4 text-[#FF8A00]" />
                <div>
                  <p className="font-semibold text-sm">{g.name}</p>
                  <p className="text-xs text-[var(--shell-text-muted)]">{g.camera_count || 0} cameras · {g.description || 'No description'}</p>
                </div>
              </div>
              {canManage && (
                <button type="button" onClick={() => handleDelete(g.group_id)} className="p-2 rounded-lg hover:bg-red-50 text-red-500 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </DashboardPanel>
  );
}
