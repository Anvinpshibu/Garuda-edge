import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Thermometer, Zap } from 'lucide-react';

const historyData = [
  { time: '1:00', gpu: 45, temp: 65, power: 80 },
  { time: '3:00', gpu: 52, temp: 68, power: 85 },
  { time: '5:00', gpu: 48, temp: 66, power: 82 },
  { time: '7:00', gpu: 65, temp: 72, power: 95 },
  { time: '9:00', gpu: 82, temp: 78, power: 110 },
  { time: '11:00', gpu: 88, temp: 82, power: 125 },
  { time: '13:00', gpu: 75, temp: 79, power: 115 },
  { time: '15:00', gpu: 92, temp: 85, power: 135 },
  { time: '17:00', gpu: 85, temp: 81, power: 120 },
  { time: '19:00', gpu: 78, temp: 77, power: 105 },
  { time: '21:00', gpu: 60, temp: 72, power: 90 },
  { time: '23:00', gpu: 55, temp: 69, power: 85 }
];

const MiniStat = ({ label, value, unit, icon: Icon, colorClass }) => (
  <div className="bg-gray-50 border border-gray-100 p-3 rounded-2xl flex items-center gap-3 transition-all hover:bg-white hover:shadow-sm cursor-default">
    <div className={`p-2 rounded-xl bg-white shadow-sm ${colorClass}`}>
      <Icon className="w-4 h-4" />
    </div>
    <div>
      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{label}</p>
      <p className="text-sm font-black text-[#111827]">{value}{unit}</p>
    </div>
  </div>
);

const InfrastructureHistory = () => {
  return (
    <div className="bg-white/90 backdrop-blur-xl p-5 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-fit flex flex-col">
      <div className="flex items-center justify-between mb-5">
        <div className="space-y-0.5">
          <h3 className="text-lg font-black text-[#111827] tracking-tight">Infrastructure History</h3>
          <p className="text-[11px] text-gray-400 font-medium">Historical infrastructure metrics and node stability</p>
        </div>
        <select className="bg-gray-50 border border-gray-100 rounded-lg px-3 py-1.5 text-[10px] font-black text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/10">
          <option>24H</option>
          <option>7D</option>
          <option>30D</option>
        </select>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
              dy={15}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
              dx={-10}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)' }}
              itemStyle={{ fontSize: '12px', fontWeight: '900' }}
            />
            <Line 
              type="monotone" 
              dataKey="gpu" 
              stroke="#f97316" 
              strokeWidth={3}
              dot={false}
              filter="url(#lineGlow)"
              animationDuration={2000}
            />
            <Line 
              type="monotone" 
              dataKey="temp" 
              stroke="#06b6d4" 
              strokeWidth={3}
              dot={false}
              filter="url(#lineGlow)"
              animationDuration={2500}
            />
            <Line 
              type="monotone" 
              dataKey="power" 
              stroke="#22c55e" 
              strokeWidth={3}
              dot={false}
              filter="url(#lineGlow)"
              animationDuration={3000}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-5">
        <MiniStat label="Avg GPU Load" value={74} unit="%" icon={Activity} colorClass="text-orange-500" />
        <MiniStat label="Avg Temp" value={82} unit="°C" icon={Thermometer} colorClass="text-cyan-500" />
        <MiniStat label="Avg Power" value={108} unit="W" icon={Zap} colorClass="text-emerald-500" />
      </div>
    </div>
  );
};

export default InfrastructureHistory;
