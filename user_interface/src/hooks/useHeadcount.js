import { useWatch } from './useWatch';
import { watchApi } from '@/services/watch/watchApi';

export function useHeadcount(options = {}) {
  return useWatch(watchApi.getHeadcount, options);
}

export default useHeadcount;
