import { useWatch } from './useWatch';
import { watchApi } from '@/services/watch/watchApi';

export function useWatchFeed(options = {}) {
  return useWatch(watchApi.getFeed, options);
}

export default useWatchFeed;
