import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useVideoStore } from '@/stores';
import { apiClient } from '@/lib/api';
import { VideoInput } from '@/types';

export function useVideoAnalysis() {
  const router = useRouter();
  const uploadVideoWithRedirect = useVideoStore((state) => state.uploadVideoWithRedirect);
  const updateVideoStatus = useVideoStore((state) => state.updateVideoStatus);
  const updateBedrockStatus = useVideoStore((state) => state.updateBedrockStatus);
  const setVideoAnalysis = useVideoStore((state) => state.setVideoAnalysis);
  const setBedrockAnalysis = useVideoStore((state) => state.setBedrockAnalysis);
  const startBedrockPolling = useVideoStore((state) => state.startBedrockPolling);
  const stopBedrockPolling = useVideoStore((state) => state.stopBedrockPolling);
  const subscribeToUpdates = useVideoStore((state) => state.subscribeToUpdates);

  // New upload with immediate redirect functionality
  const uploadAndRedirect = useCallback(
    async (input: VideoInput) => {
      try {
        const { videoId, shouldRedirect } = await uploadVideoWithRedirect(input);
        
        if (shouldRedirect) {
          // Immediately redirect to analysis page
          router.push(`/analysis/${videoId}`);
        }
        
        return videoId;
      } catch (error) {
        console.error('Upload and redirect failed:', error);
        throw error;
      }
    },
    [router, uploadVideoWithRedirect]
  );

  const startAnalysis = useCallback(
    async (videoId: string, url: string, platform: 'youtube' | 'instagram') => {
      try {
        // Subscribe to WebSocket updates for real-time progress
        subscribeToUpdates(videoId);

        // Start Bedrock-specific polling for real-time updates
        startBedrockPolling(videoId);

        // Poll for status updates until completion
        const pollStatus = async () => {
          try {
            const statusResponse = await apiClient.getVideoStatus(videoId);
            
            if (statusResponse.success) {
              updateVideoStatus(videoId, mapBackendStatus(statusResponse.status), statusResponse.progress);
              
              if (statusResponse.status === 'completed') {
                // Fetch final results - focus only on Bedrock data
                const resultsResponse = await apiClient.getVideoResults(videoId);
                
                if (resultsResponse.success && resultsResponse.analysis?.bedrock) {
                  const bedrockData = resultsResponse.analysis.bedrock;
                  let analysisText = '';
                  
                  if (typeof bedrockData === 'string') {
                    analysisText = bedrockData;
                  } else if (bedrockData.analysis) {
                    analysisText = bedrockData.analysis;
                  } else if (bedrockData.data?.analysis) {
                    analysisText = bedrockData.data.analysis;
                  }

                  if (analysisText) {
                    setBedrockAnalysis(videoId, analysisText);
                  }
                }
                
                // Stop polling
                stopBedrockPolling(videoId);
                return;
              } else if (statusResponse.status === 'failed') {
                updateVideoStatus(videoId, 'failed', 0);
                updateBedrockStatus(videoId, 'failed');
                stopBedrockPolling(videoId);
                return;
              }
              
              // Continue polling if still processing
              setTimeout(pollStatus, 3000); // Poll every 3 seconds
            }
          } catch (error) {
            console.error('Status polling error:', error);
            // Retry after delay
            setTimeout(pollStatus, 5000);
          }
        };

        // Start polling
        pollStatus();
        
      } catch (error) {
        console.error('Analysis failed:', error);
        updateVideoStatus(videoId, 'failed', 0);
        updateBedrockStatus(videoId, 'failed');
        stopBedrockPolling(videoId);
      }
    },
    [updateVideoStatus, updateBedrockStatus, setBedrockAnalysis, startBedrockPolling, stopBedrockPolling, subscribeToUpdates]
  );

  const cancelAnalysis = useCallback(
    async (videoId: string) => {
      try {
        const response = await apiClient.cancelVideoProcessing(videoId);
        if (response.success) {
          updateVideoStatus(videoId, 'failed', 0);
          updateBedrockStatus(videoId, 'failed');
          stopBedrockPolling(videoId);
        }
      } catch (error) {
        console.error('Cancel failed:', error);
      }
    },
    [updateVideoStatus, updateBedrockStatus, stopBedrockPolling]
  );

  return { 
    uploadAndRedirect, 
    startAnalysis, 
    cancelAnalysis 
  };
}

// Helper functions
function mapBackendStatus(backendStatus: string): 'idle' | 'analyzing' | 'completed' | 'failed' {
  switch (backendStatus) {
    case 'uploading':
    case 'processing':
      return 'analyzing';
    case 'completed':
      return 'completed';
    case 'failed':
      return 'failed';
    default:
      return 'idle';
  }
}








