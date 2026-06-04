import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';

const CircularProgress = ({ percentage, colorClass }) => {
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-24 h-24 flex items-center justify-center">
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="48"
          cy="48"
          r={radius}
          stroke="#F3F4F6"
          strokeWidth="8"
          fill="transparent"
        />
        <motion.circle
          cx="48"
          cy="48"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="transparent"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className={colorClass}
        />
      </svg>
    </div>
  );
};

const HardwareMetricCard = ({ title, subtitle, value, unit, percentage, colorClass, chartData, chartColor, specs }) => {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-[#111827]">{title}</h3>
          <p className="text-xs text-[#6B7280]">{subtitle}</p>
        </div>
        <div className="w-2 h-2 bg-green-500 rounded-full" />
      </div>

      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[36px] font-bold text-[#111827]">{value}</span>
          <span className="text-xl font-semibold text-[#111827]">{unit}</span>
        </div>
        <CircularProgress percentage={percentage} colorClass={colorClass} />
      </div>

      <div className="h-12 w-full mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <Line 
              type="monotone" 
              dataKey="v" 
              stroke={chartColor} 
              strokeWidth={2} 
              dot={false} 
              animationDuration={2000}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-[#F3F4F6] pt-4">
        {specs.map((spec, i) => (
          <div key={i}>
            <p className="text-[10px] text-[#9CA3AF] uppercase font-bold tracking-wider">{spec.label}</p>
            <p className="text-xs font-semibold text-[#111827]">{spec.value}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default HardwareMetricCard;
