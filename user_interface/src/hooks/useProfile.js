import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { profileApi } from '@/services/profile/profileApi';

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchProfile = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await profileApi.getMe();
      setProfile(data.profile || data);
      return data.profile || data;
    } catch (err) {
      setError(err.message || 'Failed to load profile');
      throw err;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile().catch(() => {});
  }, [fetchProfile]);

  const updateProfile = useCallback(async (body) => {
    setSaving(true);
    setError(null);
    try {
      const data = await profileApi.updateMe(body);
      setProfile(data.profile || data);
      return data.profile || data;
    } catch (err) {
      setError(err.message || 'Failed to update profile');
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const changePassword = useCallback(async (body) => {
    setSaving(true);
    setError(null);
    try {
      return await profileApi.changePassword(body);
    } catch (err) {
      setError(err.message || 'Failed to change password');
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const value = useMemo(
    () => ({
      profile,
      loading,
      error,
      saving,
      refetch: fetchProfile,
      updateProfile,
      changePassword,
    }),
    [profile, loading, error, saving, fetchProfile, updateProfile, changePassword]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile must be used within ProfileProvider');
  }
  return ctx;
}

export default useProfile;
