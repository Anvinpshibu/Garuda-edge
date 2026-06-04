import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import useDashboardStore from '../../store/useDashboardStore';

const DetectionAnalyticsChart = () => {
  const { detectionAnalytics } = useDashboardStore();

  return (
    <div className="bg-white p-8 rounded-2xl border border-[#E8E8E8] shadow-sm flex flex-col h-full">
      <h3 className="text-xl font-bold text-[#111827] mb-8">Detection Volume by Class</h3>
      
      <div className="w-full h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={detectionAnalytics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis 
              dataKey="name" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#9CA3AF', fontSize: 12 }}
            />
            <Tooltip 
              cursor={{ fill: '#F97316', fillOpacity: 0.05 }}
              contentStyle={{ borderRadius: '12px', border: '1px solid #E8E8E8', boxShadow: '0 4px 12px -2px rgb(0 0 0 / 0.05)' }}
            />
            <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: '20px' }} />
            <Bar dataKey="person" name="Person" fill="#F97316" radius={[4, 4, 0, 0]} barSize={20} />
            <Bar dataKey="vehicle" name="Vehicle" fill="#111827" radius={[4, 4, 0, 0]} barSize={20} />
            <Bar dataKey="forklift" name="Forklift" fill="#9CA3AF" radius={[4, 4, 0, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default DetectionAnalyticsChart;
