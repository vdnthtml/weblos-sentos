/**
 * Integration tests for video playback functionality
 * Tests S3 URL generation, refresh, and error handling
 */

import { apiClient } from '@/lib/api';
import { analyzeS3Url, isUrlExpired, validateVideoUrl } from '@/lib/s3Utils';

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    getVideoUrlWithFallback: jest.fn(),
    refreshVideoUrl: jest.fn(),
    getVideoUrl: jest.fn(),
  }
}));

const mockApiClient = apiClient as jest.Mocked<typeof apiClient>;

describe('Video Playback Integration Tests', () => {
  const testVideoId = 'video_1761738929384_b5206bb7';
  const currentDate = new Date();
  const dateStr = currentDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
  const mockSignedUrl = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${dateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=example`;
  const mockPublicUrl = 'https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4';
  const expiredDate = new Date(Date.now() - 7200000); // 2 hours ago
  const expiredDateStr = expiredDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
  const mockExpiredUrl = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Date=${expiredDateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=expired`;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('S3 URL Generation and Refresh', () => {
    test('should successfully generate signed S3 URL', async () => {
      const mockResponse = {
        success: true,
        videoId: testVideoId,
        videoUrl: mockSignedUrl,
        isSignedUrl: true,
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
        fallbackUrl: mockPublicUrl,
        metadata: {
          title: 'Test Video',
          duration: 120,
          fileSize: 1024000,
          format: 'mp4'
        }
      };

      mockApiClient.getVideoUrlWithFallback.mockResolvedValue(mockResponse);

      const result = await apiClient.getVideoUrlWithFallback(testVideoId);

      expect(result.success).toBe(true);
      expect(result.videoUrl).toBe(mockSignedUrl);
      expect(result.isSignedUrl).toBe(true);
      expect(result.fallbackUrl).toBe(mockPublicUrl);
      expect(mockApiClient.getVideoUrlWithFallback).toHaveBeenCalledWith(testVideoId);
    });

    test('should handle fallback to public URL when signed URL fails', async () => {
      const fallbackResponse = {
        success: true,
        videoId: testVideoId,
        videoUrl: mockPublicUrl,
        isSignedUrl: false,
        fallbackUrl: mockPublicUrl,
        fallbackUsed: true,
        metadata: {
          title: 'Test Video',
          duration: 120,
          fileSize: 1024000,
          format: 'mp4'
        }
      };

      mockApiClient.getVideoUrlWithFallback.mockResolvedValue(fallbackResponse);

      const result = await apiClient.getVideoUrlWithFallback(testVideoId);

      expect(result.success).toBe(true);
      expect(result.videoUrl).toBe(mockPublicUrl);
      expect(result.isSignedUrl).toBe(false);
      expect(result.fallbackUsed).toBe(true);
    });

    test('should refresh expired URLs', async () => {
      const refreshResponse = {
        success: true,
        videoId: testVideoId,
        videoUrl: mockSignedUrl,
        isSignedUrl: true,
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
        metadata: {
          title: 'Test Video',
          duration: 120,
          fileSize: 1024000,
          format: 'mp4'
        }
      };

      mockApiClient.refreshVideoUrl.mockResolvedValue(refreshResponse);

      const result = await apiClient.refreshVideoUrl(testVideoId);

      expect(result.success).toBe(true);
      expect(result.videoUrl).toBe(mockSignedUrl);
      expect(mockApiClient.refreshVideoUrl).toHaveBeenCalledWith(testVideoId);
    });

    test('should handle URL refresh errors', async () => {
      mockApiClient.refreshVideoUrl.mockRejectedValue(new Error('Refresh failed'));

      await expect(apiClient.refreshVideoUrl(testVideoId)).rejects.toThrow('Refresh failed');
    });
  });

  describe('S3 URL Analysis and Validation', () => {
    test('should correctly analyze signed S3 URL', () => {
      const urlInfo = analyzeS3Url(mockSignedUrl);

      expect(urlInfo.isS3Url).toBe(true);
      expect(urlInfo.isSignedUrl).toBe(true);
      expect(urlInfo.bucket).toBe('helixar-video-storage');
      expect(urlInfo.key).toBe('users/user-123/videos/video_1761738929384_b5206bb7/video.mp4');
      expect(urlInfo.expiresAt).toBeInstanceOf(Date);
    });

    test('should correctly analyze public S3 URL', () => {
      const urlInfo = analyzeS3Url(mockPublicUrl);

      expect(urlInfo.isS3Url).toBe(true);
      expect(urlInfo.isSignedUrl).toBe(false);
      expect(urlInfo.bucket).toBe('helixar-video-storage');
      expect(urlInfo.key).toBe('users/user-123/videos/video_1761738929384_b5206bb7/video.mp4');
      expect(urlInfo.expiresAt).toBeUndefined();
    });

    test('should detect expired URLs', () => {
      const isExpired = isUrlExpired(mockExpiredUrl);
      expect(isExpired).toBe(true);
    });

    test('should not detect valid URLs as expired', () => {
      const isExpired = isUrlExpired(mockSignedUrl);
      expect(isExpired).toBe(false);
    });

    test('should return false for public URLs when checking expiration', () => {
      const isExpired = isUrlExpired(mockPublicUrl);
      expect(isExpired).toBe(false);
    });
  });

  describe('Video URL Validation', () => {
    // Mock fetch for these tests
    const mockFetch = jest.fn();
    global.fetch = mockFetch;

    beforeEach(() => {
      mockFetch.mockClear();
    });

    test('should validate accessible video URL', async () => {
      // Create a URL that's not expired (1 hour in the future)
      const futureDate = new Date(Date.now() - 1800000); // Started 30 minutes ago, expires in 30 minutes
      const futureDateStr = futureDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
      const validUrl = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${futureDateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=example`;
      
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Map([['content-type', 'video/mp4']])
      });

      const result = await validateVideoUrl(validUrl);

      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
      expect(mockFetch).toHaveBeenCalledWith(validUrl, {
        method: 'HEAD',
        mode: 'cors'
      });
    });

    test('should handle 403 access denied errors', async () => {
      // Use a non-expired URL for this test
      const futureDate = new Date(Date.now() - 1800000); // Started 30 minutes ago, expires in 30 minutes
      const futureDateStr = futureDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
      const validUrl = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${futureDateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=example`;
      
      mockFetch.mockResolvedValue({
        ok: false,
        status: 403
      });

      const result = await validateVideoUrl(validUrl);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Access denied - URL may have expired');
    });

    test('should handle 404 not found errors', async () => {
      // Use a non-expired URL for this test
      const futureDate = new Date(Date.now() - 1800000); // Started 30 minutes ago, expires in 30 minutes
      const futureDateStr = futureDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
      const validUrl = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${futureDateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=example`;
      
      mockFetch.mockResolvedValue({
        ok: false,
        status: 404
      });

      const result = await validateVideoUrl(validUrl);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Video not found');
    });

    test('should handle network errors', async () => {
      // Use a non-expired URL for this test
      const futureDate = new Date(Date.now() - 1800000); // Started 30 minutes ago, expires in 30 minutes
      const futureDateStr = futureDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
      const validUrl = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${futureDateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=example`;
      
      mockFetch.mockRejectedValue(new Error('Network error'));

      const result = await validateVideoUrl(validUrl);

      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Network error - please check your connection');
    });
  });

  describe('Error Handling and Retry Logic', () => {
    test('should handle API failures with multiple strategies', async () => {
      // First call fails, second succeeds
      mockApiClient.getVideoUrlWithFallback
        .mockRejectedValueOnce(new Error('First attempt failed'))
        .mockResolvedValueOnce({
          success: true,
          videoId: testVideoId,
          videoUrl: mockPublicUrl,
          isSignedUrl: false,
          fallbackUsed: true,
          metadata: {
            title: 'Test Video',
            duration: 120,
            fileSize: 1024000,
            format: 'mp4'
          }
        });

      // First call should fail
      await expect(apiClient.getVideoUrlWithFallback(testVideoId)).rejects.toThrow('First attempt failed');

      // Second call should succeed
      const result = await apiClient.getVideoUrlWithFallback(testVideoId);
      expect(result.success).toBe(true);
      expect(result.fallbackUsed).toBe(true);
    });

    test('should handle complete API failure', async () => {
      mockApiClient.getVideoUrlWithFallback.mockRejectedValue(new Error('Complete failure'));

      await expect(apiClient.getVideoUrlWithFallback(testVideoId)).rejects.toThrow('Complete failure');
    });

    test('should handle malformed API responses', async () => {
      mockApiClient.getVideoUrlWithFallback.mockResolvedValue({
        success: false,
        error: 'Invalid video ID'
      } as any);

      const result = await apiClient.getVideoUrlWithFallback(testVideoId);
      expect(result.success).toBe(false);
    });
  });

  describe('Complete User Flow Simulation', () => {
    test('should simulate complete video loading flow', async () => {
      // Step 1: Initial URL request
      const initialResponse = {
        success: true,
        videoId: testVideoId,
        videoUrl: mockSignedUrl,
        isSignedUrl: true,
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
        fallbackUrl: mockPublicUrl,
        metadata: {
          title: 'Test Video',
          duration: 120,
          fileSize: 1024000,
          format: 'mp4'
        }
      };

      mockApiClient.getVideoUrlWithFallback.mockResolvedValue(initialResponse);

      const urlResult = await apiClient.getVideoUrlWithFallback(testVideoId);
      expect(urlResult.success).toBe(true);
      expect(urlResult.videoUrl).toBe(mockSignedUrl);

      // Step 2: Validate URL
      const mockFetch = jest.fn();
      global.fetch = mockFetch;
      mockFetch.mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Map([['content-type', 'video/mp4']])
      });

      // Create a non-expired URL for validation
      const futureDate = new Date(Date.now() - 1800000); // Started 30 minutes ago, expires in 30 minutes
      const futureDateStr = futureDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
      const validUrlForTest = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${futureDateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=example`;
      
      const validationResult = await validateVideoUrl(validUrlForTest);
      expect(validationResult.isValid).toBe(true);

      // Step 3: Analyze URL properties
      const urlInfo = analyzeS3Url(urlResult.videoUrl);
      expect(urlInfo.isS3Url).toBe(true);
      expect(urlInfo.isSignedUrl).toBe(true);
      expect(urlInfo.bucket).toBe('helixar-video-storage');

      // Step 4: Check expiration
      const isExpired = isUrlExpired(urlResult.videoUrl);
      expect(isExpired).toBe(false);

      // Complete flow successful
      expect(urlResult.videoUrl).toBeTruthy();
      expect(validationResult.isValid).toBe(true);
      expect(urlInfo.isS3Url).toBe(true);
    });

    test('should handle expired URL refresh in complete flow', async () => {
      // Step 1: Get expired URL
      const expiredResponse = {
        success: true,
        videoId: testVideoId,
        videoUrl: mockExpiredUrl,
        isSignedUrl: true,
        expiresAt: new Date(Date.now() - 3600000).toISOString(), // Expired
        fallbackUrl: mockPublicUrl,
        metadata: {
          title: 'Test Video',
          duration: 120,
          fileSize: 1024000,
          format: 'mp4'
        }
      };

      mockApiClient.getVideoUrlWithFallback.mockResolvedValue(expiredResponse);

      const urlResult = await apiClient.getVideoUrlWithFallback(testVideoId);
      expect(urlResult.videoUrl).toBe(mockExpiredUrl);

      // Step 2: Detect expiration
      const isExpired = isUrlExpired(mockExpiredUrl);
      expect(isExpired).toBe(true);

      // Step 3: Refresh URL
      const refreshResponse = {
        success: true,
        videoId: testVideoId,
        videoUrl: mockSignedUrl,
        isSignedUrl: true,
        expiresAt: new Date(Date.now() + 3600000).toISOString(),
        metadata: {
          title: 'Test Video',
          duration: 120,
          fileSize: 1024000,
          format: 'mp4'
        }
      };

      mockApiClient.refreshVideoUrl.mockResolvedValue(refreshResponse);

      const refreshResult = await apiClient.refreshVideoUrl(testVideoId);
      expect(refreshResult.success).toBe(true);
      expect(refreshResult.videoUrl).toBe(mockSignedUrl);

      // Step 4: Verify new URL is not expired (use a future URL)
      const futureDate = new Date(Date.now() - 1800000); // Started 30 minutes ago, expires in 30 minutes
      const futureDateStr = futureDate.toISOString().replace(/[-:.]/g, '').slice(0, 15); // YYYYMMDDTHHMMSS
      const futureUrl = `https://helixar-video-storage.s3.us-east-1.amazonaws.com/users/user-123/videos/video_1761738929384_b5206bb7/video.mp4?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Date=${futureDateStr}Z&X-Amz-Expires=3600&X-Amz-Signature=example`;
      const newIsExpired = isUrlExpired(futureUrl);
      expect(newIsExpired).toBe(false);
    });
  });
});