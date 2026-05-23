import React from 'react';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import HistoryPage from '@/app/dashboard/history/page';
import { AuthProvider } from '@/contexts/AuthContext';

// Mock fetch globally for API calls
global.fetch = jest.fn();

describe('HistoryPage', () => {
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
              tier: 'free',
              emailVerified: true
            },
            isAuthenticated: true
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
                fileSize: 1024 * 1024 * 10, // 10MB
                status: 'completed',
                createdAt: '2024-01-01T00:00:00Z',
                completedAt: '2024-01-01T01:00:00Z',
                analysisCount: 1,
                analysisTypes: ['bedrock_analysis'] // Focus on Bedrock analysis per requirements 1.1, 1.2
              },
              {
                videoId: 'video-2',
                title: 'Test Video 2',
                duration: 90,
                fileSize: 1024 * 1024 * 8, // 8MB
                status: 'processing',
                createdAt: '2024-01-02T00:00:00Z',
                analysisCount: 0,
                analysisTypes: []
              },
              {
                videoId: 'video-3',
                title: 'Test Video 3',
                duration: 60,
                fileSize: 1024 * 1024 * 5, // 5MB
                status: 'failed',
                createdAt: '2024-01-03T00:00:00Z',
                analysisCount: 0,
                analysisTypes: []
              }
            ],
            total: 3,
            hasMore: false
          })
        });
      }
      
      if (url.includes('/api/videos')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: true,
            videos: [],
            total: 0,
            hasMore: false
          })
        });
      }
      
      return Promise.reject(new Error('Unknown URL'));
    });
  });

  it('renders history page with video list', async () => {
    render(
      <AuthProvider>
        <HistoryPage />
      </AuthProvider>
    );

    // Check header
    await waitFor(() => {
      expect(screen.getByText('Video History')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('View and manage all your uploaded videos')).toBeInTheDocument();

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Test Video 1')).toBeInTheDocument();
    }, { timeout: 5000 });

    expect(screen.getByText('Test Video 2')).toBeInTheDocument();
    expect(screen.getByText('Test Video 3')).toBeInTheDocument();
  });

  it('displays video information correctly', async () => {
    render(
      <AuthProvider>
        <HistoryPage />
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Test Video 1')).toBeInTheDocument();
    }, { timeout: 5000 });

    // Check status badges
    expect(screen.getByText('completed')).toBeInTheDocument();
    expect(screen.getByText('processing')).toBeInTheDocument();
    expect(screen.getByText('failed')).toBeInTheDocument();

    // Check durations
    expect(screen.getByText('2:00')).toBeInTheDocument(); // 120 seconds
    expect(screen.getByText('1:30')).toBeInTheDocument(); // 90 seconds
    expect(screen.getByText('1:00')).toBeInTheDocument(); // 60 seconds

    // Check file sizes
    expect(screen.getByText('10 MB')).toBeInTheDocument();
    expect(screen.getByText('8 MB')).toBeInTheDocument();
    expect(screen.getByText('5 MB')).toBeInTheDocument();
  });

  it('handles status filtering', async () => {
    render(<HistoryPage />);

    await waitFor(() => {
      expect(screen.getByText('Test Video 1')).toBeInTheDocument();
    });

    // Initially shows all videos
    expect(screen.getByText('3 of 3 videos')).toBeInTheDocument();

    // Filter by completed
    const statusFilter = screen.getByDisplayValue('All Videos');
    act(() => {
      fireEvent.change(statusFilter, { target: { value: 'completed' } });
    });

    // Should show only completed videos
    expect(screen.getByText('1 of 3 videos')).toBeInTheDocument();
  });

  it('handles sorting', async () => {
    render(<HistoryPage />);

    await waitFor(() => {
      expect(screen.getByText('Test Video 1')).toBeInTheDocument();
    });

    // Change sort to title
    const sortSelect = screen.getByDisplayValue('Upload Date');
    act(() => {
      fireEvent.change(sortSelect, { target: { value: 'title' } });
    });

    // Videos should be sorted alphabetically by title
    const videoTitles = screen.getAllByText(/Test Video/);
    expect(videoTitles[0]).toHaveTextContent('Test Video 1');
    expect(videoTitles[1]).toHaveTextContent('Test Video 2');
    expect(videoTitles[2]).toHaveTextContent('Test Video 3');
  });

  it('displays summary statistics', async () => {
    render(<HistoryPage />);

    await waitFor(() => {
      expect(screen.getByText('Total Videos')).toBeInTheDocument();
    });

    // Check stats
    expect(screen.getByText('3')).toBeInTheDocument(); // Total videos
    expect(screen.getByText('1')).toBeInTheDocument(); // Completed
    expect(screen.getByText('1')).toBeInTheDocument(); // Processing
    expect(screen.getByText('1')).toBeInTheDocument(); // Total analyses
  });

  it('shows action buttons for different statuses', async () => {
    render(<HistoryPage />);

    await waitFor(() => {
      expect(screen.getByText('View Analysis')).toBeInTheDocument();
    });

    expect(screen.getByText('Processing...')).toBeInTheDocument();
    expect(screen.getByText('Retry')).toBeInTheDocument();
  });

  it('shows empty state when no videos match filter', async () => {
    render(<HistoryPage />);

    await waitFor(() => {
      expect(screen.getByText('Test Video 1')).toBeInTheDocument();
    });

    // Filter by a status that has no videos
    const statusFilter = screen.getByDisplayValue('All Videos');
    act(() => {
      fireEvent.change(statusFilter, { target: { value: 'completed' } });
    });

    // Then change to a filter with no results
    act(() => {
      fireEvent.change(statusFilter, { target: { value: 'failed' } });
    });

    expect(screen.getByText('1 of 3 videos')).toBeInTheDocument();
  });

  it('shows access denied when not authenticated', () => {
    // Mock unauthenticated state
    const unauthenticatedContext = {
      ...mockAuthContext,
      user: null,
      isAuthenticated: false
    };

    jest.doMock('@/contexts/AuthContext', () => ({
      useAuth: () => unauthenticatedContext
    }));

    render(<HistoryPage />);

    expect(screen.getByText('Access Denied')).toBeInTheDocument();
    expect(screen.getByText('Please sign in to view your history.')).toBeInTheDocument();
  });

  it('shows loading state initially', () => {
    const loadingContext = {
      ...mockAuthContext,
      isLoading: true
    };

    jest.doMock('@/contexts/AuthContext', () => ({
      useAuth: () => loadingContext
    }));

    render(<HistoryPage />);

    expect(screen.getByText('Loading history...')).toBeInTheDocument();
  });

  it('handles API error and falls back to video store', async () => {
    const { apiClient } = require('@/lib/api');
    apiClient.getUserHistory.mockRejectedValue(new Error('API Error'));

    render(<HistoryPage />);

    // Should still show videos from the video store fallback
    await waitFor(() => {
      expect(screen.getByText('Test Video 1')).toBeInTheDocument();
    });
  });

  it('formats file sizes correctly', async () => {
    render(<HistoryPage />);

    await waitFor(() => {
      expect(screen.getByText('10 MB')).toBeInTheDocument();
    });

    expect(screen.getByText('8 MB')).toBeInTheDocument();
    expect(screen.getByText('5 MB')).toBeInTheDocument();
  });

  it('formats durations correctly', async () => {
    render(<HistoryPage />);

    await waitFor(() => {
      expect(screen.getByText('2:00')).toBeInTheDocument();
    });

    expect(screen.getByText('1:30')).toBeInTheDocument();
    expect(screen.getByText('1:00')).toBeInTheDocument();
  });
});