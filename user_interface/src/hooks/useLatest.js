import { useWatch } from './useWatch';
import { watchApi } from '@/services/watch/watchApi';

export function useLatest(options = {}) {
  return useWatch(watchApi.getLatest, options);
}

export default useLatest;
