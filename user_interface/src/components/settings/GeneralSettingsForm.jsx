import React from 'react';
import { useSettingsContext } from '@/providers/SettingsProvider';
import { motion } from 'framer-motion';

const GeneralSettingsForm = () => {
  const { settings, updateSettings } = useSettingsContext();

  const fields = [
    { label: 'Device Name', key: 'deviceName', type: 'text' },
    { label: 'Edge Node ID', key: 'edgeNodeId', type: 'text' },
    { label: 'Organization Name', key: 'orgName', type: 'text' },
    { label: 'Device Location', key: 'location', type: 'text' },
    { label: 'Timezone', key: 'timezone', type: 'text' },
    { label: 'Data Retention (Days)', key: 'retentionPeriod', type: 'number' },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-gray-100 shadow-sm">
        <h3 className="text-xl font-bold text-[#111827] mb-8">General Information</h3>
        
        <div className="grid grid-cols-2 gap-8">
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <label className="text-xs font-black text-gray-400 uppercase tracking-widest">{field.label}</label>
              <input 
                type={field.type} 
                value={settings[field.key]}
                onChange={(e) => updateSettings(field.key, field.type === 'number' ? parseInt(e.target.value) : e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-semibold"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
        <h3 className="text-xl font-bold text-[#111827] mb-6">Device Synchronization</h3>
        
        <div className="py-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[#111827]">Auto Sync Time</p>
            <p className="text-xs text-[#6B7280] mt-1">Automatically synchronize system clock with NTP server</p>
          </div>
          <button 
            onClick={() => updateSettings('autoSyncTime', !settings.autoSyncTime)}
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
              settings.autoSyncTime ? 'bg-orange-500 shadow-lg shadow-orange-500/30' : 'bg-gray-200'
            }`}
          >
            <motion.div 
              animate={{ x: settings.autoSyncTime ? 24 : 0 }}
              className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm"
            />
          </button>
        </div>

        <div className="py-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-[#111827]">Telemetry Collection</p>
            <p className="text-xs text-[#6B7280] mt-1">Send anonymous usage data to help improve Garuda AI</p>
          </div>
          <button 
            onClick={() => updateSettings('telemetryEnabled', !settings.telemetryEnabled)}
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
              settings.telemetryEnabled ? 'bg-orange-500 shadow-lg shadow-orange-500/30' : 'bg-gray-200'
            }`}
          >
            <motion.div 
              animate={{ x: settings.telemetryEnabled ? 24 : 0 }}
              className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm"
            />
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeneralSettingsForm;
