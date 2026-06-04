import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toCameraPayload } from '@/services/cameras/cameraApi';

const EMPTY = {
  name: '',
  rtspUrl: '',
  location: '',
  zone: 'entry_gate',
  ipAddress: '',
  enabled: true,
};

export default function AddCameraModal({ open, onOpenChange, onSubmit, loading }) {
  return (
    <CameraFormShell
      open={open}
      onOpenChange={onOpenChange}
      title="Add Camera"
      initial={EMPTY}
      onSubmit={onSubmit}
      loading={loading}
    />
  );
}

export function EditCameraModal({ open, onOpenChange, camera, onSubmit, loading }) {
  const initial = camera
    ? {
        name: camera.name || '',
        rtspUrl: camera.rtspUrl || '',
        location: camera.location || '',
        zone: camera.zone || 'entry_gate',
        ipAddress: camera.ipAddress || '',
        enabled: camera.enabled !== false,
      }
    : EMPTY;

  return (
    <CameraFormShell
      open={open}
      onOpenChange={onOpenChange}
      title="Edit Camera"
      initial={initial}
      onSubmit={onSubmit}
      loading={loading}
      key={camera?.id || 'edit'}
    />
  );
}

function CameraFormShell({ open, onOpenChange, title, initial, onSubmit, loading }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onSubmit(
      toCameraPayload({
        name: fd.get('name'),
        rtspUrl: fd.get('rtspUrl'),
        location: fd.get('location'),
        zone: fd.get('zone'),
        ipAddress: fd.get('ipAddress'),
        enabled: fd.get('enabled') === 'on',
      })
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Camera Name" name="name" defaultValue={initial.name} required />
          <Field label="RTSP URL" name="rtspUrl" defaultValue={initial.rtspUrl} required placeholder="rtsp://..." />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Location" name="location" defaultValue={initial.location} />
            <Field label="Zone" name="zone" defaultValue={initial.zone} />
          </div>
          <Field label="IP Address" name="ipAddress" defaultValue={initial.ipAddress} />
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="enabled" defaultChecked={initial.enabled} />
            Enabled
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm rounded-lg border cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-[#FF8A00] to-[#FFA733] text-white cursor-pointer disabled:opacity-60"
            >
              {loading ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, name, defaultValue, required, placeholder }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-semibold text-[var(--shell-text-muted)]">{label}</span>
      <input
        name={name}
        defaultValue={defaultValue}
        required={required}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--shell-border)] bg-[var(--shell-bg)]"
      />
    </label>
  );
}
