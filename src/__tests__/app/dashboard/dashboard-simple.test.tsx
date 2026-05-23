import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';
import SettingsPage from '@/app/dashboard/settings/page';
import HistoryPage from '@/app/dashboard/history/page';
import { AuthProvider } from '@/contexts/AuthContext';

// Mock fetch globally for API calls
global.fetch = jest.fn();

describe('Dashboard Components', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock successful authentication and API responses
    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/auth/me')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            user: {
              userId: 'test-user-id',
              email: 'test@example.com',
              name: 'Test User',
              tier: 'free',
              emailVerified: true
            },
            isAuthenticated: true
          })
        });
      }
      
      if (url.includes('/api/users/profile')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            user: {
              userId: 'test-user-id',
              email: 'test@example.com',
              tier: 'free',
              createdAt: '2024-01-01T00:00:00Z',
              lastLoginAt: '2024-01-02T00:00:00Z',
              usageStats: {
                totalVideos: 2,
                totalStorage: 1024 * 1024 * 50,
                dailyUploads: 1,
                monthlyUploads: 2
              },
              preferences: {
                notifications: true,
                autoAnalysis: false,
                dataRetention: 30,
                emailUpdates: true,
                analysisNotifications: true,
                storageAlerts: true
              }
            }
          })
        });
      }
      
      if (url.includes('/api/videos')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            videos: [
              {
                videoId: 'video-1',
                title: 'Test Video 1',
                duration: 120,
                fileSize: 1024 * 1024 * 10,
                status: 'completed',
                createdAt: '2024-01-01T00:00:00Z',
                completedAt: '2024-01-01T01:00:00Z',
                analysisResults: [{ type: 'analysis', summary: {}, createdAt: '2024-01-01T01:00:00Z' }]
              }
            ],
            total: 1,
            hasMore: false
          })
        });
      }
      
      if (url.includes('/api/users/history')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            history: [
              {
                videoId: 'video-1',
                title: 'Test Video 1',
                duration: 120,
                fileSize: 1024 * 1024 * 10,
                status: 'completed',
                createdAt: '2024-01-01T00:00:00Z',
                completedAt: '2024-01-01T01:00:00Z',
                analysisCount: 1,
                analysisTypes: ['bedrock_analysis'] // Focus on Bedrock analysis per requirements 1.1, 1.2
              }
            ],
            total: 1,
            hasMore: false
          })
        });
      }
      
      return Promise.reject(new Error('Unknown URL'));
    });
  });

  it('renders dashboard page successfully', async () => {
    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    }, { timeout: 10000 });

    expect(screen.getByText('Welcome back, Test User')).toBeInTheDocument();
    expect(screen.getByText('Total Videos')).toBeInTheDocument();
  });

  it('renders settings page successfully', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Settings')).toBeInTheDocument();
    }, { timeout: 10000 });

    expect(screen.getByText('Manage your account preferences and settings')).toBeInTheDocument();
    expect(screen.getByText('Account Information')).toBeInTheDocument();
  });

  it('renders history page successfully', async () => {
    render(
      <AuthProvider>
        <HistoryPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Video History')).toBeInTheDocument();
    }, { timeout: 10000 });

    expect(screen.getByText('View and manage all your uploaded videos')).toBeInTheDocument();
  });

  it('displays user profile information', async () => {
    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    }, { timeout: 10000 });

    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
  });

  it('displays settings form elements', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument();
    }, { timeout: 10000 });

    expect(screen.getByText('Notification Preferences')).toBeInTheDocument();
    expect(screen.getByText('Data Retention')).toBeInTheDocument();
    expect(screen.getByText('Save Settings')).toBeInTheDocument();
  });
});