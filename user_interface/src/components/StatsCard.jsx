import React from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ title, value, subtext, icon: Icon, trend, trendValue, iconBg = 'orange' }) => {
  const iconStyles = {
    orange: 'orange-gradient-bg shadow-orange-500/10',
    black: 'bg-[#111827] shadow-black/5',
    red: 'bg-red-50 border border-red-100 shadow-red-500/5',
    softOrange: 'bg-orange-50 border border-orange-100 shadow-orange-500/5',
    blue: 'bg-blue-50 border border-blue-100 shadow-blue-500/5'
  };

  const iconColorStyles = {
    orange: 'text-white',
    black: 'text-white',
    red: 'text-red-500',
    softOrange: 'text-orange-500',
    blue: 'text-blue-500'
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.03)] group cursor-pointer relative overflow-hidden transition-all duration-300 hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)]"
    >
      <div className="flex justify-between items-start relative z-10">
        <div className="space-y-4">
          <p className="text-gray-400 font-black text-[11px] tracking-[0.05em] uppercase">{title}</p>
          <div className="space-y-1">
            <h3 className="text-3xl font-black text-[#111827] tracking-tighter">{value}</h3>
            <div className="flex items-center gap-2">
              {trend && (
                <div className={`flex items-center text-[12px] font-black ${
                  trend === 'up' ? 'text-emerald-500' : 'text-red-500'
                }`}>
                  <span className="text-[10px] mr-0.5">{trend === 'up' ? '▲' : '▼'}</span>
                  {trendValue}%
                </div>
              )}
              <span className="text-[12px] font-bold text-gray-300 tracking-tight">{subtext}</span>
            </div>
          </div>
        </div>
        
        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 relative overflow-hidden ${iconStyles[iconBg]}`}>
          <Icon className={`w-5 h-5 relative z-10 ${iconColorStyles[iconBg]}`} />
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>

      </div>
    </motion.div>
  );
};



export default StatsCard;
