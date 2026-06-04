import useMonitoringStore from '@/store/useMonitoringStore';
import { getGridClass, getMaxCameras } from '@/features/monitoring/constants';
import StreamCard from './StreamCard';

export default function CameraWallGrid({ onFocus, onFullscreen, onDiagnostics, onSnapshot, onPlayback, canManage }) {
  const layoutMode = useMonitoringStore((s) => s.layoutMode);
  const customLayout = useMonitoringStore((s) => s.customLayout);
  const slotCameraIds = useMonitoringStore((s) => s.slotCameraIds);
  const streams = useMonitoringStore((s) => s.streams);
  const focusCameraId = useMonitoringStore((s) => s.focusCameraId);

  const maxSlots = getMaxCameras(layoutMode, customLayout);
  const gridClass = getGridClass(layoutMode, customLayout);
  const streamMap = Object.fromEntries(streams.map((s) => [s.cameraId, s]));

  const slots = Array.from({ length: maxSlots }, (_, i) => slotCameraIds[i] || null);

  return (
    <div className={`grid ${gridClass} gap-2 auto-rows-fr`}>
      {slots.map((cameraId, index) => {
        const stream = cameraId ? streamMap[cameraId] : null;
        return (
          <div key={`slot-${index}`} className="min-h-0">
            {stream ? (
              <StreamCard
                stream={stream}
                isFocused={focusCameraId === stream.cameraId}
                onFocus={onFocus}
                onFullscreen={onFullscreen}
                onDiagnostics={onDiagnostics}
                onSnapshot={onSnapshot}
                onPlayback={onPlayback}
                canManage={canManage}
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
    <div className="aspect-video rounded-lg border-2 border-dashed border-slate-800 bg-slate-950/50 flex items-center justify-center">
      <p className="text-xs text-slate-600 font-semibold">Slot {index + 1} — No camera</p>
    </div>
  );
}
