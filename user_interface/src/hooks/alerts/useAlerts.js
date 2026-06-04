import { useCallback, useEffect, useState } from 'react';
import { alertApi, normalizeAlert, normalizeIncident } from '@/services/alerts/alertApi';
import useAlertStore, { initAlertRealtime, teardownAlertRealtime } from '@/store/useAlertStore';

export function useAlertsHub() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const filters = useAlertStore((s) => s.filters);
  const setOverview = useAlertStore((s) => s.setOverview);
  const setAlerts = useAlertStore((s) => s.setAlerts);
  const setIncidents = useAlertStore((s) => s.setIncidents);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [overview, alertsData, incidentsData] = await Promise.all([
        alertApi.getOverview(),
        alertApi.listAlerts({
          search: filters.search || undefined,
          severity: filters.severity || undefined,
          status: filters.status || undefined,
          camera_id: filters.camera_id || undefined,
          limit: 100,
        }),
        alertApi.listIncidents({ limit: 50 }),
      ]);
      setOverview(overview);
      setAlerts((alertsData.alerts || []).map(normalizeAlert));
      setIncidents((incidentsData.incidents || []).map(normalizeIncident));
    } catch (err) {
      setError(err.message || 'Failed to load alerts');
    } finally {
      setLoading(false);
    }
  }, [filters, setOverview, setAlerts, setIncidents]);

  useEffect(() => {
    initAlertRealtime();
    return () => teardownAlertRealtime();
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { loading, error, refetch: fetchAll };
}
