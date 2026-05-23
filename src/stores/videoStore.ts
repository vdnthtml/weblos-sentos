import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { VideoAnalysis, VideoInput, ProcessingStatus } from '@/types/video';
import { ProcessingStatus as BedrockProcessingStatus } from '@/types/bedrock';
import { apiClient } from '@/lib/api';
import * as ga from '@/lib/googleAnalytics';
// Removed WebSocket service import - using polling for Bedrock updates only

interface VideoStore {
  // State
  videos: VideoAnalysis[];
  currentVideoId: string | null;
  isLoading: boolean;
  error: string | null;

  // Bedrock-specific state
  bedrockAnalysis: Record<string, string>; // videoId -> markdown analysis
  bedrockStatus: Record<string, BedrockProcessingStatus>; // videoId -> processing status
  pollingIntervals: Record<string, NodeJS.Timeout>; // videoId -> polling interval

  // Gemini-specific state
  geminiAnalysis: Record<string, string>; // videoId -> markdown analysis
  geminiStatus: Record<string, ProcessingStatus>; // videoId -> processing status

  // Actions
  uploadVideo: (input: VideoInput & { onProgress?: (progress: number) => void }) => Promise<string>;
  uploadVideoWithRedirect: (input: VideoInput & { onProgress?: (progress: number) => void }) => Promise<{ videoId: string; shouldRedirect: boolean }>;
  updateVideoStatus: (id: string, status: ProcessingStatus, progress: number) => void;
  updateBedrockStatus: (id: string, status: BedrockProcessingStatus) => void;
  setVideoAnalysis: (id: string, analysis: VideoAnalysis['analysis']) => void;
  setBedrockAnalysis: (id: string, analysis: string) => void;
  setGeminiAnalysis: (id: string, analysis: string) => void;
  setCurrentVideo: (id: string | null) => void;
  getCurrentVideo: () => VideoAnalysis | null;
  getVideoHistory: () => VideoAnalysis[];
  deleteVideo: (id: string) => void;
  fetchUserVideos: () => Promise<void>;
  subscribeToUpdates: (videoId: string) => void;
  unsubscribeFromUpdates: (videoId: string) => void;
  refreshVideoStatus: (videoId: string) => Promise<any>;
  startBedrockPolling: (videoId: string) => void;
  stopBedrockPolling: (videoId: string) => void;
  cancelVideoProcessing: (videoId: string) => Promise<void>;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  cleanup: () => void;
}

// Helper function to extract videoId and jobId from upload response (handles both single and multi-video responses)
function extractVideoIdAndJobId(response: {
  videoId?: string;
  jobId?: string;
  results?: Array<{ success?: boolean; videoId?: string; jobId?: string; filename?: string; s3Path?: string }>;
}): { videoId: string; jobId: string | undefined } | null {
  console.log('🔍 Extracting videoId from response:', JSON.stringify(response, null, 2));

  // Handle multi-file response format (backend returns results array)
  if (response.results && response.results.length > 0) {
    const firstResult = response.results[0];
    console.log('📦 First result:', firstResult);

    if (firstResult.videoId) {
      console.log('✅ Extracted videoId from results:', firstResult.videoId);
      return { videoId: firstResult.videoId, jobId: firstResult.jobId };
    }
  }

  // Handle single-file response format (direct videoId/jobId)
  if (response.videoId) {
    console.log('✅ Extracted videoId directly:', response.videoId);
    return { videoId: response.videoId, jobId: response.jobId };
  }

  console.error('❌ Failed to extract videoId from response:', response);
  return null;
}

