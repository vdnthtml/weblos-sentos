
import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api';

interface SimpleVideoState {
  videoUrl: string | null;
  isLoading: boolean;
  error: string | null;
  metadata: {
    title: string;
    duration: number;
    fileSize: number;
    format: string;
  } | null;
}

export function useSimpleVideoUrl(videoId: string | null) {
  const [state, setState] = useState<SimpleVideoState>({
    videoUrl: null,
    isLoading: false,
    error: null,
    metadata: null
  });

  const fetchVideoUrl = useCallback(async () => {
    if (!videoId) return;

    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      console.log(`🎬 Fetching video URL for: ${videoId}`);
      
      // Use the simplified stream URL endpoint
      const response = await fetch(`/api/videos/${videoId}/stream-url`, {
        credentials: 'include'
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        setState({
          videoUrl: data.videoUrl,
          isLoading: false,
          error: null,
          metadata: data.metadata
        });
        console.log(`✅ Video URL loaded successfully for: ${videoId}`);
      } else {
        throw new Error(data.error || 'Failed to get video URL');
      }
    } catch (error) {
      console.error(`❌ Failed to fetch video URL for ${videoId}:`, error);
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to load video'
      }));
    }
  }, [videoId]);

  // Fetch video URL when videoId changes
  useEffect(() => {
    if (videoId) {
      fetchVideoUrl();
    } else {
      setState({
        videoUrl: null,
        isLoading: false,
        error: null,
        metadata: null
      });
    }
  }, [videoId, fetchVideoUrl]);

  return {
    ...state,
    refetch: fetchVideoUrl
  };
}
