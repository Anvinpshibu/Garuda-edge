import React from 'react';
import { useSettingsContext } from '@/providers/SettingsProvider';
import { motion } from 'framer-motion';
import { Settings, Bell, Key, Cpu } from 'lucide-react';

const SettingsTabs = () => {
  const { activeSettingsTab, setActiveSettingsTab } = useSettingsContext();
  
  const tabs = [
    { id: 'General', icon: Settings, label: 'General' },
    { id: 'Notifications', icon: Bell, label: 'Notifications' },
    { id: 'API Keys', icon: Key, label: 'API Keys' },
    { id: 'Runtime Config', icon: Cpu, label: 'Runtime Config' },
  ];

  return (
    <div className="w-64 space-y-2">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveSettingsTab(tab.id)}
          className={`relative w-full flex items-center gap-3 px-6 py-4 rounded-2xl transition-all duration-300 group ${
            activeSettingsTab === tab.id
              ? 'bg-white shadow-sm border border-gray-100 text-[#111827]'
              : 'text-[#6B7280] hover:bg-gray-100/50 hover:text-[#111827]'
          }`}
        >
          <div className={`p-2 rounded-xl transition-colors duration-300 ${
            activeSettingsTab === tab.id ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' : 'bg-gray-100 group-hover:bg-gray-200'
          }`}>
            <tab.icon className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold tracking-tight">{tab.label}</span>
          
          {activeSettingsTab === tab.id && (
            <motion.div 
              layoutId="activeTab"
              className="absolute left-0 w-1 h-6 bg-orange-500 rounded-r-full"
            />
          )}
        </button>
      ))}
    </div>
  );
};

export default SettingsTabs;
