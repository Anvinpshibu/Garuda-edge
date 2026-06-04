import React from 'react';
import { useSettingsContext } from '@/providers/SettingsProvider';
import { motion } from 'framer-motion';
import { Bell, Mail, MessageSquare, Send } from 'lucide-react';

const NotificationSettingsForm = () => {
  const { settings, updateSettings } = useSettingsContext();

  const ToggleRow = ({ title, description, icon: Icon, value, onToggle, color }) => (
    <div className="py-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-xl ${color} bg-opacity-10`}>
          <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
        </div>
        <div>
          <p className="text-sm font-bold text-[#111827]">{title}</p>
          <p className="text-xs text-[#6B7280] mt-1">{description}</p>
        </div>
      </div>
      <button 
        onClick={onToggle}
        className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
          value ? 'bg-orange-500 shadow-lg shadow-orange-500/30' : 'bg-gray-200'
        }`}
      >
        <motion.div 
          animate={{ x: value ? 24 : 0 }}
          className="absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-sm"
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
        <h3 className="text-xl font-bold text-[#111827] mb-6">Channels</h3>
        
        <ToggleRow 
          title="Email Notifications"
          description="Receive alerts and reports via email"
          icon={Mail}
          value={settings.emailEnabled}
          onToggle={() => updateSettings('emailEnabled', !settings.emailEnabled)}
          color="bg-blue-500"
        />

        {settings.emailEnabled && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pb-6 px-14"
          >
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Email Address</label>
              <input 
                type="email"
                value={settings.emailAddress}
                onChange={(e) => updateSettings('emailAddress', e.target.value)}
                className="w-full max-w-md bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 text-sm text-[#111827] focus:outline-none focus:border-orange-500 transition-all font-semibold"
              />
            </div>
          </motion.div>
        )}

        <ToggleRow 
          title="Slack Alerts"
          description="Push critical alerts to your Slack workspace"
          icon={MessageSquare}
          value={settings.slackEnabled}
          onToggle={() => updateSettings('slackEnabled', !settings.slackEnabled)}
          color="bg-purple-500"
        />

        <ToggleRow 
          title="Telegram Bot"
          description="Instant notifications via Telegram bot"
          icon={Send}
          value={settings.telegramEnabled}
          onToggle={() => updateSettings('telegramEnabled', !settings.telegramEnabled)}
          color="bg-sky-500"
        />
      </div>

      <div className="bg-white/90 backdrop-blur-xl p-8 rounded-2xl border border-gray-100 shadow-sm divide-y divide-gray-50">
        <h3 className="text-xl font-bold text-[#111827] mb-6">Alert Severity</h3>
        
        <ToggleRow 
          title="Critical Alerts"
          description="Immediate notification for system failures or security breaches"
          icon={Bell}
          value={settings.criticalAlerts}
          onToggle={() => updateSettings('criticalAlerts', !settings.criticalAlerts)}
          color="bg-red-500"
        />

        <ToggleRow 
          title="Warning Alerts"
          description="Notifications for performance degradation or low resources"
          icon={Bell}
          value={settings.warningAlerts}
          onToggle={() => updateSettings('warningAlerts', !settings.warningAlerts)}
          color="bg-orange-500"
        />

        <ToggleRow 
          title="Sound Alerts"
          description="Play a sound in the dashboard when a new alert arrives"
          icon={Bell}
          value={settings.soundAlerts}
          onToggle={() => updateSettings('soundAlerts', !settings.soundAlerts)}
          color="bg-emerald-500"
        />
      </div>

      <div className="flex justify-end">
        <button className="bg-gray-100 text-gray-600 px-6 py-2.5 rounded-xl font-bold text-xs hover:bg-gray-200 transition-all">
          Send Test Notification
        </button>
      </div>
    </div>
  );
};

export default NotificationSettingsForm;
