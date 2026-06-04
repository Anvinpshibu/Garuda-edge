import React from 'react';
import { motion } from 'framer-motion';

const LiveStatusStrip = () => {
  return (
    <div className="bg-white px-6 py-4 rounded-2xl border border-[#E8E8E8] shadow-sm flex items-center justify-between">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-red-500 text-sm font-bold tracking-wider">LIVE</span>
        </div>
        
        <span className="text-[#6B7280] text-sm">Last Updated: 1s ago</span>

        <div className="flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full border border-green-100">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-green-700 text-xs font-bold">All Systems Nominal</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span className="text-[#111827] text-sm font-medium">NODE-01 • San Francisco DC</span>
        </div>
      </div>

      <div className="bg-gray-50 px-4 py-1.5 rounded-xl border border-[#E8E8E8]">
        <span className="text-[#6B7280] text-sm">Uptime: <span className="text-[#111827] font-bold">7d 0h 7m</span></span>
      </div>
    </div>
  );
};

export default LiveStatusStrip;
