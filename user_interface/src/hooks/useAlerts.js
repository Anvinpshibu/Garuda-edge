import { useWatch } from './useWatch';
import { watchApi } from '@/services/watch/watchApi';

export function useAlerts(options = {}) {
  return useWatch(watchApi.getAlerts, options);
}

export default useAlerts;
