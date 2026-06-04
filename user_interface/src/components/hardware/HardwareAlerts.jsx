import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, ShieldAlert, Info, X } from 'lucide-react';

const alertData = [
  {
    id: 1,
    type: 'Warning',
    message: 'GPU 1 temperature approaching throttle limit',
    time: '10:24:02',
    color: 'bg-orange-50 text-orange-700 border-orange-100',
    icon: AlertTriangle
  },
  {
    id: 2,
    type: 'Info',
    message: 'Nightly backup completed successfully',
    time: '09:15:00',
    color: 'bg-blue-50 text-blue-700 border-blue-100',
    icon: Info
  },
  {
    id: 3,
    type: 'Critical',
    message: 'Node-03 disconnected from cluster',
    time: '08:42:19',
    color: 'bg-red-50 text-red-700 border-red-100',
    icon: ShieldAlert
  },
  {
    id: 4,
    type: 'Warning',
    message: 'High latency detected on network interface',
    time: '08:12:05',
    color: 'bg-orange-50 text-orange-700 border-orange-100',
    icon: AlertTriangle
  }
];

const HardwareAlerts = () => {
  const [filter, setFilter] = useState('All');
  const [alerts, setAlerts] = useState(alertData);

  const removeAlert = (id) => {
    setAlerts(alerts.filter(a => a.id !== id));
  };

  const filteredAlerts = filter === 'All' 
    ? alerts 
    : alerts.filter(a => a.type === filter);

  return (
    <div className="bg-white/90 backdrop-blur-xl p-5 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-fit flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black text-[#111827] tracking-tight">Hardware Alerts</h3>
        <div className="flex gap-1.5">
          {['All', 'Critical', 'Warning', 'Info'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-full text-[10px] font-black transition-all ${
                filter === f 
                  ? 'orange-gradient-bg text-white shadow-lg shadow-orange-500/20' 
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="max-h-[320px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
        <AnimatePresence mode="popLayout">
          {filteredAlerts.map((alert) => (
            <motion.div
              key={alert.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 group transition-all hover:shadow-md ${alert.color}`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg bg-white/50`}>
                  <alert.icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-[12px] font-bold leading-tight">{alert.message}</p>
                  <p className="text-[10px] opacity-60 mt-0.5 font-medium">{alert.time}</p>
                </div>
              </div>
              <button 
                onClick={() => removeAlert(alert.id)}
                className="p-1 hover:bg-black/5 rounded-md transition-colors opacity-0 group-hover:opacity-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {filteredAlerts.length === 0 && (
          <div className="flex flex-col items-center justify-center text-gray-400 py-8">
            <Info className="w-6 h-6 mb-2 opacity-20" />
            <p className="text-xs font-medium">No alerts found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HardwareAlerts;
