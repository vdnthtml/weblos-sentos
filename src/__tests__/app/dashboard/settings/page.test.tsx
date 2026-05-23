import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import SettingsPage from '@/app/dashboard/settings/page';
import { AuthProvider } from '@/contexts/AuthContext';

// Mock fetch globally for API calls
global.fetch = jest.fn();

describe('SettingsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock successful API responses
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
              tier: 'premium',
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
              tier: 'premium',
              createdAt: '2024-01-01T00:00:00Z',
              lastLoginAt: '2024-01-02T00:00:00Z',
              usageStats: {
                totalVideos: 5,
                totalStorage: 1024 * 1024 * 100, // 100MB
                dailyUploads: 2,
                monthlyUploads: 10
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
      
      return Promise.reject(new Error('Unknown URL'));
    });
  });

  it('renders settings page with all sections', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    // Wait for authentication and data to load
    await waitFor(() => {
      expect(screen.getByText('Settings')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Manage your account preferences and settings')).toBeInTheDocument();

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Account Information')).toBeInTheDocument();
    }, { timeout: 5000 });

    // Check all sections
    expect(screen.getByText('Notification Preferences')).toBeInTheDocument();
    expect(screen.getByText('Processing Preferences')).toBeInTheDocument();
    expect(screen.getByText('Data Retention')).toBeInTheDocument();
    expect(screen.getByText('Usage Statistics')).toBeInTheDocument();
  });

  it('displays account information correctly', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByDisplayValue('test@example.com')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('displays usage statistics', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument(); // Total videos
    }, { timeout: 5000 });

    expect(screen.getByText('100MB')).toBeInTheDocument(); // Storage used
    expect(screen.getByText('2')).toBeInTheDocument(); // Daily uploads
    expect(screen.getByText('10')).toBeInTheDocument(); // Monthly uploads
  });

  it('handles notification preference toggles', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Email Updates')).toBeInTheDocument();
    }, { timeout: 5000 });

    // Find all checkboxes and get the first one (email updates)
    const checkboxes = screen.getAllByRole('checkbox');
    const emailToggle = checkboxes[0];
    expect(emailToggle).toBeChecked();

    // Toggle it off
    act(() => {
      fireEvent.click(emailToggle);
    });

    expect(emailToggle).not.toBeChecked();
  });

  it('handles data retention selection', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Data Retention Period')).toBeInTheDocument();
    }, { timeout: 5000 });

    const retentionSelect = screen.getByDisplayValue('30 days');
    expect(retentionSelect).toBeInTheDocument();

    // Change to 90 days
    act(() => {
      fireEvent.change(retentionSelect, { target: { value: '90' } });
    });

    expect(retentionSelect).toHaveValue('90');
  });

  it('handles settings save', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Save Settings')).toBeInTheDocument();
    }, { timeout: 5000 });

    const saveButton = screen.getByText('Save Settings');
    
    act(() => {
      fireEvent.click(saveButton);
    });

    // Should show saving state
    expect(screen.getByText('Saving...')).toBeInTheDocument();

    // Wait for success message
    await waitFor(() => {
      expect(screen.getByText('Settings saved successfully!')).toBeInTheDocument();
    }, { timeout: 2000 });
  });

  it('shows access denied when not authenticated', async () => {
    // Mock unauthenticated response
    (global.fetch as jest.Mock).mockImplementation((url: string) => {
      if (url.includes('/api/auth/me')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: false,
            user: null,
            isAuthenticated: false
          })
        });
      }
      return Promise.reject(new Error('Unknown URL'));
    });

    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Please sign in to access settings.')).toBeInTheDocument();
  });

  it('handles API error gracefully', async () => {
    // Mock API error for profile endpoint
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
              tier: 'premium',
              emailVerified: true
            },
            isAuthenticated: true
          })
        });
      }
      
      if (url.includes('/api/users/profile')) {
        return Promise.reject(new Error('Settings API Error'));
      }
      
      return Promise.reject(new Error('Unknown URL'));
    });

    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Settings API Error')).toBeInTheDocument();
    }, { timeout: 5000 });
  });

  it('displays correct preference descriptions', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Receive email notifications about your account')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Get notified when video analysis is complete')).toBeInTheDocument();
    expect(screen.getByText('Receive alerts when approaching storage limits')).toBeInTheDocument();
    expect(screen.getByText('Automatically start analysis when videos are uploaded')).toBeInTheDocument();
  });

  it('shows data retention warning for keep forever option', async () => {
    render(
      <AuthProvider>
        <SettingsPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Data Retention Period')).toBeInTheDocument();
    }, { timeout: 5000 });

    const retentionSelect = screen.getByDisplayValue('30 days');
    
    // Change to keep forever
    act(() => {
      fireEvent.change(retentionSelect, { target: { value: '-1' } });
    });

    await waitFor(() => {
      expect(screen.getByText('Data will be kept indefinitely.')).toBeInTheDocument();
    }, { timeout: 1000 });
  });
});