import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Zap, Activity, Clock } from 'lucide-react';

const EdgeNodeCard = ({ name, ip, status, gpuTemp, streams, models, fps, cpuLoad, uptime, tags }) => {
  const isOnline  = status === 'ONLINE';
  const isWarning = status === 'WARNING';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="bg-white/90 backdrop-blur-xl p-5 rounded-2xl border border-gray-200
                 shadow-[0_8px_30px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)]
                 h-full flex flex-col transition-shadow duration-300"
    >
      {/* ── Header ── */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full shrink-0 animate-pulse
                ${isOnline  ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]'  : ''}
                ${isWarning ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]'   : ''}
                ${!isOnline && !isWarning ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : ''}`}
            />
            <h3 className="text-sm font-black text-[#111827] tracking-tight">{name}</h3>
          </div>
          <p className="text-[10px] text-gray-400 font-bold pl-4">{ip}</p>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border
            ${isOnline  ? 'bg-emerald-50  text-emerald-600  border-emerald-100'  : ''}
            ${isWarning ? 'bg-orange-50   text-orange-600   border-orange-100'   : ''}
            ${!isOnline && !isWarning ? 'bg-red-50 text-red-600 border-red-100'  : ''}`}
        >
          {status}
        </span>
      </div>

      {/* ── Metrics 2×2 ── */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        {[
          { label: 'GPU Temp',  value: gpuTemp,  extra: '',           color: 'text-[#111827]' },
          { label: 'Streams',   value: streams,  extra: ' Active',    color: 'text-[#111827]' },
          { label: 'Models',    value: models,   extra: ' Deployed',  color: 'text-[#111827]' },
          {
            label: 'Inference',
            value: `${fps}`,
            extra: ' FPS',
            color: fps > 40 ? 'text-emerald-500' : fps > 25 ? 'text-blue-500' : 'text-orange-500'
          }
        ].map(({ label, value, extra, color }) => (
          <div key={label} className="bg-gray-50 p-2.5 rounded-xl border border-gray-100 hover:bg-white hover:border-gray-200 transition-colors">
            <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-sm font-black tabular-nums ${color}`}>
              {value}<span className="text-[9px] text-gray-400 font-bold">{extra}</span>
            </p>
          </div>
        ))}
      </div>

      {/* ── CPU Load Bar ── */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <div className="flex items-center gap-1">
            <Cpu className="w-3 h-3 text-gray-400" />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-tight">
              CPU Load: {cpuLoad}%
            </span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-gray-400" />
            <span className="text-[10px] font-bold text-gray-400">Up: {uptime}</span>
          </div>
        </div>
        <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-50">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${cpuLoad}%` }}
            transition={{ duration: 1.4, ease: 'circOut' }}
            className={`h-full rounded-full ${
              cpuLoad > 80
                ? 'bg-gradient-to-r from-orange-400 to-orange-600 shadow-[0_0_10px_rgba(249,115,22,0.3)]'
                : 'bg-gradient-to-r from-emerald-400 to-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.2)]'
            }`}
          />
        </div>
      </div>

      {/* ── Model Tags ── */}
      <div className="flex flex-wrap gap-1.5 mt-auto">
        {tags.map((tag, i) => (
          <span
            key={i}
            className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded-md
                       text-[8px] font-black uppercase tracking-widest
                       border border-gray-200 hover:bg-orange-50 hover:text-orange-600
                       hover:border-orange-100 transition-colors cursor-default"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

export default EdgeNodeCard;
