import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import CriticalAlertBanner from '../components/alerts/CriticalAlertBanner';
import TimelineRow from '../components/timeline/TimelineRow';
import { useWatchFeed } from '@/hooks/useWatchFeed';
import { useIncidents } from '@/hooks/useIncidents';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';
import { mapWatchLogItem } from '@/services/watch/watchMappers';
import { PageLoadingState, PageErrorState } from '@/components/layout';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';

const tabs = ['All Events', 'System', 'Security', 'Deployments'];

function mapToTimelineEvent(item) {
  const mapped = mapWatchLogItem(item);
  const categoryMap = {
    'device-health': 'System',
    'device_health': 'System',
    incident: 'Security',
    incidents: 'Security',
    detection: 'Security',
    alert: 'Security',
    deployment: 'Deployments',
    model: 'Deployments',
  };
  const levelMap = {
    error: 'CRITICAL',
    warn: 'WARNING',
    info: 'INFO',
    debug: 'INFO',
  };

  return {
    id: mapped.id || mapped.logId,
    category: categoryMap[mapped.featureKey] || 'System',
    level: levelMap[mapped.logLevel] || 'INFO',
    message: mapped.message || mapped.title,
    timestamp: mapped.recordedAt ? new Date(mapped.recordedAt).toLocaleString() : '—',
    type: mapped.featureKey,
  };
}

const Timeline = () => {
  const feedWatch = useWatchFeed({ initialParams: { limit: 50, page: 1 } });
  const incidentsWatch = useIncidents({ initialParams: { limit: 20, page: 1 } });

  const refresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.monitoring,
    refreshKey: 'timeline',
    onRefresh: ({ silent }) => {
      feedWatch.refetch({ silent });
      incidentsWatch.refetch({ silent });
    },
  });

  const events = useMemo(() => {
    const feedEvents = feedWatch.items.map(mapToTimelineEvent);
    const incidentEvents = incidentsWatch.items.map((item) => {
      const mapped = mapWatchLogItem(item);
      return {
        id: `inc_${mapped.id}`,
        category: 'Security',
        level: mapped.logLevel === 'error' ? 'CRITICAL' : mapped.logLevel === 'warn' ? 'WARNING' : 'INFO',
        message: mapped.message || mapped.title,
        timestamp: mapped.recordedAt ? new Date(mapped.recordedAt).toLocaleString() : '—',
        type: 'incident',
      };
    });
    return [...feedEvents, ...incidentEvents].sort((a, b) => {
      const ta = new Date(a.timestamp).getTime() || 0;
      const tb = new Date(b.timestamp).getTime() || 0;
      return tb - ta;
    });
  }, [feedWatch.items, incidentsWatch.items]);

  const [activeTab, setActiveTab] = useState('All Events');

  const filteredEvents =
    activeTab === 'All Events'
      ? events
      : events.filter(
          (e) =>
            e.category.toLowerCase() === activeTab.toLowerCase() ||
            (activeTab === 'Deployments' && e.category === 'Deployments')
        );

  const loading = feedWatch.loading && !events.length;
  const err = feedWatch.error || incidentsWatch.error;

  if (loading) {
    return <PageLoadingState message="Loading event timeline from watch APIs…" />;
  }

  if (err && !events.length) {
    return (
      <PageErrorState
        title="Timeline unavailable"
        description={err}
        onRetry={() => refresh.refreshNow({ silent: false })}
      />
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-[#111827]">Event Timeline</h1>
          <p className="text-[#6B7280] mt-1">Live system, security, and operational events</p>
        </div>
        <div className="flex items-center gap-2">
          <AutoRefreshIndicator
            lastRefreshedAt={refresh.lastRefreshedAt}
            isPaused={refresh.isPaused}
            isRefreshing={refresh.isRefreshing}
            intervalMs={REFRESH_INTERVALS.monitoring}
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

      <CriticalAlertBanner />

      <div className="bg-white rounded-2xl border border-[#E8E8E8] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#F3F4F6] bg-gray-50/30">
          <div className="flex gap-2 p-1.5 bg-gray-100/50 rounded-xl w-fit flex-wrap">
            {tabs.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2 text-sm font-bold rounded-lg transition-all duration-300 relative ${
                    isActive ? 'text-[#111827]' : 'text-[#6B7280] hover:text-[#111827]'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-tab-bg"
                      className="absolute inset-0 bg-white shadow-sm rounded-lg border border-[#E8E8E8]"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-[#F3F4F6]">
          <AnimatePresence mode="popLayout">
            {filteredEvents.map((event) => (
              <TimelineRow key={event.id} {...event} />
            ))}
          </AnimatePresence>
          {filteredEvents.length === 0 && (
            <p className="text-center py-16 text-sm text-[#9CA3AF]">No events in this category yet</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Timeline;
