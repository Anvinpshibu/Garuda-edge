import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ArrowUp, ArrowDown } from 'lucide-react';

const networkData = [
  { time: '10:00', up: 45, down: 120 },
  { time: '10:05', up: 85, down: 150 },
  { time: '10:10', up: 65, down: 280 },
  { time: '10:15', up: 145, down: 298 },
  { time: '10:20', up: 120, down: 250 },
  { time: '10:25', up: 160, down: 210 },
  { time: '10:30', up: 145, down: 298 }
];

const NetworkIO = () => {
  return (
    <div className="bg-white/90 backdrop-blur-xl p-5 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-fit flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black text-[#111827] tracking-tight">Network I/O</h3>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-orange-50/50 border border-orange-100 p-2 rounded-xl flex items-center justify-center gap-1.5 transition-all hover:bg-orange-50">
          <ArrowUp className="w-3 h-3 text-orange-500" />
          <span className="text-[11px] font-black text-orange-600">145 Mbps</span>
        </div>
        <div className="bg-emerald-50/50 border border-emerald-100 p-2 rounded-xl flex items-center justify-center gap-1.5 transition-all hover:bg-emerald-50">
          <ArrowDown className="w-3 h-3 text-emerald-500" />
          <span className="text-[11px] font-black text-emerald-600">298 Mbps</span>
        </div>
        <div className="bg-gray-50 border border-gray-100 p-2 rounded-xl flex items-center justify-center gap-1.5">
          <span className="text-[10px] font-bold text-gray-400 tracking-tight">Lat: <span className="text-gray-700">18ms</span></span>
        </div>
        <div className="bg-gray-50 border border-gray-100 p-2 rounded-xl flex items-center justify-center gap-1.5">
          <span className="text-[10px] font-bold text-gray-400 tracking-tight">Loss: <span className="text-gray-700">1.0%</span></span>
        </div>
      </div>

      <div className="h-[180px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={networkData}>
            <defs>
              <linearGradient id="colorUp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorDown" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Tooltip 
              contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
              itemStyle={{ fontSize: '12px', fontWeight: 'bold' }}
            />
            <Area 
              type="monotone" 
              dataKey="up" 
              stroke="#f97316" 
              strokeWidth={2.5}
              fillOpacity={1} 
              fill="url(#colorUp)" 
              animationDuration={2000}
            />
            <Area 
              type="monotone" 
              dataKey="down" 
              stroke="#10b981" 
              strokeWidth={2.5}
              fillOpacity={1} 
              fill="url(#colorDown)" 
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default NetworkIO;
