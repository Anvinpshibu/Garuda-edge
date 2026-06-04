import React from 'react';
import { Settings, RotateCcw, Square, Activity, Zap, BarChart3 } from 'lucide-react';
import useDashboardStore from '../../store/useDashboardStore';

const InferenceJobsTable = () => {
  const { activeJobs } = useDashboardStore();

  const getModelBadgeStyle = (model) => {
    switch (model) {
      case 'YOLOv8-Nano':
        return 'bg-gradient-to-r from-orange-500 to-orange-600';
      case 'FaceNet':
        return 'bg-gradient-to-r from-cyan-500 to-cyan-600';
      case 'LPRNet':
        return 'bg-gradient-to-r from-violet-500 to-violet-600';
      default:
        return 'bg-gray-500';
    }
  };

  const getFPSColor = (fps) => {
    if (fps >= 25) return 'bg-orange-500';
    if (fps >= 20) return 'bg-violet-500';
    return 'bg-cyan-500';
  };

  return (
    <div className="bg-white/90 backdrop-blur-xl p-6 rounded-3xl border border-gray-200 shadow-[0_8px_30px_rgba(0,0,0,0.04)] flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-xl font-bold text-[#111827]">Active Inference Jobs</h3>
          <p className="text-sm text-gray-500">Real-time AI model execution status</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-100 rounded-full">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-xs font-semibold text-gray-600">LIVE</span>
          </div>
          <div className="px-3 py-1.5 bg-orange-50 text-orange-600 border border-orange-100 rounded-full text-xs font-bold uppercase tracking-wider">
            {activeJobs.length} Running Jobs
          </div>
        </div>
      </div>

      <div className="flex-1 min-h-[400px] overflow-x-hidden">
        {/* Enterprise Table */}
        <div className="w-full max-w-full">
          {/* Header */}
          <div className="grid grid-cols-[1.2fr_1.4fr_0.8fr_1.2fr_1fr_0.8fr] items-center h-[56px] px-4 bg-gray-50/80 border-b border-gray-100">
            <div className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Model</div>
            <div className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Camera Target</div>
            <div className="text-sm font-semibold text-slate-700 uppercase tracking-wide">FPS</div>
            <div className="text-sm font-semibold text-slate-700 uppercase tracking-wide">GPU Usage</div>
            <div className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Status</div>
            <div className="text-sm font-semibold text-slate-700 uppercase tracking-wide text-center">Actions</div>
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-gray-100">
            {activeJobs.map((job, i) => (
              <div 
                key={i} 
                className="grid grid-cols-[1.2fr_1.4fr_0.8fr_1.2fr_1fr_0.8fr] items-center h-[88px] px-4 hover:bg-orange-50/20 transition-colors duration-200"
              >
                {/* Model */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center justify-center min-w-[72px] h-[36px] px-2 rounded-full text-xs font-bold text-white shadow-sm ${getModelBadgeStyle(job.model)}`}>
                    {job.model}
                  </span>
                </div>

                {/* Camera Target */}
                <div className="flex flex-col leading-5">
                  <span className="text-sm font-semibold text-slate-700">{job.target}</span>
                  <span className="text-[10px] text-slate-400">Target ID: #{Math.floor(Math.random() * 1000)}</span>
                </div>

                {/* FPS */}
                <div className="flex flex-col justify-center gap-1.5">
                  <span className="text-sm font-semibold text-slate-900">{job.fps.toFixed(1)} <span className="text-[10px] text-slate-400 font-medium">FPS</span></span>
                  <div className="w-[70px] h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getFPSColor(job.fps)}`}
                      style={{ width: `${(job.fps / 40) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* GPU Usage */}
                <div className="flex flex-col justify-center gap-1.5 w-[90px]">
                  <span className="text-[10px] font-bold text-slate-700">{i === 0 ? '64%' : i === 1 ? '42%' : '51%'}</span>
                  <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full transition-all duration-1000"
                      style={{ width: i === 0 ? '64%' : i === 1 ? '42%' : '51%' }}
                    ></div>
                  </div>
                </div>

                {/* Status */}
                <div className="flex items-center justify-center">
                  <div className="inline-flex items-center justify-center h-[34px] px-4 rounded-full bg-green-100 text-green-700 border border-green-200 shadow-[0_0_10px_rgba(34,197,94,0.1)]">
                    <div className="w-1 h-1 rounded-full bg-green-500 mr-2 shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div>
                    <span className="text-sm font-bold uppercase tracking-wider">{job.status}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-center gap-3">
                  <button className="w-8 h-8 p-1.5 text-slate-500 hover:text-orange-500 hover:bg-orange-50 rounded-lg transition-all hover:shadow-[0_0_15px_rgba(249,115,22,0.15)] flex items-center justify-center">
                    <Settings className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 p-1.5 text-slate-500 hover:text-cyan-500 hover:bg-cyan-50 rounded-lg transition-all hover:shadow-[0_0_15px_rgba(6,182,212,0.15)] flex items-center justify-center">
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button className="w-8 h-8 p-1.5 text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all hover:shadow-[0_0_15px_rgba(239,68,68,0.15)] flex items-center justify-center">
                    <Square className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-5">
        <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 flex items-center gap-4 hover:border-orange-200 transition-colors h-[96px]">
          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Runtime</p>
            <p className="text-lg font-bold text-[#111827]">14d 2h</p>
          </div>
        </div>
        <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 flex items-center gap-4 hover:border-violet-200 transition-colors h-[96px]">
          <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-600">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Avg FPS</p>
            <p className="text-lg font-bold text-[#111827]">24.8</p>
          </div>
        </div>
        <div className="bg-gray-50/80 p-4 rounded-2xl border border-gray-100 flex items-center gap-4 hover:border-cyan-200 transition-colors h-[96px]">
          <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center text-cyan-600">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Active Streams</p>
            <p className="text-lg font-bold text-[#111827]">24 / 32</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InferenceJobsTable;
