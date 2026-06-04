export const CAMERA_STATUS_CONFIG = {
  online: { label: 'Online', className: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
  offline: { label: 'Offline', className: 'bg-slate-500/10 text-slate-600 border-slate-200' },
  reconnecting: { label: 'Reconnecting', className: 'bg-amber-500/10 text-amber-600 border-amber-200' },
  error: { label: 'Error', className: 'bg-red-500/10 text-red-600 border-red-200' },
  inactive: { label: 'Inactive', className: 'bg-gray-500/10 text-gray-500 border-gray-200' },
};

export const CAMERA_TYPE_LABELS = {
  ip_camera: 'IP Camera',
  rtsp: 'RTSP Camera',
  onvif: 'ONVIF Camera',
  usb: 'USB Camera',
};

export function getHealthTone(score) {
  if (score >= 80) return 'text-emerald-600';
  if (score >= 50) return 'text-amber-600';
  return 'text-red-500';
}

export function formatLastSeen(iso) {
  if (!iso) return 'Never';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
