import React from 'react';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import useDashboardStore from '../../store/useDashboardStore';

const ResponseTimeChart = () => {
  const { responseTimesData } = useDashboardStore();

  const statsCards = [
    { label: 'Avg Response', value: '24ms', color: 'orange' },
    { label: 'Peak Latency', value: '145ms', color: 'red' },
    { label: 'Success Rate', value: '99.8%', color: 'green' },
    { label: 'Failed Requests', value: '3', color: 'gray' }
  ];

  const getStatColor = (color) => {
    const colors = {
      orange: 'text-orange-600',
      red: 'text-red-600', 
      green: 'text-green-600',
      gray: 'text-gray-600'
    };
    return colors[color] || colors.gray;
  };

  return (
    <div className="bg-white/90 backdrop-blur-xl p-8 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-bold text-slate-900">Service Response Times</h3>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-gray-500 font-medium">LIVE</span>
        </div>
      </div>
      
      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {statsCards.map((stat, index) => (
          <div key={index} className="bg-gray-50 rounded-2xl border border-gray-100 px-4 py-3">
            <p className="text-slate-500 uppercase text-xs font-medium mb-1">{stat.label}</p>
            <p className={`text-slate-900 font-bold text-lg ${getStatColor(stat.color)}`}>{stat.value}</p>
          </div>
        ))}
      </div>
      
      {/* Chart */}
      <div className="w-full h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={responseTimesData} margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
            <defs>
              <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.05}/>
              </linearGradient>
              <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.05}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" strokeWidth={1} />
            <XAxis 
              dataKey="time" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
              dy={15}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11, fontWeight: 500 }}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(8px)',
                border: '1px solid #e2e8f0',
                borderRadius: '12px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
                fontSize: '12px'
              }}
              labelStyle={{ fontWeight: 600, color: '#1e293b' }}
            />
            <Legend 
              verticalAlign="top" 
              align="right" 
              iconType="line" 
              wrapperStyle={{ paddingBottom: '20px' }}
              textStyle={{ fontSize: 12, fontWeight: 500, color: '#64748b' }}
            />
            <Area 
              type="monotone" 
              dataKey="api" 
              stroke="#f97316" 
              strokeWidth={3}
              fill="url(#orangeGradient)"
              animationBegin={0}
              animationDuration={1500}
              name="API Gateway"
            />
            <Area 
              type="monotone" 
              dataKey="db" 
              stroke="#06b6d4" 
              strokeWidth={3}
              fill="url(#cyanGradient)"
              animationBegin={300}
              animationDuration={1500}
              name="Database"
            />
            <Area 
              type="monotone" 
              dataKey="proxy" 
              stroke="#10b981" 
              strokeWidth={3}
              fill="url(#cyanGradient)"
              animationBegin={600}
              animationDuration={1500}
              name="RTSP Proxy"
            />
            <Area 
              type="monotone" 
              dataKey="inference" 
              stroke="#8b5cf6" 
              strokeWidth={3}
              fill="url(#orangeGradient)"
              animationBegin={900}
              animationDuration={1500}
              name="Inference Engine"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};



export default ResponseTimeChart;
