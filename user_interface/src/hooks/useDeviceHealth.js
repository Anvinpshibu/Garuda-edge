import { useWatch } from './useWatch';
import { watchApi } from '@/services/watch/watchApi';

export function useDeviceHealth(options = {}) {
  return useWatch(watchApi.getDeviceHealth, options);
}

export default useDeviceHealth;
