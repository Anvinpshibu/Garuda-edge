import React from 'react';
import { motion } from 'framer-motion';
import useDashboardStore from '../store/useDashboardStore';

const ModelThroughput = () => {
  const { throughputData } = useDashboardStore();

  const gradients = [
    'orange-gradient-bg',
    'cyan-gradient-bg',
    'purple-gradient-bg',
    'green-gradient-bg'
  ];

  const glows = [
    'rgba(249,115,22,0.2)',
    'rgba(6,182,212,0.2)',
    'rgba(139,92,246,0.2)',
    'rgba(16,185,129,0.2)'
  ];

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full flex flex-col">
      <div className="mb-8">
        <h3 className="text-xl font-black text-[#111827] tracking-tight">Model Throughput</h3>
        <p className="text-[12px] text-gray-400 font-medium">Inference speed performance (FPS)</p>
      </div>
      <div className="space-y-6 flex-1 flex flex-col justify-center pb-4">
        {throughputData.map((model, i) => (
          <div key={model.name} className="space-y-2 group">
            <div className="flex justify-between items-center px-1">
              <span className="text-[12px] font-black text-gray-400 uppercase tracking-widest">{model.name}</span>
              <span className="text-[13px] font-black text-[#111827]">{model.value} <span className="text-[10px] text-gray-400">FPS</span></span>
            </div>
            <div className="h-4 w-full bg-gray-50 rounded-full overflow-hidden relative border border-gray-100/50 p-[3px]">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(model.value / 120) * 100}%` }}
                transition={{ duration: 2, delay: i * 0.1, ease: "circOut" }}
                className={`h-full ${gradients[i % gradients.length]} rounded-full relative z-10 shadow-sm`}
                style={{ boxShadow: `0 0 10px ${glows[i % glows.length]}` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};



export default ModelThroughput;
