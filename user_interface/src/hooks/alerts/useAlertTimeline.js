import { useCallback, useEffect, useState } from 'react';
import { alertWorkflowApi } from '@/services/alerts/alertWorkflowApi';

export function useAlertTimeline(alertId, { enabled = true } = {}) {
  const [timeline, setTimeline] = useState([]);
  const [notes, setNotes] = useState([]);
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTimeline = useCallback(async () => {
    if (!alertId || !enabled) return;
    setLoading(true);
    setError(null);
    try {
      const data = await alertWorkflowApi.getTimeline(alertId);
      setTimeline(data.timeline || []);
      setNotes(data.notes || []);
      setWorkflow(data.workflow || null);
    } catch (err) {
      setError(err.message || 'Failed to load timeline');
    } finally {
      setLoading(false);
    }
  }, [alertId, enabled]);

  useEffect(() => {
    fetchTimeline();
  }, [fetchTimeline]);

  return { timeline, notes, workflow, loading, error, refetch: fetchTimeline };
}

export default useAlertTimeline;
