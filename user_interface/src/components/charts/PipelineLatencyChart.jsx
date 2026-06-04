import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { TrendingUp, Clock, Zap } from 'lucide-react';
import useDashboardStore from '../../store/useDashboardStore';

const PipelineLatencyChart = () => {
  const { latencyData } = useDashboardStore();

  const colorMap = {
    'Inference': 'url(#orangeGradient)',
    'Pre-processing': 'url(#cyanGradient)',
    'Post-processing': 'url(#violetGradient)',
    'NMS': 'url(#greenGradient)'
  };

  const getCardColor = (name) => {
    switch (name) {
      case 'Inference': return 'border-orange-100 hover:bg-orange-50/50';
      case 'Pre-processing': return 'border-cyan-100 hover:bg-cyan-50/50';
      case 'Post-processing': return 'border-violet-100 hover:bg-violet-50/50';
      case 'NMS': return 'border-green-100 hover:bg-green-50/50';
      default: return 'border-gray-100 hover:bg-gray-50';
    }
  };

  const getDotColor = (name) => {
    switch (name) {
      case 'Inference': return 'bg-orange-500';
      case 'Pre-processing': return 'bg-cyan-500';
      case 'Post-processing': return 'bg-violet-500';
      case 'NMS': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col h-full">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-[#111827]">Pipeline Latency</h3>
        <p className="text-sm text-gray-500">End-to-end execution delay</p>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center min-h-[450px]">
        <div className="w-full h-[260px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <defs>
                <linearGradient id="orangeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#fb923c" stopOpacity={0.7}/>
                </linearGradient>
                <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.7}/>
                </linearGradient>
                <linearGradient id="violetGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0.7}/>
                </linearGradient>
                <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.9}/>
                  <stop offset="95%" stopColor="#4ade80" stopOpacity={0.7}/>
                </linearGradient>
              </defs>
              <Pie
                data={latencyData}
                cx="50%"
                cy="50%"
                innerRadius={75}
                outerRadius={105}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
                cornerRadius={12}
                animationDuration={1500}
                animationBegin={0}
              >
                {latencyData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={colorMap[entry.name] || '#gray'} 
                    className="hover:opacity-80 transition-opacity cursor-pointer filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.1)]"
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-4xl font-black text-[#111827]">18ms</span>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">Avg Latency</span>
          </div>
        </div>

        <div className="w-full grid grid-cols-2 gap-3 mt-8">
          {latencyData.map((item) => (
            <div 
              key={item.name} 
              className={`p-3 rounded-2xl border bg-white transition-all duration-300 flex flex-col gap-1 ${getCardColor(item.name)}`}
            >
              <div className="flex items-center gap-2">
                <div className={`w-1.5 h-1.5 rounded-full ${getDotColor(item.name)}`} />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{item.name}</span>
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-sm font-black text-[#111827]">{item.value}%</span>
                <span className="text-[10px] font-bold text-gray-500">{(18 * item.value / 100).toFixed(0)}ms</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-gray-100 grid grid-cols-3 gap-2">
        <div className="flex flex-col items-center p-2 rounded-xl bg-gray-50/50">
          <TrendingUp className="w-4 h-4 text-orange-500 mb-1" />
          <span className="text-[9px] font-bold text-gray-400 uppercase">Peak</span>
          <span className="text-xs font-bold text-[#111827]">24ms</span>
        </div>
        <div className="flex flex-col items-center p-2 rounded-xl bg-gray-50/50">
          <Clock className="w-4 h-4 text-violet-500 mb-1" />
          <span className="text-[9px] font-bold text-gray-400 uppercase">Queue</span>
          <span className="text-xs font-bold text-[#111827]">2.4ms</span>
        </div>
        <div className="flex flex-col items-center p-2 rounded-xl bg-gray-50/50">
          <Zap className="w-4 h-4 text-cyan-500 mb-1" />
          <span className="text-[9px] font-bold text-gray-400 uppercase">Eff.</span>
          <span className="text-xs font-bold text-[#111827]">99.2%</span>
        </div>
      </div>
    </div>
  );
};

export default PipelineLatencyChart;
