import useMonitoringStore from '@/store/useMonitoringStore';

export default function CameraSwitcher({ onSelect }) {
  const streams = useMonitoringStore((s) => s.streams);
  const slotCameraIds = useMonitoringStore((s) => s.slotCameraIds);
  const assignCameraToSlot = useMonitoringStore((s) => s.assignCameraToSlot);
  const filters = useMonitoringStore((s) => s.filters);

  const filtered = streams.filter((s) => {
    const q = (filters.search || '').toLowerCase();
    if (q && !s.cameraName?.toLowerCase().includes(q) && !s.location?.toLowerCase().includes(q)) return false;
    if (filters.groupId && s.groupId !== filters.groupId) return false;
    return true;
  });

  const handleAssign = (cameraId) => {
    const emptySlot = slotCameraIds.findIndex((id) => !id);
    const slot = emptySlot >= 0 ? emptySlot : 0;
    assignCameraToSlot(slot, cameraId);
    onSelect?.(cameraId);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-3">
      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Camera Switcher</h3>
      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar">
        {filtered.map((stream) => {
          const inWall = slotCameraIds.includes(stream.cameraId);
          return (
            <button
              key={stream.cameraId}
              type="button"
              onClick={() => handleAssign(stream.cameraId)}
              className={`px-2 py-1 text-[10px] font-semibold rounded-lg border cursor-pointer transition-colors ${
                inWall
                  ? 'bg-[#FF8A00]/20 border-[#FF8A00]/40 text-[#FF8A00]'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
            >
              {stream.cameraName}
            </button>
          );
        })}
      </div>
    </div>
  );
}
