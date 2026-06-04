import { useMemo } from 'react';
import { ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAlerts } from '@/hooks/useAlerts';
import { mapWatchAlertItem } from '@/services/watch/watchMappers';

const CriticalAlertBanner = () => {
  const alertsWatch = useAlerts({ initialParams: { limit: 50, page: 1 } });

  const criticalCount = useMemo(() => {
    return alertsWatch.items
      .map((item) => mapWatchAlertItem(item))
      .filter((a) => a.severity === 'critical' || a.featureLog?.logLevel === 'error').length;
  }, [alertsWatch.items]);

  if (criticalCount === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-red-50 border border-red-200 rounded-2xl p-6 mb-8 flex flex-col gap-4 relative overflow-hidden"
    >
      <div className="absolute inset-0 bg-red-100/30 animate-pulse pointer-events-none" />

      <div className="flex items-center gap-4 relative z-10">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center border border-red-200">
          <ShieldAlert className="w-6 h-6 text-red-600" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-red-900 tracking-tight">
            Critical System Alerts ({criticalCount})
          </h3>
        </div>
      </div>

      <p className="text-red-700 text-sm font-medium relative z-10">
        There are active critical events requiring immediate operator attention.
      </p>
    </motion.div>
  );
};

export default CriticalAlertBanner;
