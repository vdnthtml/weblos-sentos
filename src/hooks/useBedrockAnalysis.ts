import { useCallback, useEffect } from 'react';
import { useVideoStore } from '@/stores';
import { ProcessingStatus } from '@/types/bedrock';

export interface UseBedrockAnalysisReturn {
  analysis: string | null;
  status: ProcessingStatus;
  isLoading: boolean;
  isComplete: boolean;
  isFailed: boolean;
  hasAnalysis: boolean;
  startPolling: () => void;
  stopPolling: () => void;
  refresh: () => void;
}

export function useBedrockAnalysis(videoId: string): UseBedrockAnalysisReturn {
  const bedrockAnalysis = useVideoStore((state) => state.bedrockAnalysis[videoId] || null);
  const bedrockStatus = useVideoStore((state) => state.bedrockStatus[videoId] || 'uploading');
  const startBedrockPolling = useVideoStore((state) => state.startBedrockPolling);
  const stopBedrockPolling = useVideoStore((state) => state.stopBedrockPolling);
  const refreshVideoStatus = useVideoStore((state) => state.refreshVideoStatus);

  const startPolling = useCallback(() => {
    startBedrockPolling(videoId);
  }, [videoId, startBedrockPolling]);

  const stopPolling = useCallback(() => {
    stopBedrockPolling(videoId);
  }, [videoId, stopBedrockPolling]);

  const refresh = useCallback(async () => {
    await refreshVideoStatus(videoId);
  }, [videoId, refreshVideoStatus]);

  // Auto-start polling if no analysis and not failed
  useEffect(() => {
    if (!bedrockAnalysis && bedrockStatus !== 'failed' && bedrockStatus !== 'completed') {
      startPolling();
    }

    // Cleanup on unmount
    return () => {
      stopPolling();
    };
  }, [videoId, bedrockAnalysis, bedrockStatus, startPolling, stopPolling]);

  return {
    analysis: bedrockAnalysis,
    status: bedrockStatus,
    isLoading: bedrockStatus === 'uploading' || bedrockStatus === 'processing',
    isComplete: bedrockStatus === 'completed',
    isFailed: bedrockStatus === 'failed',
    hasAnalysis: !!bedrockAnalysis,
    startPolling,
    stopPolling,
    refresh
  };
}