import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import useDashboardStore from '../../store/useDashboardStore';

const PowerThermalChart = () => {
  const { hardwareHistory, powerStatus } = useDashboardStore();

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-[#111827]">Power & Thermal</h3>
        <div className="bg-orange-50 px-3 py-1 rounded-lg border border-orange-100">
          <span className="text-orange-600 text-[10px] font-bold tracking-wider">{powerStatus.status}</span>
        </div>
      </div>
      <p className="text-xs text-[#6B7280] mb-8">Current: {powerStatus.current}W / {powerStatus.max}W TDP</p>

      <div className="w-full h-[320px]">
        <div className="flex justify-end mb-4 items-center gap-2">
          <div className="w-2 h-2 bg-orange-500 rounded-full" />
          <span className="text-[10px] font-bold text-[#6B7280]">Power (W)</span>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={hardwareHistory}>
            <defs>
              <linearGradient id="colorPower" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F97316" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#F97316" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 10 }}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 10 }}
              domain={[0, 400]}
              hide
            />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: '1px solid #E8E8E8' }}
            />
            <Area 
              type="monotone" 
              dataKey="power" 
              stroke="#F97316" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPower)" 
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PowerThermalChart;
