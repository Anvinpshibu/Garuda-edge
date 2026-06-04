import React from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

const RuntimeEngineCard = ({ name, version, memory, jobs, status }) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white p-8 rounded-2xl border border-[#E8E8E8] shadow-sm relative group overflow-hidden"
    >
      <div className="flex justify-between items-start mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <Zap className="w-8 h-8 text-orange-500 fill-orange-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#111827]">{name}</h3>
            <p className="text-sm text-slate-500">{version}</p>
          </div>
        </div>
        <div className="bg-green-100 px-3 py-1 rounded-full border border-green-200 shadow-sm">
          <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">{status}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 p-4 rounded-xl border border-[#F3F4F6]">
          <p className="text-xs text-orange-500 uppercase font-semibold tracking-wide mb-1">Allocated Memory</p>
          <p className="text-lg font-bold text-slate-900">{memory}</p>
        </div>
        <div className="bg-gray-50 p-4 rounded-xl border border-[#F3F4F6]">
          <p className="text-xs text-cyan-500 uppercase font-semibold tracking-wide mb-1">Active Jobs</p>
          <p className="text-lg font-bold text-slate-900">{jobs}</p>
        </div>
      </div>

      {/* Background glow */}
      <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />
    </motion.div>
  );
};

export default RuntimeEngineCard;
