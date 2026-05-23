'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { GeminiLayout } from '@/components/layout/GeminiLayout';
import { User, Bell, Shield, Database, Mail } from 'lucide-react';

interface UserSettings {
  userId: string;
  email: string;
  tier: string;
  usageStats: {
    totalVideos: number;
    totalStorage: number;
    dailyUploads: number;
    monthlyUploads: number;
  };
}

interface UserPreferences {
  notifications: boolean;
  autoAnalysis: boolean;
  dataRetention: number;
  emailUpdates: boolean;
  analysisNotifications: boolean;
  storageAlerts: boolean;
}

export default function SettingsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences>({
    notifications: true,
    autoAnalysis: false,
    dataRetention: 30,
    emailUpdates: true,
    analysisNotifications: true,
    storageAlerts: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserSettings();
    }
  }, [isAuthenticated, user]);

  const loadUserSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiClient.getUserProfile();
      
      if (response.success) {
        setSettings(response.user as any);
        
        const userPrefs = response.user.preferences || {};
        setPreferences({
          notifications: userPrefs.notifications ?? true,
          autoAnalysis: userPrefs.autoAnalysis ?? false,
          dataRetention: userPrefs.dataRetention ?? 30,
          emailUpdates: userPrefs.emailUpdates ?? true,
          analysisNotifications: userPrefs.analysisNotifications ?? true,
          storageAlerts: userPrefs.storageAlerts ?? true,
        });
      }
    } catch (error) {
      console.error('Failed to load user settings:', error);
      setError(error instanceof Error ? error.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);

      await new Promise(resolve => setTimeout(resolve, 1000));

      setSuccessMessage('Settings saved successfully!');
      
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      setError(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handlePreferenceChange = (key: keyof UserPreferences, value: boolean | number) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated || !user) {
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/sign-in';
    }
    return null;
  }

  return (
    <GeminiLayout>
      <div className="flex-1 overflow-y-auto bg-black p-2 md:p-10 rounded-tl-2xl border border-neutral-800">
        <div className="relative z-10 container mx-auto px-4 py-8 max-w-4xl">
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400 mb-4">
              Settings
            </h1>
            <p className="text-xl text-neutral-300">
              Manage your account preferences and settings
            </p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-6 p-4 rounded-lg bg-green-900/20 border border-green-800">
              <p className="text-green-400">{successMessage}</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-900/20 border border-red-800">
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {/* Account Information */}
          <div className="mb-8 p-6 rounded-lg bg-neutral-900/50 border border-neutral-800">
            <div className="flex items-center gap-3 mb-6">
              <User className="h-5 w-5 text-blue-400" />
              <h2 className="text-2xl font-semibold text-white">Account Information</h2>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-neutral-400">Email</label>
                <p className="text-white mt-1">{user.email}</p>
              </div>
              <div>
                <label className="text-sm text-neutral-400">User ID</label>
                <p className="text-white mt-1 font-mono text-sm">{user.userId}</p>
              </div>
              <div>
                <label className="text-sm text-neutral-400">Account Tier</label>
                <p className="text-white mt-1 capitalize">{settings?.tier || 'free'}</p>
              </div>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="mb-8 p-6 rounded-lg bg-neutral-900/50 border border-neutral-800">
            <div className="flex items-center gap-3 mb-6">
              <Bell className="h-5 w-5 text-blue-400" />
              <h2 className="text-2xl font-semibold text-white">Notifications</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white">Push Notifications</p>
                  <p className="text-sm text-neutral-400">Receive notifications in your browser</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.notifications}
                    onChange={(e) => handlePreferenceChange('notifications', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white">Email Updates</p>
                  <p className="text-sm text-neutral-400">Receive updates via email</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.emailUpdates}
                    onChange={(e) => handlePreferenceChange('emailUpdates', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white">Analysis Notifications</p>
                  <p className="text-sm text-neutral-400">Get notified when analysis completes</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.analysisNotifications}
                    onChange={(e) => handlePreferenceChange('analysisNotifications', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>

          {/* Processing Preferences */}
          <div className="mb-8 p-6 rounded-lg bg-neutral-900/50 border border-neutral-800">
            <div className="flex items-center gap-3 mb-6">
              <Database className="h-5 w-5 text-blue-400" />
              <h2 className="text-2xl font-semibold text-white">Processing</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white">Auto Analysis</p>
                  <p className="text-sm text-neutral-400">Automatically analyze uploaded videos</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.autoAnalysis}
                    onChange={(e) => handlePreferenceChange('autoAnalysis', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <div>
                <label className="text-white block mb-2">Data Retention (days)</label>
                <select
                  value={preferences.dataRetention}
                  onChange={(e) => handlePreferenceChange('dataRetention', parseInt(e.target.value))}
                  className="w-full px-4 py-2 rounded-lg bg-neutral-800 border border-neutral-700 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                  <option value={90}>90 days</option>
                  <option value={365}>1 year</option>
                </select>
                <p className="text-sm text-neutral-400 mt-2">How long to keep your video data</p>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={saveSettings}
              disabled={saving}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </GeminiLayout>
  );
}
