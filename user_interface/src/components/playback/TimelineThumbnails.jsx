import React from 'react';
import { motion } from 'framer-motion';
import useDashboardStore from '../../store/useDashboardStore';

const TimelineThumbnails = () => {
  const { timelineThumbnails } = useDashboardStore();

  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
        {timelineThumbnails.map((thumb, i) => {
          const getAccentClasses = (index) => {
            const accents = [
              { border: 'border-orange-200 hover:border-orange-300', gradient: 'from-orange-50/20', indicator: 'bg-orange-500' },
              { border: 'border-cyan-200 hover:border-cyan-300', gradient: 'from-cyan-50/20', indicator: 'bg-cyan-500' },
              { border: 'border-purple-200 hover:border-purple-300', gradient: 'from-purple-50/20', indicator: 'bg-purple-500' }
            ];
            return accents[index % accents.length];
          };
          
          const accentClasses = getAccentClasses(i);
          const isSelected = i === 1; // Example: second card is selected
          
          return (
            <div key={i} className="flex flex-col gap-2 shrink-0">
              <div className={`w-40 h-24 bg-gradient-to-br from-slate-100 to-white rounded-xl border ${isSelected ? 'border-orange-400 shadow-orange-200/40' : accentClasses.border} transition-all duration-200 cursor-pointer group relative overflow-hidden`}>
                {/* Thumbnail gradient placeholder */}
                <div className={`absolute inset-0 bg-gradient-to-br ${accentClasses.gradient} to-transparent opacity-50`} />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                {/* Event indicator */}
                <div className={`absolute top-2 right-2 w-2 h-2 ${accentClasses.indicator} rounded-full opacity-80`} />
              </div>
              <span className="text-[11px] font-bold text-slate-400 text-center tracking-wider">{thumb.time}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TimelineThumbnails;
