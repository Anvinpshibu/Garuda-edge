import useMonitoringStore from '@/store/useMonitoringStore';
import { LAYOUT_MODES } from '@/features/monitoring/constants';

export default function GridLayoutSwitcher() {
  const layoutMode = useMonitoringStore((s) => s.layoutMode);
  const setLayoutMode = useMonitoringStore((s) => s.setLayoutMode);
  const streams = useMonitoringStore((s) => s.streams);
  const customLayout = useMonitoringStore((s) => s.customLayout);
  const initSlotsFromStreams = useMonitoringStore((s) => s.initSlotsFromStreams);

  const handleChange = (mode) => {
    setLayoutMode(mode);
    initSlotsFromStreams(streams, mode, customLayout);
  };

  return (
    <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-800 border border-slate-700">
      {Object.entries(LAYOUT_MODES).map(([key, { label }]) => (
        <button
          key={key}
          type="button"
          onClick={() => handleChange(key)}
          className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer transition-colors ${
            layoutMode === key ? 'bg-[#FF8A00] text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
