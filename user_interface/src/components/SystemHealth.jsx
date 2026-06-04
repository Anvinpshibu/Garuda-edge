import React from 'react';
import { motion } from 'framer-motion';
import useDashboardStore from '../store/useDashboardStore';

const HealthBar = ({ label, value, gradientClass, glowColor }) => (
  <div className="space-y-3 group">
    <div className="flex justify-between items-end px-1">
      <div className="flex items-center gap-2">
        <span className="text-[13px] font-black text-[#111827] tracking-tight">{label}</span>
      </div>
      <span className="text-[13px] font-black text-[#111827]">{value}%</span>
    </div>
    <div className="h-2.5 w-full bg-gray-100 rounded-full overflow-hidden relative border border-gray-50">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 2, ease: "circOut" }}
        className={`h-full ${gradientClass} rounded-full relative z-10 shadow-[0_0_15px_rgba(0,0,0,0.1)]`}
        style={{ boxShadow: `0 0 12px ${glowColor}` }}
      />
    </div>
  </div>
);

const SystemHealth = () => {
  const { healthMetrics } = useDashboardStore();

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full flex flex-col">
      <div className="mb-8">
        <h3 className="text-xl font-black text-[#111827] tracking-tight">System Health</h3>
        <p className="text-[12px] text-gray-400 font-medium">Hardware resource utilization</p>
      </div>
      <div className="space-y-8 flex-1 flex flex-col justify-center pb-4">
        <HealthBar label="CPU" value={healthMetrics.cpu} gradientClass="cyan-gradient-bg" glowColor="rgba(6,182,212,0.3)" />
        <HealthBar label="GPU" value={healthMetrics.gpu} gradientClass="orange-gradient-bg" glowColor="rgba(249,115,22,0.3)" />
        <HealthBar label="RAM" value={healthMetrics.ram} gradientClass="green-gradient-bg" glowColor="rgba(16,185,129,0.3)" />
      </div>
    </div>
  );
};



export default SystemHealth;
