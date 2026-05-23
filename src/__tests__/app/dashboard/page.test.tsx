import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';
import { AuthProvider } from '@/contexts/AuthContext';

// Mock fetch globally for API calls
global.fetch = jest.fn();

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock successful authentication check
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
                totalStorage: 1024 * 1024 * 50, // 50MB
                dailyUploads: 1,
                monthlyUploads: 2
              },
              preferences: {}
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
              },
              {
                videoId: 'video-2',
                title: 'Test Video 2',
                duration: 90,
                fileSize: 1024 * 1024 * 8,
                status: 'analyzing',
                createdAt: '2024-01-02T00:00:00Z',
                analysisResults: []
              }
            ],
            total: 2,
            hasMore: false
          })
        });
      }
      
      return Promise.reject(new Error('Unknown URL'));
    });
  });

  it('renders dashboard with user stats when authenticated', async () => {
    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    );

    // Wait for authentication and data to load
    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    }, { timeout: 5000 });

    await waitFor(() => {
      expect(screen.getByText('Welcome back, Test User')).toBeInTheDocument();
    }, { timeout: 5000 });

    // Check stats cards
    expect(screen.getByText('Total Videos')).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Processing')).toBeInTheDocument();
    expect(screen.getByText('Storage Used')).toBeInTheDocument();
  });

  it('displays user profile information correctly', async () => {
    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('test@example.com')).toBeInTheDocument();
    expect(screen.getByText('Free')).toBeInTheDocument();
  });

  it('shows recent videos section', async () => {
    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Recent Videos')).toBeInTheDocument();
    }, { timeout: 5000 });

    await waitFor(() => {
      expect(screen.getByText('Test Video 1')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Test Video 2')).toBeInTheDocument();
  });

  it('displays quick actions', async () => {
    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Upload New Video')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.getByText('View History')).toBeInTheDocument();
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
        <DashboardPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Access Denied')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Please sign in to view your dashboard.')).toBeInTheDocument();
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
              tier: 'free',
              emailVerified: true
            },
            isAuthenticated: true
          })
        });
      }
      
      if (url.includes('/api/users/profile')) {
        return Promise.reject(new Error('API Error'));
      }
      
      return Promise.reject(new Error('Unknown URL'));
    });

    render(
      <AuthProvider>
        <DashboardPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Error')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('API Error')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });
});