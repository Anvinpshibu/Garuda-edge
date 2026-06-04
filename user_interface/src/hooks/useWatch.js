import { useCallback, useEffect, useRef, useState } from 'react';

export function useWatch(fetcher, { enabled = true, initialParams = {} } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);
  const [params, setParams] = useState({
    page: 1,
    limit: 20,
    ...initialParams,
  });

  const paramsRef = useRef(params);
  paramsRef.current = params;

  const fetchData = useCallback(
    async (override = {}, options = {}) => {
      if (!enabled) return null;

      const silent = options.silent === true;
      if (!silent) {
        setLoading(true);
      }
      setError(null);

      const merged = { ...paramsRef.current, ...override };
      if (Object.keys(override).length) {
        setParams(merged);
      }

      try {
        const result = await fetcher(merged);
        setData(result);
        return result;
      } catch (err) {
        const message = err.response?.data?.error?.message || err.message || 'Failed to load watch data';
        console.error('[useWatch]', message, err);
        if (!silent) {
          setError(message);
        }
        setData({ items: [], pagination: null, summary: null });
        return { items: [], pagination: null, summary: null };
      } finally {
        if (!silent) {
          setLoading(false);
        }
      }
    },
    [enabled, fetcher]
  );

  useEffect(() => {
    if (enabled) {
      fetchData();
    }
  }, [
    enabled,
    fetchData,
    params.page,
    params.limit,
    params.feature_key,
    params.start_date,
    params.end_date,
    params.log_level,
    params.camera_id,
  ]);

  const setPage = useCallback((page) => {
    setParams((current) => ({ ...current, page }));
  }, []);

  const setLimit = useCallback((limit) => {
    setParams((current) => ({ ...current, limit, page: 1 }));
  }, []);

  const updateFilters = useCallback((filters) => {
    setParams((current) => ({ ...current, ...filters, page: 1 }));
  }, []);

  return {
    data,
    items: data?.items ?? [],
    pagination: data?.pagination ?? null,
    summary: data?.summary ?? null,
    loading,
    error,
    params,
    setParams,
    setPage,
    setLimit,
    updateFilters,
    refetch: (options) => fetchData({}, options),
  };
}

export default useWatch;
