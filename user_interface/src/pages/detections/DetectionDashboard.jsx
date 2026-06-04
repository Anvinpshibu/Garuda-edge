import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { PageHeader, PageLoadingState, DashboardPanel } from '@/components/layout';
import { useLatest } from '@/hooks/useLatest';
import { mapWatchLogItem } from '@/services/watch/watchMappers';
import WatchFeedList from '@/features/watch/components/WatchFeedList';
import WatchPagination from '@/features/watch/components/WatchPagination';
import WatchFiltersBar from '@/features/watch/components/WatchFiltersBar';

export default function DetectionDashboard() {
  const watch = useLatest({
    initialParams: { limit: 20, feature_key: 'detection' },
  });

  const items = useMemo(() => {
    const list = Array.isArray(watch.items) ? watch.items : [];
    return list.map((item) => {
      const mapped = mapWatchLogItem(item);
      return {
        id: mapped.id,
        type: mapped.featureKey,
        featureKey: mapped.featureKey,
        title: mapped.title,
        message: mapped.message,
        payload: mapped.payload,
        eventAt: mapped.recordedAt,
      };
    });
  }, [watch.items]);

  if (watch.loading && !items.length) {
    return <PageLoadingState message="Loading detections from watch API…" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Detections"
        description="Detection events from GARUDA EDGE feature logs."
        actions={
          <button
            type="button"
            onClick={watch.refetch}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
        }
      />

      {watch.error && !items.length && !watch.loading && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Detections module initialized — API unavailable: {watch.error}
        </div>
      )}

      <WatchFiltersBar
        params={watch.params}
        loading={watch.loading}
        onChange={watch.updateFilters}
        onRefresh={watch.refetch}
      />

      <DashboardPanel title="Detection Events" description="From /api/watch/latest?feature_key=detection">
        <WatchFeedList
          items={items}
          emptyTitle="No detection events"
          emptyDescription="Ingest detection events via POST /api/edge/event with feature_key=detection."
        />
        <WatchPagination
          pagination={watch.pagination}
          onPageChange={watch.setPage}
          onLimitChange={watch.setLimit}
        />
      </DashboardPanel>
    </div>
  );
}