export const useVideoStore = create<VideoStore>()(
  persist(
    (set, get) => ({
      // Initial state
      videos: [],
      currentVideoId: null,
      isLoading: false,
      error: null,

      // Bedrock-specific state
      bedrockAnalysis: {},
      bedrockStatus: {},
      pollingIntervals: {},

      // Gemini-specific state
      geminiAnalysis: {},
      geminiStatus: {},

      // Actions
      uploadVideo: async (input) => {
        set({ isLoading: true, error: null });

        try {
          let response;

          console.log('📤 Uploading video:', input.file ? input.file.name : input.url);

          if (input.file && input.platform === 'upload') {
            // Handle file upload with progress tracking
            response = await apiClient.uploadVideoFile(input.file, input.onProgress);
          } else if (input.url) {
            // Handle URL upload (existing functionality)
            response = await apiClient.uploadVideo(input.url);
          } else {
            throw new Error('Either file or URL must be provided');
          }

          console.log('📦 Upload response:', response);

          if (!response.success) {
            throw new Error(response.message || 'Failed to upload video');
          }

          // Handle both single-video response (old) and multi-video response (new)
          const extracted = extractVideoIdAndJobId(response);
          if (!extracted) {
            console.error('❌ Failed to extract videoId from response');
            throw new Error('No video ID received from server');
          }
          const { videoId, jobId } = extracted;

          console.log('✅ Video uploaded successfully:', videoId);

          // Track video upload in Google Analytics
          ga.trackVideoUpload(videoId, {
            fileSize: input.file?.size,
            source: input.file ? 'file' : 'youtube_url',
          });

          const newVideo: VideoAnalysis = {
            id: videoId,
            url: input.url || (input.file ? input.file.name : ''),
            platform: input.platform,
            title: input.file ? input.file.name : 'Processing...',
            status: 'analyzing',
            progress: 0,
            createdAt: new Date(),
            jobId: jobId,
          };

          set((state) => ({
            videos: [newVideo, ...state.videos],
            currentVideoId: videoId,
            isLoading: false,
          }));

          // Removed WebSocket subscription - using Bedrock polling only

          return videoId;
        } catch (error) {
          console.error('❌ Upload error in videoStore:', error);
          const errorMessage = error instanceof Error ? error.message : 'Upload failed';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      uploadVideoWithRedirect: async (input) => {
        set({ isLoading: true, error: null });

        try {
          let response;

          if (input.file && input.platform === 'upload') {
            response = await apiClient.uploadVideoFile(input.file);
          } else if (input.url) {
            response = await apiClient.uploadVideo(input.url);
          } else {
            throw new Error('Either file or URL must be provided');
          }

          if (!response.success) {
            throw new Error(response.message || 'Failed to upload video');
          }

          // Handle both single-video response (old) and multi-video response (new)
          const extracted = extractVideoIdAndJobId(response);
          if (!extracted) {
            throw new Error('No video ID received from server');
          }
          const { videoId, jobId } = extracted;

          const newVideo: VideoAnalysis = {
            id: videoId,
            url: input.url || (input.file ? input.file.name : ''),
            platform: input.platform,
            title: input.file ? input.file.name : 'Processing...',
            status: 'analyzing',
            progress: 0,
            createdAt: new Date(),
            jobId: jobId,
          };

          set((state) => ({
            videos: [newVideo, ...state.videos],
            currentVideoId: videoId,
            isLoading: false,
            bedrockStatus: {
              ...state.bedrockStatus,
              [videoId]: 'uploading'
            }
          }));

          // Start Bedrock polling immediately for real-time updates
          get().startBedrockPolling(videoId);

          return {
            videoId: videoId,
            shouldRedirect: true
          };
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Upload failed';
          set({ error: errorMessage, isLoading: false });
          throw error;
        }
      },

      updateVideoStatus: (id, status, progress) => {
        set((state) => ({
          videos: state.videos.map((video) =>
            video.id === id
              ? { ...video, status, progress }
              : video
          ),
        }));
      },

      updateBedrockStatus: (id, status) => {
        set((state) => ({
          bedrockStatus: {
            ...state.bedrockStatus,
            [id]: status
          }
        }));
      },

      setVideoAnalysis: (id, analysis) => {
        set((state) => ({
          videos: state.videos.map((video) =>
            video.id === id
              ? {
                ...video,
                analysis,
                status: 'completed' as ProcessingStatus,
                progress: 100,
                analyzedAt: new Date(),
              }
              : video
          ),
        }));
      },

      setBedrockAnalysis: (id, analysis) => {
        set((state) => ({
          bedrockAnalysis: {
            ...state.bedrockAnalysis,
            [id]: analysis
          },
          bedrockStatus: {
            ...state.bedrockStatus,
            [id]: 'completed'
          }
        }));
      },

      setGeminiAnalysis: (id, analysis) => {
        set((state) => ({
          geminiAnalysis: {
            ...state.geminiAnalysis,
            [id]: analysis
          },
          geminiStatus: {
            ...state.geminiStatus,
            [id]: 'completed'
          }
        }));
      },

      setCurrentVideo: (id) => set({ currentVideoId: id }),

      getCurrentVideo: () => {
        const state = get();
        return state.videos.find((v) => v.id === state.currentVideoId) || null;
      },

      getVideoHistory: () => {
        return get().videos.filter((v) => v.status === 'completed');
      },

      deleteVideo: (id) => {
        // Clean up all subscriptions and polling
        get().unsubscribeFromUpdates(id);
        get().stopBedrockPolling(id);

        set((state) => {
          const { [id]: removedAnalysis, ...remainingAnalysis } = state.bedrockAnalysis;
          const { [id]: removedStatus, ...remainingStatus } = state.bedrockStatus;

          return {
            videos: state.videos.filter((v) => v.id !== id),
            currentVideoId: state.currentVideoId === id ? null : state.currentVideoId,
            bedrockAnalysis: remainingAnalysis,
            bedrockStatus: remainingStatus,
          };
        });
      },

      fetchUserVideos: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.getUserVideos();

          if (response.success) {
            const videos: VideoAnalysis[] = response.videos.map(video => ({
              id: video.videoId,
              url: '', // URL not returned by backend
              platform: 'youtube' as const, // Default platform
              title: video.title,
              status: mapBackendStatus(video.status),
              progress: video.status === 'completed' ? 100 : 0,
              createdAt: new Date(video.createdAt),
              analyzedAt: video.completedAt ? new Date(video.completedAt) : undefined,
              // Add analysis results if available
              analysis: video.analysisResults.length > 0 ? {
                totalScenes: video.analysisResults.length,
                avgSceneDuration: Math.round(video.duration / Math.max(video.analysisResults.length, 1)),
                jargonDetections: 0,
                ramblingDetections: 0,
                clarityAnchors: 0,
                scenes: [], // Will be populated when viewing details
              } : undefined,
            }));

            set({ videos, isLoading: false });
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to fetch videos';

          // Handle authentication errors
          if (error instanceof Error && error.message === 'Authentication required') {
            set({ error: 'Please sign in to view your videos', isLoading: false });
            return;
          }

          set({ error: errorMessage, isLoading: false });
        }
      },

      subscribeToUpdates: (videoId) => {
        // Removed WebSocket subscription - using Bedrock polling only
        console.log('WebSocket subscription removed for:', videoId);
      },

      unsubscribeFromUpdates: (videoId) => {
        // Removed WebSocket unsubscription - using Bedrock polling only
        console.log('WebSocket unsubscription removed for:', videoId);
      },

      refreshVideoStatus: async (videoId: string) => {
        try {
          const statusResponse = await apiClient.getVideoStatus(videoId);

          if (statusResponse.success) {
            get().updateVideoStatus(
              videoId,
              mapBackendStatus(statusResponse.status || 'processing'),
              statusResponse.progress || 0
            );

            // If completed, also fetch and set analysis data
            if (statusResponse.status === 'completed') {
              const resultsResponse = await apiClient.getVideoResults(videoId);

              if (resultsResponse.success && resultsResponse.analysis) {
                // Priority 1: Gemini Data
                if (resultsResponse.analysis.gemini || resultsResponse.analysis.hasGeminiData) {
                  const geminiData = resultsResponse.analysis.gemini;
                  if (typeof geminiData === 'string') {
                    get().setGeminiAnalysis(videoId, geminiData);
                  }
                }

                // Priority 2: Bedrock Data (Legacy)
                if (resultsResponse.analysis.bedrock) {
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
                    get().setBedrockAnalysis(videoId, analysisText);
                  }
                }
              }
            }

            return statusResponse;
          }
        } catch (error) {
          console.error('Failed to refresh video status:', error);
        }
        return null;
      },

      startBedrockPolling: (videoId: string) => {
        // Clear existing polling if any
        get().stopBedrockPolling(videoId);

        const pollBedrock = async () => {
          try {
            const response = await apiClient.getVideoResults(videoId);

            if (response.success && response.analysis?.bedrock) {
              const bedrockData = response.analysis.bedrock;
              let analysisText = '';

              if (typeof bedrockData === 'string') {
                analysisText = bedrockData;
              } else if (bedrockData.analysis) {
                analysisText = bedrockData.analysis;
              } else if (bedrockData.data?.analysis) {
                analysisText = bedrockData.data.analysis;
              }

              if (analysisText) {
                get().setBedrockAnalysis(videoId, analysisText);
                get().stopBedrockPolling(videoId); // Stop polling once we have results
                return;
              }
            }

            // Check if processing failed
            const statusResponse = await apiClient.getVideoStatus(videoId);
            if (statusResponse.success && statusResponse.status === 'failed') {
              get().updateBedrockStatus(videoId, 'failed');
              get().stopBedrockPolling(videoId);
              return;
            }

            // Update status to processing if still running
            get().updateBedrockStatus(videoId, 'processing');

          } catch (error) {
            console.error('Bedrock polling error:', error);
            // Continue polling on error, but update status
            get().updateBedrockStatus(videoId, 'processing');
          }
        };

        // ❌ DISABLED: Old Bedrock polling system - replaced by WebSocket
        // Polling causes excessive server load and is no longer needed
        // WebSocket provides real-time Bedrock updates with zero polling overhead

        console.warn('⚠️ startBedrockPolling is DEPRECATED - Use WebSocket instead');

        // Don't start polling - this function should not be called anymore
        // If you see this warning, remove the call to startBedrockPolling
        return;

        // OLD CODE (kept for reference, but never executed):
        // pollBedrock();
        // const intervalId = setInterval(pollBedrock, 3000);
        // set((state) => ({
        //   pollingIntervals: {
        //     ...state.pollingIntervals,
        //     [videoId]: intervalId
        //   }
        // }));
      },

      stopBedrockPolling: (videoId: string) => {
        const state = get();
        const intervalId = state.pollingIntervals[videoId];

        if (intervalId) {
          clearInterval(intervalId);

          set((state) => {
            const { [videoId]: removed, ...remainingIntervals } = state.pollingIntervals;
            return {
              pollingIntervals: remainingIntervals
            };
          });
        }
      },

      cancelVideoProcessing: async (videoId) => {
        set({ isLoading: true, error: null });

        try {
          const response = await apiClient.cancelVideoProcessing(videoId);

          if (response.success) {
            get().updateVideoStatus(videoId, 'failed', 0);
            get().unsubscribeFromUpdates(videoId);
          }

          set({ isLoading: false });
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to cancel processing';
          set({ error: errorMessage, isLoading: false });
        }
      },

      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),

      // Cleanup function for component unmounting
      cleanup: () => {
        const state = get();
        // Clear all polling intervals
        Object.values(state.pollingIntervals).forEach(intervalId => {
          clearInterval(intervalId);
        });

        set({
          pollingIntervals: {}
        });
      },
    }),
    {
      name: 'helixar-videos',
      partialize: (state) => ({
        videos: state.videos.filter(v => v.status === 'completed'), // Only persist completed videos
      }),
    }
  )
);

