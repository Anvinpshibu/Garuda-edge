import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useDashboardStore from '../store/useDashboardStore';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white/95 backdrop-blur-xl p-4 rounded-2xl border border-orange-100 shadow-[0_10px_30px_rgba(249,115,22,0.08)] min-w-[140px]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full" />
          <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">{label}</p>
        </div>
        <p className="text-lg font-black text-slate-900">
          {payload[0].value.toLocaleString()} 
          <span className="text-[10px] ml-1 text-gray-400 font-bold">INF</span>
        </p>
      </div>
    );
  }
  return null;
};

const InferenceChart = () => {
  const { chartData } = useDashboardStore();

  return (
    <div className="bg-white pt-4 pr-4 pb-2 pl-2 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.04)] h-full flex flex-col group relative overflow-hidden">
      <div className="flex items-center justify-between mb-10 px-2 relative z-10">
        <div className="space-y-1">
          <h3 className="text-xl font-black text-slate-900 tracking-tight">Inferences Over Time</h3>
          <p className="text-[12px] text-slate-500 font-medium">Real-time model performance analytics</p>
        </div>
        <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-2xl border border-gray-100">
          <button className="px-4 py-1.5 bg-white shadow-sm rounded-lg text-[11px] font-bold text-slate-900 transition-all">24H</button>
          <button className="px-4 py-1.5 text-[11px] font-bold text-slate-400 hover:text-slate-900 transition-colors">7D</button>
        </div>
      </div>
      
      <div className="w-full flex-1 min-h-[350px] px-2 pl-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 20, right: 20, left: 35, bottom: 10 }}>
            <defs>
              <linearGradient id="inferenceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fb923c" stopOpacity={0.28} />
                <stop offset="50%" stopColor="#fdba74" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#fed7aa" stopOpacity={0.02} />
              </linearGradient>
              <filter id="subtleGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="0" stdDeviation="1.5" floodOpacity="0.14" floodColor="#f97316" />
              </filter>
            </defs>
            <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f8fafc" strokeWidth={1} />
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
              tickMargin={8}
              dy={15}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 500 }}
              tickMargin={8}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ stroke: '#e2e8f0', strokeWidth: 2, strokeOpacity: 0.5, strokeDasharray: '3 3' }}
              offset={12}
            />
            <Area 
              type="natural" 
              dataKey="value" 
              stroke="#f97316" 
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              fillOpacity={1} 
              fill="url(#inferenceGradient)" 
              filter="url(#subtleGlow)"
              animationDuration={1200}
              activeDot={{ 
                r: 4, 
                fill: '#f97316', 
                stroke: '#ffffff', 
                strokeWidth: 2,
                className: 'hover:animate-pulse'
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};



export default InferenceChart;
