import useMonitoringStore from '@/store/useMonitoringStore';
import { getGridClass, getMaxCameras } from '@/features/monitoring/constants';
import StreamPlayerCard from './StreamPlayerCard';

export default function CameraGrid({
  streams = [],
  alertsByCamera = {},
  onFullscreen,
  onInvestigate,
  enableStreams = true,
}) {
  const layoutMode = useMonitoringStore((s) => s.layoutMode);
  const customLayout = useMonitoringStore((s) => s.customLayout);
  const slotCameraIds = useMonitoringStore((s) => s.slotCameraIds);

  const maxSlots = getMaxCameras(layoutMode, customLayout);
  const gridClass = getGridClass(layoutMode, customLayout);
  const streamMap = Object.fromEntries(streams.map((s) => [s.cameraId, s]));

  const slotIds = slotCameraIds.length
    ? slotCameraIds.slice(0, maxSlots)
    : streams.slice(0, maxSlots).map((s) => s.cameraId);

  const slots = Array.from({ length: maxSlots }, (_, i) => slotIds[i] || null);

  return (
    <div className={`grid ${gridClass} gap-3 auto-rows-fr`}>
      {slots.map((cameraId, index) => {
        const stream = cameraId ? streamMap[cameraId] : null;
        return (
          <div key={cameraId || `empty-${index}`} className="min-h-0">
            {stream ? (
              <StreamPlayerCard
                stream={stream}
                alertSummary={alertsByCamera[cameraId]}
                onFullscreen={onFullscreen}
                onInvestigate={onInvestigate}
                enableStream={enableStreams}
              />
            ) : (
              <EmptySlot index={index} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function EmptySlot({ index }) {
  return (
    <div className="aspect-video rounded-xl border-2 border-dashed border-slate-800 bg-slate-950/60 flex items-center justify-center">
      <p className="text-xs text-slate-600 font-semibold">Slot {index + 1} — No camera</p>
    </div>
  );
}
