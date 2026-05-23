import { apiClient } from '@/lib/api';

// Mock fetch globally
global.fetch = jest.fn();

// Mock window.dispatchEvent
Object.defineProperty(window, 'dispatchEvent', {
  value: jest.fn(),
  writable: true,
});

describe('ApiClient Authentication Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (fetch as jest.Mock).mockClear();
  });

  describe('Authentication Flow', () => {
    it('should handle successful authentication check', async () => {
      const mockUser = {
        userId: 'test-user-id',
        email: 'test@example.com',
        name: 'Test User',
        tier: 'free'
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          user: mockUser
        })
      });

      const result = await apiClient.checkAuthentication();

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:4002/api/auth/me',
        { credentials: 'include' }
      );
      expect(result).toEqual({
        user: mockUser,
        isAuthenticated: true
      });
    });

    it('should handle authentication failure', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401
      });

      const result = await apiClient.checkAuthentication();

      expect(result).toEqual({
        user: null,
        isAuthenticated: false
      });
    });

    it('should handle network errors during authentication check', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      const result = await apiClient.checkAuthentication();

      expect(result).toEqual({
        user: null,
        isAuthenticated: false
      });
    });
  });

  describe('Authenticated Video Operations', () => {
    it('should successfully get user videos with authentication', async () => {
      const mockVideos = [
        {
          videoId: 'video-1',
          title: 'Test Video 1',
          status: 'completed',
          createdAt: '2024-01-01T00:00:00Z'
        }
      ];

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          videos: mockVideos,
          total: 1,
          hasMore: false
        })
      });

      const result = await apiClient.getUserVideos();

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:4002/api/videos',
        expect.objectContaining({
          credentials: 'include',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
      expect(result.success).toBe(true);
      expect(result.videos).toEqual(mockVideos);
    });

    it('should successfully get video status with authentication', async () => {
      const videoId = 'test-video-id';
      const mockStatus = {
        success: true,
        videoId,
        status: 'completed',
        progress: 100,
        createdAt: '2024-01-01T00:00:00Z'
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockStatus
      });

      const result = await apiClient.getVideoStatus(videoId);

      expect(fetch).toHaveBeenCalledWith(
        `http://localhost:4002/api/videos/${videoId}/status`,
        expect.objectContaining({
          credentials: 'include',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
      expect(result).toEqual(mockStatus);
    });

    it('should successfully get video results with authentication', async () => {
      const videoId = 'test-video-id';
      const mockResults = {
        success: true,
        videoId,
        video: {
          title: 'Test Video',
          duration: 120,
          fileSize: 1024000,
          createdAt: '2024-01-01T00:00:00Z',
          status: 'completed'
        },
        analysis: {
          bedrock: null,
          hasBedrockData: false
        },
        results: []
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResults
      });

      const result = await apiClient.getVideoResults(videoId);

      expect(fetch).toHaveBeenCalledWith(
        `http://localhost:4002/api/videos/${videoId}/results`,
        expect.objectContaining({
          credentials: 'include',
          headers: expect.objectContaining({
            'Content-Type': 'application/json'
          })
        })
      );
      expect(result).toEqual(mockResults);
    });
  });

  describe('Authentication Error Handling', () => {
    it('should handle 401 responses with automatic refresh', async () => {
      const videoId = 'test-video-id';
      
      // First call returns 401
      (fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: async () => ({ error: 'Unauthorized' })
        })
        // Refresh call succeeds
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true })
        })
        // Retry call succeeds
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            videoId,
            status: 'completed'
          })
        });

      const result = await apiClient.getVideoStatus(videoId);

      expect(fetch).toHaveBeenCalledTimes(3);
      // First call
      expect(fetch).toHaveBeenNthCalledWith(1,
        `http://localhost:4002/api/videos/${videoId}/status`,
        expect.any(Object)
      );
      // Refresh call
      expect(fetch).toHaveBeenNthCalledWith(2,
        'http://localhost:4002/api/auth/refresh',
        expect.objectContaining({
          method: 'POST',
          credentials: 'include'
        })
      );
      // Retry call
      expect(fetch).toHaveBeenNthCalledWith(3,
        `http://localhost:4002/api/videos/${videoId}/status`,
        expect.any(Object)
      );

      expect(result.success).toBe(true);
    });

    it('should dispatch auth-failure event when refresh fails', async () => {
      const videoId = 'test-video-id';
      
      // First call returns 401
      (fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: async () => ({ error: 'Unauthorized' })
        })
        // Refresh call fails
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: async () => ({ error: 'Invalid refresh token' })
        });

      await expect(apiClient.getVideoStatus(videoId)).rejects.toThrow('Authentication required');

      expect(window.dispatchEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'auth-failure'
        })
      );
    });

    it('should handle network errors during refresh', async () => {
      const videoId = 'test-video-id';
      
      // First call returns 401
      (fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: false,
          status: 401,
          json: async () => ({ error: 'Unauthorized' })
        })
        // Refresh call fails with network error
        .mockRejectedValueOnce(new Error('Network error'));

      await expect(apiClient.getVideoStatus(videoId)).rejects.toThrow('Authentication required');

      expect(window.dispatchEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'auth-failure'
        })
      );
    });
  });

  describe('User-Specific Data Isolation', () => {
    it('should only return user-specific videos', async () => {
      const mockUserVideos = [
        {
          videoId: 'user-video-1',
          title: 'User Video 1',
          status: 'completed'
        },
        {
          videoId: 'user-video-2',
          title: 'User Video 2',
          status: 'processing'
        }
      ];

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          videos: mockUserVideos,
          total: 2,
          hasMore: false
        })
      });

      const result = await apiClient.getUserVideos();

      expect(result.success).toBe(true);
      expect(result.videos).toHaveLength(2);
      expect(result.videos).toEqual(mockUserVideos);
    });

    it('should return 404 for videos not owned by user', async () => {
      const videoId = 'other-user-video';

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({
          success: false,
          error: 'Video not found or access denied'
        })
      });

      await expect(apiClient.getVideoStatus(videoId)).rejects.toThrow('Video not found or access denied');
    });

    it('should associate uploaded videos with authenticated user', async () => {
      const mockFile = new File(['test'], 'test.mp4', { type: 'video/mp4' });
      const mockResponse = {
        success: true,
        videoId: 'new-video-id',
        jobId: 'job-123',
        message: 'Video uploaded successfully'
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse
      });

      const result = await apiClient.uploadVideoFile(mockFile);

      expect(fetch).toHaveBeenCalledWith(
        'http://localhost:4002/api/videos/upload-file',
        expect.objectContaining({
          method: 'POST',
          credentials: 'include',
          body: expect.any(FormData)
        })
      );
      expect(result).toEqual(mockResponse);
    });
  });

  describe('Error Handling for Unauthenticated Requests', () => {
    it('should handle 403 forbidden responses', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 403,
        json: async () => ({
          success: false,
          error: 'Insufficient permissions'
        })
      });

      await expect(apiClient.getUserVideos()).rejects.toThrow('Insufficient permissions');
    });

    it('should handle server errors gracefully', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({
          success: false,
          error: 'Internal server error'
        })
      });

      await expect(apiClient.getUserVideos()).rejects.toThrow('Internal server error');
    });

    it('should handle malformed JSON responses', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 400,
        statusText: 'Bad Request',
        json: async () => {
          throw new Error('Invalid JSON');
        }
      });

      await expect(apiClient.getUserVideos()).rejects.toThrow('HTTP 400: Bad Request');
    });
  });
});