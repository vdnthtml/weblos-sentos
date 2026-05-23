import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api';

interface VideoUrlData {
  videoUrl: string;
  isSignedUrl: boolean;
  expiresAt?: string;
  fallbackUrl?: string;
  metadata?: {
    title: string;
    duration: number;
    fileSize: number;
    format: string;
  };
}

interface UseVideoUrlReturn {
  videoUrl: string | null;
  metadata: VideoUrlData['metadata'] | null;
  isLoading: boolean;
  error: Error | null;
  refresh: () => void;
}

export function useVideoUrl(videoId: string): UseVideoUrlReturn {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<VideoUrlData['metadata'] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [refreshTimer, setRefreshTimer] = useState<NodeJS.Timeout | null>(null);

  const fetchVideoUrl = useCallback(async () => {
    if (!videoId) return;

    setIsLoading(true);
    setError(null);

    try {
      console.log('🎥 Fetching video URL for:', videoId);
      const response = await apiClient.getVideoUrl(videoId);

      if (response.success) {
        setVideoUrl(response.videoUrl);
        setMetadata(response.metadata || null);

        // If signed URL, schedule refresh before expiration
        if (response.isSignedUrl && response.expiresAt) {
          const expiryTime = new Date(response.expiresAt).getTime();
          const now = Date.now();
          const refreshTime = expiryTime - (5 * 60 * 1000); // 5 min before expiry

          if (refreshTime > now) {
            const timer = setTimeout(() => {
              console.log('🔄 Refreshing video URL before expiration');
              fetchVideoUrl();
            }, refreshTime - now);
            setRefreshTimer(timer);
          }
        }

        console.log('✅ Video URL fetched successfully');
      } else {
        throw new Error('Failed to fetch video URL');
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      console.error('❌ Error fetching video URL:', error);
      setError(error);
    } finally {
      setIsLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    fetchVideoUrl();

    return () => {
      if (refreshTimer) {
        clearTimeout(refreshTimer);
      }
    };
  }, [fetchVideoUrl]);

  return {
    videoUrl,
    metadata,
    isLoading,
    error,
    refresh: fetchVideoUrl
  };
}
