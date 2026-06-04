import { useMemo } from 'react';
import { PageHeader, PageLoadingState } from '@/components/layout';
import { useLatest } from '@/hooks/useLatest';
import { mapWatchLogItem } from '@/services/watch/watchMappers';
import LogsViewer from '@/features/health/components/LogsViewer';

export default function LogsDashboard() {
  const watch = useLatest({ initialParams: { limit: 100 } });

  const logs = useMemo(
    () =>
      watch.items.map((item) => {
        const mapped = mapWatchLogItem(item);
        return {
          id: mapped.id,
          level: mapped.logLevel,
          message: mapped.message,
          timestamp: mapped.recordedAt,
          source: mapped.source || mapped.featureKey,
        };
      }),
    [watch.items]
  );

  if (watch.loading && !logs.length) {
    return <PageLoadingState message="Loading feature logs…" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Logs"
        description="Feature logs from GARUDA EDGE /api/watch/latest — fetched on demand."
      />
      <LogsViewer
        logs={logs}
        loading={watch.loading}
        onFilter={() => watch.refetch()}
      />
    </div>
  );
}
