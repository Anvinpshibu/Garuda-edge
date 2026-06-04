import { useWatch } from './useWatch';
import { watchApi } from '@/services/watch/watchApi';

export function useCrowd(options = {}) {
  return useWatch(watchApi.getCrowd, options);
}

export default useCrowd;
