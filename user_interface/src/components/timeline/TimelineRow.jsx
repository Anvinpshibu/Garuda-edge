import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, TriangleAlert, Info, ShieldAlert } from 'lucide-react';

const TimelineRow = ({ category, level, message, timestamp, type }) => {
  const getIcon = () => {
    switch (level) {
      case 'CRITICAL': return <ShieldAlert className="w-5 h-5 text-red-600" />;
      case 'WARNING': return <TriangleAlert className="w-5 h-5 text-orange-500" />;
      case 'INFO': return <Info className="w-5 h-5 text-orange-600" />;
      default: return <AlertCircle className="w-5 h-5 text-[#6B7280]" />;
    }
  };

  const getBg = () => {
    switch (level) {
      case 'CRITICAL': return 'bg-red-50 border-red-100';
      case 'WARNING': return 'bg-orange-50 border-orange-100';
      case 'INFO': return 'bg-orange-50 border-orange-100';
      default: return 'bg-gray-50 border-gray-100';
    }
  };

  const getBadgeStyle = () => {
    switch (level) {
      case 'CRITICAL': return 'bg-red-600 text-white';
      case 'WARNING': return 'bg-amber-400 text-black';
      case 'INFO': return 'bg-orange-500 text-white';
      default: return 'bg-gray-400 text-white';
    }
  };

  return (
    <motion.div 
      whileHover={{ x: 5 }}
      className="flex items-center gap-6 py-6 px-4 group hover:bg-gray-50/50 transition-colors"
    >
      {/* Icon Section */}
      <div className={`w-12 h-12 rounded-full border flex items-center justify-center shrink-0 ${getBg()}`}>
        {getIcon()}
      </div>

      {/* Content Section */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <span className="text-sm font-bold text-[#111827]">{category}</span>
          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${getBadgeStyle()}`}>
            {level}
          </span>
        </div>
        <p className="text-[15px] text-[#6B7280] font-medium truncate">{message}</p>
      </div>

      {/* Timestamp */}
      <div className="text-right shrink-0">
        <span className="text-sm text-[#9CA3AF] font-medium">{timestamp}</span>
      </div>
    </motion.div>
  );
};

export default TimelineRow;
