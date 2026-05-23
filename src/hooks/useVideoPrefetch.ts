import { useEffect, useRef } from 'react';
import { apiClient } from '@/lib/api';

interface PrefetchOptions {
  videoIds: string[];
  enabled?: boolean;
  priority?: 'high' | 'low';
}

/**
 * Hook to prefetch video URLs in the background
 * This makes video playback feel instant when navigating from history
 */
export function useVideoPrefetch({ videoIds, enabled = true, priority = 'low' }: PrefetchOptions) {
  const prefetchedRef = useRef<Set<string>>(new Set());
  const prefetchQueueRef = useRef<string[]>([]);
  const isPrefetchingRef = useRef(false);

  useEffect(() => {
    if (!enabled || videoIds.length === 0) return;

    // Add new video IDs to prefetch queue
    const newIds = videoIds.filter(id => !prefetchedRef.current.has(id));
    if (newIds.length > 0) {
      prefetchQueueRef.current = [...prefetchQueueRef.current, ...newIds];
      processPrefetchQueue();
    }
  }, [videoIds, enabled]);

  const processPrefetchQueue = async () => {
    if (isPrefetchingRef.current || prefetchQueueRef.current.length === 0) {
      return;
    }

    isPrefetchingRef.current = true;

    while (prefetchQueueRef.current.length > 0) {
      const videoId = prefetchQueueRef.current.shift();
      if (!videoId || prefetchedRef.current.has(videoId)) continue;

      try {
        console.log('🔄 Prefetching video URL for:', videoId);
        
        // Fetch video URL (this will cache it in the browser)
        const response = await apiClient.getVideoUrl(videoId);
        
        if (response.success && response.videoUrl) {
          // Mark as prefetched
          prefetchedRef.current.add(videoId);
          
          // Prefetch the actual video file (first few chunks)
          if (priority === 'high') {
            prefetchVideoFile(response.videoUrl);
          }
          
          console.log('✅ Prefetched video URL:', videoId);
        }
      } catch (error) {
        console.warn('⚠️ Failed to prefetch video:', videoId, error);
      }

      // Small delay between prefetches to avoid overwhelming the network
      await new Promise(resolve => setTimeout(resolve, priority === 'high' ? 100 : 500));
    }

    isPrefetchingRef.current = false;
  };

  const prefetchVideoFile = (videoUrl: string) => {
    // Use link prefetch to load the first chunk of the video
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'video';
    link.href = videoUrl;
    document.head.appendChild(link);
    
    // Clean up after a while
    setTimeout(() => {
      document.head.removeChild(link);
    }, 30000);
  };

  return {
    prefetchedCount: prefetchedRef.current.size,
    isPrefetching: isPrefetchingRef.current,
  };
}
