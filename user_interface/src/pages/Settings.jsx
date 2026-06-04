import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SettingsProvider, useSettingsContext } from '@/providers/SettingsProvider';
import SettingsTabs from '../components/settings/SettingsTabs';
import GeneralSettingsForm from '../components/settings/GeneralSettingsForm';
import NotificationSettingsForm from '../components/settings/NotificationSettingsForm';
import APIKeySettings from '../components/settings/APIKeySettings';
import RuntimeConfigSettings from '../components/settings/RuntimeConfigSettings';
import { Save, RotateCcw, CheckCircle2, RefreshCw } from 'lucide-react';
import { PermissionGate } from '@/components/rbac/PermissionGate';
import { PERMISSIONS } from '../rbac/permissions';
import { PageLoadingState, PageErrorState } from '@/components/layout';
import { toast } from 'sonner';

function SettingsContent() {
  const {
    activeSettingsTab,
    hasUnsavedChanges,
    saveSettings,
    resetSettings,
    loading,
    error,
    saving,
    refetch,
  } = useSettingsContext();

  const [showSuccess, setShowSuccess] = React.useState(false);

  const handleSave = async () => {
    try {
      await saveSettings();
      setShowSuccess(true);
      toast.success('Settings saved');
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      toast.error(err.message || 'Failed to save settings');
    }
  };

  const handleReset = async () => {
    try {
      await resetSettings();
      toast.message('Settings reset to last saved state');
    } catch (err) {
      toast.error(err.message || 'Failed to reset settings');
    }
  };

  if (loading) {
    return <PageLoadingState message="Loading settings from edge database…" />;
  }

  if (error) {
    return (
      <PageErrorState
        title="Settings unavailable"
        description={error}
        onRetry={() => refetch({ silent: false })}
      />
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 max-w-[1600px] mx-auto pb-12"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-4xl font-black text-[#111827] tracking-tight">Settings</h1>
            <p className="text-gray-400 font-medium mt-1">Configure your edge device and enterprise AI runtime</p>
          </div>
          <AnimatePresence>
            {hasUnsavedChanges && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-orange-100 flex items-center gap-1.5 shadow-sm"
              >
                <div className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse" />
                Unsaved Changes
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <PermissionGate permission={PERMISSIONS.SETTINGS_MANAGE}>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => refetch({ silent: true })}
              className="p-3 text-gray-400 hover:text-[#111827] hover:bg-white rounded-xl transition-all"
              title="Refresh"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="p-3 text-gray-400 hover:text-[#111827] hover:bg-white rounded-xl transition-all"
              title="Reset"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              type="button"
              disabled={!hasUnsavedChanges || saving}
              onClick={handleSave}
              className={`px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg transition-all flex items-center gap-3 ${
                hasUnsavedChanges
                  ? 'orange-gradient-bg text-white shadow-orange-500/20 hover:scale-[1.02]'
                  : 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed shadow-none'
              }`}
            >
              {saving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : showSuccess ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>{saving ? 'Saving...' : showSuccess ? 'Saved' : 'Save Changes'}</span>
            </button>
          </div>
        </PermissionGate>
      </div>

      <div className="flex gap-12 items-start mt-8">
        <div className="sticky top-24">
          <SettingsTabs />
        </div>

        <div className="flex-1 max-w-5xl min-h-[600px]">
          <AnimatePresence mode="wait">
            {activeSettingsTab === 'General' && (
              <motion.div key="general" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                <GeneralSettingsForm />
              </motion.div>
            )}
            {activeSettingsTab === 'Notifications' && (
              <motion.div key="notifications" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                <NotificationSettingsForm />
              </motion.div>
            )}
            {activeSettingsTab === 'API Keys' && (
              <motion.div key="apikeys" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                <APIKeySettings />
              </motion.div>
            )}
            {activeSettingsTab === 'Runtime Config' && (
              <motion.div key="runtime" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
                <RuntimeConfigSettings />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

const Settings = () => (
  <SettingsProvider>
    <SettingsContent />
  </SettingsProvider>
);

export default Settings;
