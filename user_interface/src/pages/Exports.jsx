import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileJson, FileSpreadsheet } from 'lucide-react';
import { toast } from 'sonner';
import ExportOptionCard from '../components/exports/ExportOptionCard';
import { watchApi } from '@/services/watch/watchApi';
import { downloadCsv, downloadJson } from '@/utils/exportDownload';
import { mapWatchAlertItem, mapWatchLogItem } from '@/services/watch/watchMappers';
import AutoRefreshIndicator from '@/features/watch/components/AutoRefreshIndicator';
import { useAutoRefresh, REFRESH_INTERVALS } from '@/hooks/realtime';

const EXPORT_CATEGORIES = [
  {
    id: 'alerts',
    title: 'Alerts Export',
    description: 'Alert media records from /api/watch/alerts',
    fetch: () => watchApi.getAlerts({ limit: 500, page: 1 }),
    map: (items) => items.map((i) => mapWatchAlertItem(i)),
    columns: [
      { key: 'id', label: 'id' },
      { key: 'title', label: 'title' },
      { key: 'severity', label: 'severity' },
      { key: 'cameraName', label: 'camera' },
      { key: 'triggeredAt', label: 'triggered_at' },
    ],
  },
  {
    id: 'incidents',
    title: 'Incidents Export',
    description: 'Incident feature logs from /api/watch/incidents',
    fetch: () => watchApi.getIncidents({ limit: 500, page: 1 }),
    map: (items) => items.map((i) => mapWatchLogItem(i)),
    columns: [
      { key: 'id', label: 'id' },
      { key: 'title', label: 'title' },
      { key: 'severity', label: 'severity' },
      { key: 'recordedAt', label: 'recorded_at' },
    ],
  },
  {
    id: 'feed',
    title: 'Event Feed Export',
    description: 'Unified feed from /api/watch/feed',
    fetch: () => watchApi.getFeed({ limit: 500, page: 1 }),
    map: (items) => items.map((i) => mapWatchLogItem(i)),
    columns: [
      { key: 'id', label: 'id' },
      { key: 'featureKey', label: 'feature_key' },
      { key: 'message', label: 'message' },
      { key: 'recordedAt', label: 'recorded_at' },
    ],
  },
  {
    id: 'health',
    title: 'Device Health Export',
    description: 'Health telemetry from /api/watch/device-health',
    fetch: () => watchApi.getDeviceHealth({ limit: 500, page: 1 }),
    map: (items) => items.map((i) => mapWatchLogItem(i)),
    columns: [
      { key: 'id', label: 'id' },
      { key: 'logLevel', label: 'level' },
      { key: 'message', label: 'message' },
      { key: 'recordedAt', label: 'recorded_at' },
    ],
  },
];

const Exports = () => {
  const [recentExports, setRecentExports] = useState([]);
  const [exportingId, setExportingId] = useState(null);

  const refresh = useAutoRefresh({
    interval: REFRESH_INTERVALS.monitoring,
    refreshKey: 'exports-meta',
    onRefresh: () => {},
  });

  const runExport = async (category, format) => {
    setExportingId(`${category.id}-${format}`);
    try {
      const result = await category.fetch();
      const items = category.map(result.items || []);
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      const filename = `garuda-edge-${category.id}-${stamp}.${format}`;

      if (format === 'json') {
        downloadJson(filename, { exported_at: new Date().toISOString(), count: items.length, items });
      } else {
        downloadCsv(filename, items, category.columns);
      }

      setRecentExports((prev) => [
        { id: `${category.id}-${Date.now()}`, title: category.title, format: format.toUpperCase(), at: new Date().toLocaleString(), count: items.length },
        ...prev.slice(0, 9),
      ]);
      toast.success(`${category.title} exported (${items.length} records)`);
    } catch (err) {
      toast.error(err.message || 'Export failed');
    } finally {
      setExportingId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold text-[#111827]">Export Center</h1>
          <p className="text-[#6B7280] mt-1">Download live reports and data from watch APIs</p>
        </div>
        <AutoRefreshIndicator
          lastRefreshedAt={refresh.lastRefreshedAt}
          isPaused={refresh.isPaused}
          isRefreshing={false}
          intervalMs={REFRESH_INTERVALS.monitoring}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {EXPORT_CATEGORIES.map((category) => (
          <ExportOptionCard
            key={category.id}
            title={category.title}
            description={category.description}
            loading={exportingId?.startsWith(category.id)}
            onExportJson={() => runExport(category, 'json')}
            onExportCsv={() => runExport(category, 'csv')}
          />
        ))}
      </div>

      <div className="bg-white p-8 rounded-2xl border border-[#E8E8E8] shadow-sm">
        <h3 className="text-xl font-bold text-[#111827] mb-6">Recent Exports</h3>
        {recentExports.length === 0 ? (
          <div className="w-full h-48 border-2 border-dashed border-[#F3F4F6] rounded-2xl flex items-center justify-center bg-gray-50/30">
            <p className="text-[#9CA3AF] font-medium">No exports yet — use Configure Export on a category above</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentExports.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                <div className="flex items-center gap-3">
                  {item.format === 'JSON' ? (
                    <FileJson className="w-5 h-5 text-orange-500" />
                  ) : (
                    <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                  )}
                  <div>
                    <p className="text-sm font-bold text-gray-900">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.count} records · {item.at}</p>
                  </div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-full bg-orange-50 text-orange-600 border border-orange-100">
                  {item.format}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Exports;
