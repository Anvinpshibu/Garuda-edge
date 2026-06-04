import React from 'react';
import { motion } from 'framer-motion';

const components = [
  { name: 'CPU Processor', status: 'Healthy', temp: '84.3°C', usage: 26, power: '65W', score: 94 },
  { name: 'GPU Accelerator', status: 'Warning', temp: '89.3°C', usage: 93, power: '128W', score: 78 },
  { name: 'System Memory', status: 'Healthy', temp: '42°C', usage: 66, power: '28W', score: 91 },
  { name: 'NVMe SSD', status: 'Healthy', temp: '38°C', usage: 42, power: '8W', score: 98 },
  { name: 'Cooling System', status: 'Healthy', temp: 'N/A', usage: 35, power: '12W', score: 95, customUsage: '3500 RPM' },
  { name: 'Network Adapter', status: 'Healthy', temp: '35°C', usage: 10, power: '5W', score: 99, customUsage: 'In: 298 / Out: 145 Mbps' }
];

const SystemComponentStatus = () => {
  return (
    <div className="bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] overflow-hidden">
      <h3 className="text-xl font-black text-[#111827] tracking-tight mb-6">System Component Status</h3>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-100">
              <th className="pb-4 text-[12px] font-black text-gray-400 uppercase tracking-widest">Component</th>
              <th className="pb-4 text-[12px] font-black text-gray-400 uppercase tracking-widest">Status</th>
              <th className="pb-4 text-[12px] font-black text-gray-400 uppercase tracking-widest">Temperature</th>
              <th className="pb-4 text-[12px] font-black text-gray-400 uppercase tracking-widest text-center">Usage</th>
              <th className="pb-4 text-[12px] font-black text-gray-400 uppercase tracking-widest">Power</th>
              <th className="pb-4 text-[12px] font-black text-gray-400 uppercase tracking-widest text-right">Health Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {components.map((comp, i) => (
              <tr key={i} className="group hover:bg-gray-50/50 transition-colors">
                <td className="py-4 font-bold text-[#111827] text-sm">{comp.name}</td>
                <td className="py-4">
                  <span className={`px-3 py-1 rounded-full text-[11px] font-black ${
                    comp.status === 'Healthy' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'
                  }`}>
                    {comp.status}
                  </span>
                </td>
                <td className="py-4 font-bold text-gray-600 text-[13px] tabular-nums">{comp.temp}</td>
                <td className="py-4 text-center">
                  <div className="flex flex-col gap-1.5 w-32 mx-auto">
                    <div className="flex justify-between text-[10px] font-black text-gray-400">
                      <span>{comp.customUsage || `${comp.usage}%`}</span>
                    </div>
                    <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${comp.usage}%` }}
                        transition={{ duration: 1.5, delay: i * 0.1 }}
                        className={`h-full rounded-full ${
                          comp.usage > 90 ? 'bg-orange-500' : 
                          comp.usage > 50 ? 'bg-blue-500' : 'bg-emerald-500'
                        }`}
                      />
                    </div>
                  </div>
                </td>
                <td className="py-4 font-bold text-gray-600 text-[13px] tabular-nums">{comp.power}</td>
                <td className="py-4 text-right font-black text-emerald-500 text-sm">{comp.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SystemComponentStatus;