// Helper functions
function mapBackendStatus(backendStatus: string): ProcessingStatus {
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

// Removed unused Step Functions transformation function - focusing on Bedrock data only

function transformBackendAnalysis(analysis: any, video: any): VideoAnalysis['analysis'] {
  // Focus exclusively on Bedrock data - Step Functions data is ignored per requirements 1.1, 1.2
  if (!analysis?.bedrock) {
    return {
      totalScenes: 0,
      avgSceneDuration: 0,
      jargonDetections: 0,
      ramblingDetections: 0,
      clarityAnchors: 0,
      scenes: [],
      aiInsights: 'No AI insights available'
    };
  }

  const bedrockData = analysis.bedrock;
  let aiInsights = 'No AI insights available';

  // Extract AI insights from Bedrock data only
  if (typeof bedrockData === 'string') {
    aiInsights = bedrockData;
  } else if (bedrockData.analysis) {
    aiInsights = bedrockData.analysis;
  } else if (bedrockData.data?.analysis) {
    aiInsights = bedrockData.data.analysis;
  } else if (bedrockData.response) {
    aiInsights = bedrockData.response;
  }

  // Return minimal structure - all parsing handled by BedrockAnalysisPanel
  return {
    totalScenes: 0, // Parsed from Bedrock markdown
    avgSceneDuration: 0, // Parsed from Bedrock markdown
    jargonDetections: 0, // Parsed from Bedrock markdown
    ramblingDetections: 0, // Parsed from Bedrock markdown
    clarityAnchors: 0, // Parsed from Bedrock markdown
    scenes: [], // Parsed from Bedrock markdown
    aiInsights
  };
}
