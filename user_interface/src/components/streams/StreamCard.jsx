import React from 'react';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

const StreamCard = ({ location, url, fps, bitrate, latency, reconnects, status }) => {
  const statusStyles = {
    Healthy: 'bg-green-50 text-green-600 border-green-100',
    Warning: 'bg-orange-50 text-orange-600 border-orange-100',
    Error: 'bg-red-50 text-red-600 border-red-100'
  };

  const statusDot = {
    Healthy: 'bg-green-500',
    Warning: 'bg-orange-500',
    Error: 'bg-red-500'
  };

  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl border border-[#E8E8E8] shadow-sm overflow-hidden group transition-all duration-300"
    >
      {/* Video Preview Area */}
      <div className="relative aspect-video bg-[#0A0A0A] flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />
        
        {/* Play Icon */}
        <div className="w-14 h-14 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:scale-110 group-hover:bg-white/20 transition-all duration-300 cursor-pointer">
          <Play className="w-6 h-6 text-white fill-white ml-1" />
        </div>

        {/* Overlay Badges */}
        <div className="absolute top-4 left-4 flex gap-2">
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border ${statusStyles[status]} backdrop-blur-md`}>
            <div className={`w-1.5 h-1.5 rounded-full ${statusDot[status]} ${status === 'Error' ? 'animate-pulse' : ''}`} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{status}</span>
          </div>
          <div className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white text-[10px] font-bold uppercase tracking-wider">
            {fps} FPS
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-[#111827] mb-1">{location}</h3>
        <p className="text-xs text-[#9CA3AF] font-mono mb-6 truncate">{url}</p>

        <div className="grid grid-cols-3 gap-4 border-t border-[#F3F4F6] pt-5">
          <div>
            <p className="text-[10px] text-[#9CA3AF] uppercase font-bold tracking-wider mb-1">Bitrate</p>
            <p className="text-sm font-bold text-[#111827]">{bitrate}</p>
          </div>
          <div>
            <p className="text-[10px] text-[#9CA3AF] uppercase font-bold tracking-wider mb-1">Latency</p>
            <p className="text-sm font-bold text-[#111827]">{latency}</p>
          </div>
          <div>
            <p className="text-[10px] text-[#9CA3AF] uppercase font-bold tracking-wider mb-1">Reconnects</p>
            <p className="text-sm font-bold text-[#111827]">{reconnects}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default StreamCard;
