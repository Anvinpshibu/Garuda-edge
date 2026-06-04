import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import useDashboardStore from '../../store/useDashboardStore';

const InfrastructureHistoryChart = () => {
  const { hardwareHistory } = useDashboardStore();

  return (
    <div className="bg-white p-6 rounded-2xl border border-[#E8E8E8] shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-lg font-bold text-[#111827]">Infrastructure History</h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-sm" />
            <span className="text-xs font-bold text-[#6B7280]">CPU</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-orange-500 rounded-sm" />
            <span className="text-xs font-bold text-[#6B7280]">GPU</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-sm" />
            <span className="text-xs font-bold text-[#6B7280]">RAM</span>
          </div>
        </div>
      </div>

      <div className="w-full h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={hardwareHistory}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis 
              dataKey="time" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              domain={[0, 100]}
            />
            <Tooltip 
              contentStyle={{ borderRadius: '12px', border: '1px solid #E8E8E8', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Line type="monotone" dataKey="cpu" stroke="#0EA5E9" strokeWidth={3} dot={false} animationDuration={2000} />
            <Line type="monotone" dataKey="gpu" stroke="#F97316" strokeWidth={3} dot={false} animationDuration={2000} />
            <Line type="monotone" dataKey="ram" stroke="#22C55E" strokeWidth={3} dot={false} animationDuration={2000} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default InfrastructureHistoryChart;
