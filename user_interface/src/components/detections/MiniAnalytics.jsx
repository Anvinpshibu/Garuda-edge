import React from 'react';
import { motion } from 'framer-motion';
import { Gauge, Activity, Radio, Cpu } from 'lucide-react';

const MiniAnalytics = () => {
  const analytics = [
    {
      icon: Gauge,
      label: 'Avg FPS',
      value: '28.5',
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-100'
    },
    {
      icon: Activity,
      label: 'Objects',
      value: '47',
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-100'
    },
    {
      icon: Radio,
      label: 'Stream Health',
      value: '98%',
      color: 'text-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-100'
    },
    {
      icon: Cpu,
      label: 'Active Models',
      value: '8',
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-100'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
      {analytics.map((item, index) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`bg-white/80 backdrop-blur-sm border ${item.borderColor} rounded-xl p-4 flex items-center gap-3 shadow-sm hover:shadow-md transition-shadow`}
          >
            <div className={`${item.bgColor} ${item.color} p-2 rounded-lg`}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{item.label}</span>
              <span className="text-lg font-bold text-gray-900">{item.value}</span>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default MiniAnalytics;
