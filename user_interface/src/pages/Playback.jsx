import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Play, AlertTriangle } from 'lucide-react';
import { useAlerts } from '@/hooks/useAlerts';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { mapWatchAlertItem } from '@/services/watch/watchMappers';
import { PageLoadingState } from '@/components/layout';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';
import { getApiBaseUrl } from '@/lib/edgeUrls';

const Playback = () => {
  const alertsWatch = useAlerts({ initialParams: { limit: 30, page: 1 } });
  const [selectedId, setSelectedId] = useState(null);

  const refresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.alerts,
    refreshKey: 'playback',
    onRefresh: ({ silent }) => alertsWatch.refetch({ silent }),
  });

  const clips = useMemo(() => {
    const items = Array.isArray(alertsWatch.items) ? alertsWatch.items : [];
    return items.map((item) => mapWatchAlertItem(item));
  }, [alertsWatch.items]);

  const selected = clips.find((c) => c.id === selectedId) || clips[0] || null;

  const streamUrl = selected?.storagePath
    ? `${getApiBaseUrl().replace(/\/api$/, '')}${selected.storagePath}`
    : null;

  if (alertsWatch.loading && !clips.length) {
    return <PageLoadingState message="Loading alert media for playback…" />;
  }

  const noRecordings = !alertsWatch.loading && clips.length === 0;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Playback Center</h1>
          <p className="text-slate-500 mt-1">Review recorded footage and event clips from alert media</p>
        </div>
        <div className="flex items-center gap-2">
          <AutoRefreshIndicator
            lastRefreshedAt={refresh.lastRefreshedAt}
            isPaused={refresh.isPaused}
            isRefreshing={refresh.isRefreshing}
            intervalMs={REFRESH_INTERVALS.alerts}
          />
          <button
            type="button"
            onClick={() => refresh.refreshNow({ silent: false })}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refresh.isRefreshing ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>
      </div>

      {noRecordings && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
          <p className="text-lg font-bold text-slate-900">No recordings available</p>
          <p className="text-sm text-slate-500 mt-2">
            Alert media clips will appear here when events are ingested with attached storage paths.
          </p>
          {alertsWatch.error && (
            <p className="text-xs text-amber-600 mt-3">API note: {alertsWatch.error}</p>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-gradient-to-br from-slate-950 via-black to-slate-900 rounded-2xl aspect-video relative flex items-center justify-center overflow-hidden shadow-[0_10px_40px_rgba(249,115,22,0.12)] border border-orange-500/10">
            {selected?.mediaType === 'clip' && streamUrl ? (
              <video
                key={selected.id}
                src={streamUrl}
                controls
                className="w-full h-full object-contain"
                crossOrigin="anonymous"
              />
            ) : (
              <div className="text-center p-8">
                <div className="w-20 h-20 rounded-full bg-orange-500/15 backdrop-blur-xl border border-orange-400/20 flex items-center justify-center mx-auto mb-4">
                  <Play className="w-8 h-8 text-orange-400 fill-orange-400 ml-1" />
                </div>
                <p className="text-orange-200/80 text-sm font-semibold">{selected?.title || 'Select an event clip'}</p>
                <p className="text-slate-400 text-xs mt-2">
                  {selected?.storagePath ? 'Media path registered — stream gateway may be required' : 'No media attached to this alert'}
                </p>
              </div>
            )}
            {selected && (
              <div className="absolute top-4 left-4 bg-black/60 backdrop-blur px-3 py-1.5 rounded-lg text-xs text-white font-mono">
                {selected.cameraName} · {selected.severity}
              </div>
            )}
          </div>

          <div className="bg-white p-4 rounded-2xl border border-gray-100">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Timeline</h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {clips.slice(0, 12).map((clip) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => setSelectedId(clip.id)}
                  className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    (selected?.id === clip.id)
                      ? 'border-orange-300 bg-orange-50 text-orange-700'
                      : 'border-gray-100 bg-gray-50 text-gray-600 hover:border-orange-200'
                  }`}
                >
                  {clip.triggeredAt ? new Date(clip.triggeredAt).toLocaleTimeString() : '—'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4 max-h-[640px]">
            <h3 className="text-xl font-bold text-slate-900">Event Clips</h3>
            <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar pr-1">
              {Array.isArray(clips) && clips.map((clip) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => setSelectedId(clip.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    selected?.id === clip.id
                      ? 'border-orange-300 bg-orange-50/60'
                      : 'border-gray-100 hover:border-orange-200 hover:bg-orange-50/30'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-sm font-bold text-slate-900">{clip.title}</span>
                    <AlertTriangle className={`w-4 h-4 shrink-0 ${
                      clip.severity === 'critical' ? 'text-red-500' : 'text-orange-500'
                    }`} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{clip.cameraName || clip.location || '—'}</p>
                  <p className="text-[11px] text-slate-400 mt-2">
                    {clip.triggeredAt ? new Date(clip.triggeredAt).toLocaleString() : '—'}
                  </p>
                </button>
              ))}
              {clips.length === 0 && (
                <p className="text-center py-8 text-xs text-slate-400">No alert media — data from /api/watch/alerts</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Playback;
