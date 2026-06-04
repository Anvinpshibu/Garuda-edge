import React, { useState } from 'react';
import { motion } from 'framer-motion';
import useDashboardStore from '../../store/useDashboardStore';
import PlaybackHistory from './PlaybackHistory';

const EventClipsSidebar = () => {
  const { eventClips } = useDashboardStore();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-6 h-full">
      <h3 className="text-xl font-bold text-slate-900">Event Clips</h3>
      
      <div className="space-y-4 flex-1 overflow-y-auto custom-scrollbar pr-1">
        {eventClips.map((clip, index) => {
          const getEventStyle = (title) => {
            if (title.includes('Security Alert')) return { border: 'border-l-4 border-orange-500', title: 'text-orange-500' };
            if (title.includes('Motion Detected')) return { border: 'border-l-4 border-cyan-500', title: 'text-cyan-500' };
            if (title.includes('Vehicle')) return { border: 'border-l-4 border-purple-500', title: 'text-purple-500' };
            if (title.includes('Perimeter')) return { border: 'border-l-4 border-red-500', title: 'text-red-500' };
            return { border: 'border-l-4 border-gray-300', title: 'text-gray-600' };
          };
          
          const eventStyle = getEventStyle(clip.title);
          
          return (
            <motion.div 
              key={clip.id}
              whileHover={{ y: -3 }}
              className={`p-4 rounded-2xl bg-white border border-gray-100 hover:bg-orange-50/40 transition-all duration-200 cursor-pointer group hover:shadow-md ${eventStyle.border}`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className="flex flex-col gap-1">
                  <span className={`text-sm font-bold tracking-tight ${eventStyle.title}`}>{clip.title}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                    <span className="text-xs font-bold text-slate-700">{clip.location}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-slate-400">{clip.duration}</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">{clip.time}</p>
            </motion.div>
          );
        })}
      </div>

      <button 
        onClick={() => setIsHistoryOpen(true)}
        className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-2xl shadow-orange-500/20 transition-all duration-200"
      >
        View All History
      </button>
      
      {/* Playback History Panel */}
      <PlaybackHistory isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
    </div>
  );
};

export default EventClipsSidebar;
