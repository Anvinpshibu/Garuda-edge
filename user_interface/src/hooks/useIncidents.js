import { useWatch } from './useWatch';
import { watchApi } from '@/services/watch/watchApi';

export function useIncidents(options = {}) {
  return useWatch(watchApi.getIncidents, options);
}

export default useIncidents;
