import React from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, Tooltip } from 'recharts';
import { AlertCircle, Thermometer, Zap, Wind } from 'lucide-react';

const radialData = (value, color) => [
  { value: value > 100 ? 100 : value, fill: color },
  { value: value > 100 ? 0 : 100 - value, fill: '#f1f5f9' }
];

const thermalData = [
  { name: '10:00', value: 72 },
  { name: '10:10', value: 78 },
  { name: '10:20', value: 85 },
  { name: '10:30', value: 82 },
  { name: '10:40', value: 89 },
  { name: '10:50', value: 84 },
  { name: '11:00', value: 82 }
];

const gaugeConfig = [
  { label: 'CPU Thermal',    value: 89,  unit: '°C', color: '#f97316', icon: Thermometer },
  { label: 'Power Draw',     value: 128, unit: 'W',  color: '#06b6d4', icon: Zap        },
  { label: 'Fan Efficiency', value: 92,  unit: '%',  color: '#22c55e', icon: Wind       }
];

const barConfig = [
  { label: 'GPU Core', value: 89, gradient: 'bg-gradient-to-r from-orange-400 to-orange-600', warn: false },
  { label: 'VRAM',     value: 92, gradient: 'bg-gradient-to-r from-orange-500 to-red-500',    warn: true  },
  { label: 'CPU',      value: 74, gradient: 'bg-gradient-to-r from-cyan-400 to-cyan-600',     warn: false },
  { label: 'Cooling',  value: 82, gradient: 'bg-gradient-to-r from-emerald-400 to-emerald-600', warn: false, unit: '%' }
];

const ThermalBar = ({ label, value, gradient, warn, unit = '°C' }) => (
  <div className="space-y-1.5">
    <div className="flex justify-between items-center">
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</span>
      <div className="flex items-center gap-1.5">
        {warn && (
          <div className="flex items-center gap-1 bg-orange-50 px-1.5 py-0.5 rounded-md border border-orange-100 animate-pulse">
            <AlertCircle className="w-2.5 h-2.5 text-orange-500" />
            <span className="text-[8px] font-black text-orange-600 uppercase">Warn</span>
          </div>
        )}
        <span className="text-[12px] font-black text-[#111827] tabular-nums">{value}{unit}</span>
      </div>
    </div>
    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden border border-gray-50">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 1.5, ease: 'circOut' }}
        className={`h-full ${gradient} rounded-full`}
        style={{ boxShadow: warn ? '0 0 10px rgba(249,115,22,0.3)' : '0 0 6px rgba(0,0,0,0.05)' }}
      />
    </div>
  </div>
);

const PowerThermal = () => {
  return (
    <div className="bg-white/90 backdrop-blur-xl p-5 rounded-2xl border border-gray-200
                    shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-base font-black text-[#111827] tracking-tight">Power &amp; Thermal</h3>
          <p className="text-[10px] text-gray-400 font-medium mt-0.5">Real-time thermal monitoring</p>
        </div>
        <div className="flex items-center gap-1.5 bg-orange-50 px-2.5 py-1 rounded-full border border-orange-100">
          <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
          <span className="text-[9px] font-black text-orange-600 uppercase tracking-widest">Live</span>
        </div>
      </div>

      {/* Radial Gauges */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        {gaugeConfig.map((item, i) => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="w-16 h-16 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={radialData(item.value, item.color)}
                    innerRadius={22}
                    outerRadius={28}
                    paddingAngle={0}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                    stroke="none"
                  >
                    <Cell fill={item.color} />
                    <Cell fill="#f1f5f9" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[12px] font-black text-[#111827] tabular-nums">{item.value}</span>
                <span className="text-[7px] font-bold text-gray-400 uppercase">{item.unit}</span>
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              <item.icon className="w-2.5 h-2.5 shrink-0" style={{ color: item.color }} />
              <span className="text-[8px] font-black text-gray-400 uppercase tracking-tight leading-tight text-center">
                {item.label}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Thermal Bars */}
      <div className="space-y-3 mb-5">
        {barConfig.map((bar, i) => (
          <ThermalBar key={i} {...bar} />
        ))}
      </div>

      {/* Thermal Trend Chart */}
      <div className="mt-auto">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Thermal Trend</span>
          <span className="text-[9px] font-bold text-gray-400">60 min</span>
        </div>
        <div className="h-12 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={thermalData}>
              <defs>
                <linearGradient id="thermalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#f97316" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip
                contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 8px 20px rgba(0,0,0,0.1)', fontSize: '10px' }}
                itemStyle={{ fontWeight: '700' }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#f97316"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#thermalGrad)"
                animationDuration={2000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default PowerThermal;
