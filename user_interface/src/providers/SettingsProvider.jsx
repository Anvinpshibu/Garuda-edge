import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { settingsApi } from '@/services/settings/settingsApi';
import { apiSettingsToForm, formSettingsToApi } from '@/services/settings/settingsMappers';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [rawSettings, setRawSettings] = useState(null);
  const [activeSettingsTab, setActiveSettingsTab] = useState('General');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);

  const fetchSettings = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await settingsApi.get();
      setRawSettings(data.settings || {});
      setSettings(apiSettingsToForm(data.settings || {}));
      setUpdatedAt(data.updated_at || null);
      setHasUnsavedChanges(false);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to load settings');
      throw err;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings().catch(() => {});
  }, [fetchSettings]);

  const updateSettings = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  }, []);

  const saveSettings = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const patch = formSettingsToApi(settings);
      const data = await settingsApi.patch({ settings: patch });
      setRawSettings(data.settings || patch);
      setSettings(apiSettingsToForm(data.settings || patch));
      setUpdatedAt(data.updated_at || new Date().toISOString());
      setHasUnsavedChanges(false);
      return data;
    } catch (err) {
      setError(err.message || 'Failed to save settings');
      throw err;
    } finally {
      setSaving(false);
    }
  }, [settings]);

  const resetSettings = useCallback(async () => {
    await fetchSettings({ silent: false });
  }, [fetchSettings]);

  const value = useMemo(
    () => ({
      settings,
      rawSettings,
      activeSettingsTab,
      setActiveSettingsTab,
      hasUnsavedChanges,
      loading,
      error,
      saving,
      updatedAt,
      updateSettings,
      saveSettings,
      resetSettings,
      refetch: fetchSettings,
    }),
    [
      settings,
      rawSettings,
      activeSettingsTab,
      hasUnsavedChanges,
      loading,
      error,
      saving,
      updatedAt,
      updateSettings,
      saveSettings,
      resetSettings,
      fetchSettings,
    ]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettingsContext() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettingsContext must be used within SettingsProvider');
  }
  return ctx;
}

export default useSettingsContext;
