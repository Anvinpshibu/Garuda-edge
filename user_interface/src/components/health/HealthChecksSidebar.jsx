import React from 'react';
import { motion } from 'framer-motion';
import { Circle, Activity } from 'lucide-react';
import useDashboardStore from '../../store/useDashboardStore';

const HealthChecksSidebar = () => {
  const { healthChecks } = useDashboardStore();

  return (
    <div className="bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col h-full">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2 bg-orange-50 rounded-xl">
          <Activity className="w-5 h-5 text-orange-500" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">Health Checks</h3>
      </div>
      
      <div className="space-y-6 flex-1">
        {healthChecks.map((check, i) => (
          <motion.div 
            key={check.id}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-5 h-5 rounded-full bg-green-500 animate-pulse" />
                <div className="absolute inset-0 w-5 h-5 rounded-full bg-green-500 opacity-20 animate-ping" />
              </div>
              <span className="text-sm font-medium text-slate-800">{check.service}</span>
            </div>
            <span className="text-xs font-medium text-slate-500">{check.latency}</span>
          </motion.div>
        ))}
      </div>

      <div className="mt-auto pt-6 border-t border-gray-100">
        <div className="flex justify-between items-center mb-3">
          <span className="text-xs text-slate-500 font-medium">Last run</span>
          <span className="text-xs font-medium text-slate-700">2 mins ago</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-slate-500 font-medium">Overall Status</span>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-xs font-semibold text-green-600">Healthy</span>
          </div>
        </div>
      </div>
    </div>
  );
};


export default HealthChecksSidebar;
