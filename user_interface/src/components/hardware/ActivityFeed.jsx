import React from 'react';
import { motion } from 'framer-motion';

const activityData = [
  { time: '17:34:14', message: 'Edge node heartbeat received' },
  { time: '17:34:18', message: 'Stream RTSP-0X heartbeat OK' },
  { time: '17:34:22', message: 'Stream RTSP-0X heartbeat OK' },
  { time: '17:34:26', message: 'GPU utilization at stable threshold' },
  { time: '17:34:31', message: 'AI inference engine synchronized' },
  { time: '17:34:35', message: 'Network throughput optimized' },
  { time: '17:34:40', message: 'System maintenance check scheduled' },
  { time: '17:34:45', message: 'Cloud synchronization active' }
];

const ActivityFeed = () => {
  return (
    <div className="bg-white/90 backdrop-blur-xl p-5 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-fit flex flex-col">
      <div className="flex items-center justify-between mb-4 sticky top-0 bg-white/90 backdrop-blur-xl z-10">
        <h3 className="text-lg font-black text-[#111827] tracking-tight">Live Activity Feed</h3>
        <div className="flex items-center gap-1.5 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-100">
          <div className="w-1 h-1 bg-red-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]" />
          <span className="text-[9px] font-black text-red-500 tracking-widest uppercase">Live</span>
        </div>
      </div>

      <div className="max-h-[280px] overflow-y-auto pr-2 custom-scrollbar space-y-0.5">
        {activityData.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors group border-b border-gray-50 last:border-0"
          >
            <span className="text-[10px] font-bold text-gray-400 tabular-nums w-12 shrink-0">
              {item.time}
            </span>
            <div className="w-1 h-1 bg-blue-500 rounded-full shadow-[0_0_6px_rgba(59,130,246,0.3)] shrink-0" />
            <span className="text-[11px] font-bold text-gray-600 truncate group-hover:text-[#111827] transition-colors">
              {item.message}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ActivityFeed;
