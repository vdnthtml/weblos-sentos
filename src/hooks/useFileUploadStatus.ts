'use client';

import { useState, useEffect, useCallback } from 'react';
import { apiClient } from '@/lib/api';

interface UploadStatus {
  status: 'uploaded' | 'processing' | 'completed' | 'failed';
  progress: number;
  error?: string;
}

export function useFileUploadStatus(videoId: string | null) {
  const [status, setStatus] = useState<UploadStatus>({
    status: 'uploaded',
    progress: 0
  });
  const [isPolling, setIsPolling] = useState(false);

  const pollStatus = useCallback(async () => {
    if (!videoId) return;

    try {
      const response = await apiClient.getVideoStatus(videoId);

      if (response.success) {
        setStatus({
          status: response.status as UploadStatus['status'],
          progress: response.progress,
          error: response.errorMessage
        });

        // Stop polling if completed or failed
        if (response.status === 'completed' || response.status === 'failed') {
          setIsPolling(false);
        }
      }
    } catch (error) {
      console.error('Error polling video status:', error);
      setStatus(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to get status'
      }));
    }
  }, [videoId]);

  useEffect(() => {
    if (!videoId || !isPolling) return;

    const interval = setInterval(pollStatus, 3000); // Poll every 3 seconds

    return () => clearInterval(interval);
  }, [videoId, isPolling, pollStatus]);

  const startPolling = useCallback(() => {
    setIsPolling(true);
    pollStatus(); // Poll immediately
  }, [pollStatus]);

  const stopPolling = useCallback(() => {
    setIsPolling(false);
  }, []);

  return {
    status,
    isPolling,
    startPolling,
    stopPolling,
    pollStatus
  };
}

