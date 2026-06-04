import React from 'react';
import { useSettingsContext } from '@/providers/SettingsProvider';
import { motion } from 'framer-motion';
import { Cpu, Zap, Activity, Thermometer, ShieldCheck } from 'lucide-react';

const RuntimeConfigSettings = () => {
  const { settings, updateSettings } = useSettingsContext();

  const engines = ['TensorRT', 'ONNX Runtime', 'OpenVINO', 'PyTorch'];

  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-bold text-[#111827] mb-8">AI Engine Configuration</h3>
        
        <div className="space-y-8">
          <div className="space-y-3">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Default Runtime Engine</label>
            <div className="grid grid-cols-4 gap-3">
              {engines.map((engine) => (
                <button
                  key={engine}
                  onClick={() => updateSettings('runtimeEngine', engine)}
                  className={`px-4 py-3 rounded-xl text-xs font-bold border transition-all ${
                    settings.runtimeEngine === engine
                      ? 'orange-gradient-bg text-white border-transparent shadow-lg shadow-orange-500/30'
                      : 'bg-gray-50 text-gray-500 border-gray-100 hover:bg-white hover:border-gray-200'
                  }`}
                >
                  {engine}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-3 h-3" /> GPU Allocation
                </label>
                <span className="text-sm font-black text-[#111827]">{settings.gpuAllocation}%</span>
              </div>
              <input 
                type="range"
                min="0"
                max="100"
                value={settings.gpuAllocation}
                onChange={(e) => updateSettings('gpuAllocation', parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Cpu className="w-3 h-3" /> CPU Thread Limit
                </label>
                <span className="text-sm font-black text-[#111827]">{settings.cpuThreads} Threads</span>
              </div>
              <input 
                type="range"
                min="1"
                max="64"
                value={settings.cpuThreads}
                onChange={(e) => updateSettings('cpuThreads', parseInt(e.target.value))}
                className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-6 pt-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Batch Size</label>
              <select 
                value={settings.batchSize}
                onChange={(e) => updateSettings('batchSize', parseInt(e.target.value))}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm text-[#111827] font-semibold focus:outline-none focus:border-orange-500"
              >
                {[1, 2, 4, 8, 16, 32].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">FPS Cap</label>
              <input 
                type="number"
                value={settings.fpsCap}
                onChange={(e) => updateSettings('fpsCap', parseInt(e.target.value))}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm text-[#111827] font-semibold focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">RAM Limit (MB)</label>
              <input 
                type="number"
                value={settings.ramLimit}
                onChange={(e) => updateSettings('ramLimit', parseInt(e.target.value))}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm text-[#111827] font-semibold focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
        <h3 className="text-xl font-bold text-[#111827] mb-6">Optimization & Stability</h3>
        
        <div className="py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-xl bg-orange-500 bg-opacity-10">
              <ShieldCheck className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#111827]">GPU Acceleration</p>
              <p className="text-xs text-[#6B7280] mt-1">Utilize dedicated hardware for inference optimization</p>
            </div>
          </div>
          <button 
            onClick={() => updateSettings('gpuAcceleration', !settings.gpuAcceleration)}
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
              settings.gpuAcceleration ? 'bg-orange-500 shadow-lg shadow-orange-500/30' : 'bg-gray-200'
            }`}
          >
            <motion.div 
              animate={{ x: settings.gpuAcceleration ? 24 : 0 }}
              className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm"
            />
          </button>
        </div>

        <div className="py-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-xl bg-blue-500 bg-opacity-10">
              <Activity className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#111827]">Low Latency Mode</p>
              <p className="text-xs text-[#6B7280] mt-1">Prioritize inference speed over throughput</p>
            </div>
          </div>
          <button 
            onClick={() => updateSettings('lowLatencyMode', !settings.lowLatencyMode)}
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
              settings.lowLatencyMode ? 'bg-orange-500 shadow-lg shadow-orange-500/30' : 'bg-gray-200'
            }`}
          >
            <motion.div 
              animate={{ x: settings.lowLatencyMode ? 24 : 0 }}
              className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm"
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RuntimeConfigSettings;
