import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toCameraPayload } from '@/services/cameras/cameraApi';

const EMPTY_FORM = {
  name: '',
  type: 'rtsp',
  rtspUrl: '',
  ipAddress: '',
  location: '',
  groupId: '',
  analyticsEnabled: false,
  transport: 'tcp',
  codec: 'h264',
  resolution: '1920x1080',
  fps: 25,
  username: '',
  password: '',
  onvifEnabled: false,
  onvifEndpoint: '',
  onvifProfile: '',
};

export default function CameraFormModal({ open, onOpenChange, camera, groups, meta, onSubmit, loading }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const isEdit = Boolean(camera);

  useEffect(() => {
    if (camera) {
      setForm({
        name: camera.name || '',
        type: camera.type || 'rtsp',
        rtspUrl: camera.rtspUrl || '',
        ipAddress: camera.ipAddress || '',
        location: camera.location || '',
        groupId: camera.groupId || '',
        analyticsEnabled: camera.analyticsEnabled || false,
        transport: camera.streamConfig?.transport || 'tcp',
        codec: camera.streamConfig?.codec || 'h264',
        resolution: camera.streamConfig?.resolution || '1920x1080',
        fps: camera.streamConfig?.fps || 25,
        username: camera.streamConfig?.username || '',
        password: '',
        onvifEnabled: camera.onvifConfig?.enabled || false,
        onvifEndpoint: camera.onvifConfig?.endpoint || '',
        onvifProfile: camera.onvifConfig?.profile || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [camera, open]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(toCameraPayload(form));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Camera' : 'Add Camera'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Camera Name" required>
              <input value={form.name} onChange={(e) => set('name', e.target.value)} required className="field-input" />
            </Field>
            <Field label="Camera Type">
              <select value={form.type} onChange={(e) => set('type', e.target.value)} className="field-input">
                {(meta.camera_types || ['rtsp', 'ip_camera', 'onvif', 'usb']).map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Location" className="sm:col-span-2">
              <input value={form.location} onChange={(e) => set('location', e.target.value)} className="field-input" />
            </Field>
            <Field label="Camera Group">
              <select value={form.groupId} onChange={(e) => set('groupId', e.target.value)} className="field-input">
                <option value="">No group</option>
                {groups.map((g) => (
                  <option key={g.group_id} value={g.group_id}>{g.name}</option>
                ))}
              </select>
            </Field>
            <Field label="IP Address">
              <input value={form.ipAddress} onChange={(e) => set('ipAddress', e.target.value)} className="field-input" placeholder="192.168.1.100" />
            </Field>
          </section>

          <section>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-3">RTSP Configuration</h4>
            <Field label="RTSP URL" className="mb-3">
              <input value={form.rtspUrl} onChange={(e) => set('rtspUrl', e.target.value)} className="field-input font-mono text-xs" placeholder="rtsp://user:pass@host:554/stream" />
            </Field>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Field label="Transport"><input value={form.transport} onChange={(e) => set('transport', e.target.value)} className="field-input" /></Field>
              <Field label="Codec"><input value={form.codec} onChange={(e) => set('codec', e.target.value)} className="field-input" /></Field>
              <Field label="Resolution"><input value={form.resolution} onChange={(e) => set('resolution', e.target.value)} className="field-input" /></Field>
              <Field label="FPS"><input type="number" value={form.fps} onChange={(e) => set('fps', e.target.value)} className="field-input" /></Field>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <Field label="Username"><input value={form.username} onChange={(e) => set('username', e.target.value)} className="field-input" /></Field>
              <Field label="Password"><input type="password" value={form.password} onChange={(e) => set('password', e.target.value)} className="field-input" placeholder={isEdit ? 'Leave blank to keep' : ''} /></Field>
            </div>
          </section>

          {form.type === 'onvif' && (
            <section>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-3">ONVIF Configuration</h4>
              <label className="flex items-center gap-2 mb-3 text-sm">
                <input type="checkbox" checked={form.onvifEnabled} onChange={(e) => set('onvifEnabled', e.target.checked)} />
                Enable ONVIF integration
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="ONVIF Endpoint"><input value={form.onvifEndpoint} onChange={(e) => set('onvifEndpoint', e.target.value)} className="field-input font-mono text-xs" /></Field>
                <Field label="Profile"><input value={form.onvifProfile} onChange={(e) => set('onvifProfile', e.target.value)} className="field-input" /></Field>
              </div>
            </section>
          )}

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.analyticsEnabled} onChange={(e) => set('analyticsEnabled', e.target.checked)} />
            Enable AI analytics on this camera
          </label>

          <DialogFooter>
            <button type="button" onClick={() => onOpenChange(false)} className="px-4 py-2 text-sm rounded-lg border border-[var(--shell-border)] cursor-pointer">Cancel</button>
            <button type="submit" disabled={loading} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-[#FF8A00] to-[#FFA733] text-white cursor-pointer disabled:opacity-60">
              {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Camera'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children, className = '', required }) {
  return (
    <label className={className}>
      <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--shell-text-muted)] mb-1">
        {label}{required && ' *'}
      </span>
      {children}
    </label>
  );
}
