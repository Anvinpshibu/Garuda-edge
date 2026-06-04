import { useCallback, useEffect, useState } from 'react';

/**
 * Track document visibility — pause auto-refresh when tab is hidden.
 */
export function useVisibilityRefresh() {
  const [isVisible, setIsVisible] = useState(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'visible' : true
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;

    const onChange = () => {
      setIsVisible(document.visibilityState === 'visible');
    };

    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  return {
    isVisible,
    isHidden: !isVisible,
  };
}

export default useVisibilityRefresh;
