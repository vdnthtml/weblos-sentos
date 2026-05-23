import { useCallback, useEffect, useRef, useState } from 'react';
import { ProcessingStatus } from '@/types/bedrock';
import { apiClient } from '@/lib/api';
import { getWebSocketClient } from '@/lib/websocket';
import { ErrorHandler } from '@/lib/errorHandling';

export interface UseRealTimeUpdatesOptions {
  pollingInterval?: number;
  enableWebSocket?: boolean;
  autoStart?: boolean;
}

export interface RealTimeUpdateState {
  status: ProcessingStatus;
  analysis: string | null;
  connectionStatus: 'connecting' | 'connected' | 'disconnected' | 'error';
  isPolling: boolean;
  retryCount: number;
  lastUpdate: Date | null;
  progress: number;
}

export function useRealTimeUpdates(
  videoId: string,
  options: UseRealTimeUpdatesOptions = {}
) {
  const {
    pollingInterval = 3000,
    enableWebSocket = true,
    autoStart = true
  } = options;

  const [state, setState] = useState<RealTimeUpdateState>({
    status: 'uploading',
    analysis: null,
    connectionStatus: 'connecting',
    isPolling: false,
    retryCount: 0,
    lastUpdate: null,
    progress: 0
  });

  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastStatusRef = useRef<ProcessingStatus>('uploading');
  const startPollingRef = useRef<(() => void) | null>(null);
  const maxRetries = 5;

  // Update analysis
  const updateAnalysis = useCallback((analysis: string) => {
    setState(prev => ({
      ...prev,
      analysis,
      lastUpdate: new Date()
    }));
  }, []);

  // Update status
  const updateStatus = useCallback((status: ProcessingStatus) => {
    if (status !== lastStatusRef.current) {
      lastStatusRef.current = status;
      setState(prev => ({
        ...prev,
        status,
        lastUpdate: new Date()
      }));
    }
  }, []);

  // Update progress
  const updateProgress = useCallback((progress: number) => {
    setState(prev => ({
      ...prev,
      progress,
      lastUpdate: new Date()
    }));
  }, []);

  // Fetch latest analysis results
  const fetchLatestAnalysis = useCallback(async () => {
    try {
      const response = await apiClient.getVideoResults(videoId);

      if (response.success && response.analysis?.bedrock) {
        const bedrockData = response.analysis.bedrock;

        // Extract markdown analysis from Bedrock response
        let analysisText = '';
        if (typeof bedrockData === 'string') {
          analysisText = bedrockData;
        } else if (bedrockData.analysis) {
          analysisText = bedrockData.analysis;
        } else if (bedrockData.data?.analysis) {
          analysisText = bedrockData.data.analysis;
        }

        if (analysisText) {
          console.log(`📊 Updated Bedrock analysis for ${videoId}`);
          updateAnalysis(analysisText);
        }
      }
    } catch (error) {
      console.error('Failed to fetch latest analysis:', error);
    }
  }, [videoId, updateAnalysis]);

  // Track if we've already stopped polling (to avoid repeated logs)
  const hasStoppedPollingRef = useRef(false);

  // Enhanced WebSocket event handler with progress tracking
  const handleWebSocketUpdate = useCallback((data: any) => {
    // Check if data matches expected structure
    const { videoId: eventVideoId, stage, progress, message } = data;

    if (eventVideoId !== videoId) return;

    console.log(`🔄 WebSocket update for ${videoId}: ${stage} (${progress}%)`);

    // Update progress
    if (typeof progress === 'number') {
      updateProgress(progress);
      // Stop polling ONCE when WebSocket is actively sending updates
      if (!hasStoppedPollingRef.current) {
        hasStoppedPollingRef.current = true;
        stopPolling();
        console.log(`✅ WebSocket confirmed working for ${videoId}, switched to WebSocket-only mode`);
      }
      setState(prev => ({ ...prev, connectionStatus: 'connected', isPolling: false }));
    }

    // Map WebSocket stages to processing status with enhanced progress tracking
    let status: ProcessingStatus = 'processing';

    // Enhanced stage mapping
    if (stage === 'bedrock_completed' || stage === 'analysis_complete' || progress === 100) {
      status = 'completed';

      // Auto-refresh when analysis is complete
      console.log('🎉 Analysis complete! Auto-refreshing in 2 seconds...');
      setTimeout(() => {
        console.log('🔄 Auto-refreshing page to show results...');
        window.location.reload();
      }, 2000);

    } else if (stage === 'upload' || stage === 's3_storage') {
      status = 'uploading';
    } else if (stage === 'aggregator' || stage === 'combining') {
      status = 'processing';
    } else if (stage === 'bedrock' || stage === 'ai_analysis') {
      status = 'processing';
    } else if (message?.toLowerCase().includes('error') || message?.toLowerCase().includes('failed')) {
      status = 'failed';
    }

    updateStatus(status);

    // If Bedrock analysis is complete, fetch the latest results
    if (stage === 'bedrock_completed' || stage === 'analysis_complete' || status === 'completed') {
      fetchLatestAnalysis();
    }
  }, [videoId, updateStatus, updateProgress, fetchLatestAnalysis]);

  // Stop polling function (defined first to avoid circular dependency)
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }

    setState(prev => ({ ...prev, isPolling: false }));
    console.log(`⏹️ Stopped polling for ${videoId}`);
  }, [videoId]);

  // Polling mechanism
  const startPolling = useCallback(() => {
    if (pollingIntervalRef.current) return;

    console.log(`🔄 Starting polling for ${videoId} (interval: ${pollingInterval}ms)`);

    setState(prev => {
      if (prev.isPolling) return prev;
      return { ...prev, isPolling: true, connectionStatus: 'connecting' };
    });

    const poll = async () => {
      try {
        // Fetch both status and progress
        const [statusResponse, progressResponse] = await Promise.all([
          apiClient.getVideoStatus(videoId).catch(() => ({ success: false })),
          apiClient.getVideoProgress(videoId).catch(() => ({ success: false }))
        ]);

        if (statusResponse.success) {
          const status = mapBackendStatus(statusResponse.status);

          updateStatus(status);

          // Update progress if available
          if (progressResponse.success && progressResponse.progress !== undefined) {
            updateProgress(progressResponse.progress);
          }

          // Keep polling running - don't stop it (it's a reliable fallback)
          // WebSocket updates will come through handleWebSocketUpdate when available

          // If completed, fetch final analysis
          if (status === 'completed') {
            await fetchLatestAnalysis();
            stopPolling();
            return;
          }

          // If failed, stop polling
          if (status === 'failed') {
            stopPolling();
            return;
          }

          // Reset retry count on successful poll
          setState(prev => ({
            ...prev,
            retryCount: 0
          }));
        }
      } catch (error) {
        console.error('Polling error:', error);
        // Use inline error handling to avoid circular dependency
        const { shouldRetry, retryDelay } = ErrorHandler.handleConnectionError(
          error as Error,
          'polling',
          videoId
        );

        setState(prev => {
          const newRetryCount = prev.retryCount + 1;

          if (!shouldRetry || newRetryCount >= maxRetries) {
            console.error(`❌ Max polling retries reached for ${videoId}`);
            stopPolling();
            return {
              ...prev,
              connectionStatus: 'error',
              retryCount: newRetryCount
            };
          }

          console.log(`🔄 Retrying polling in ${retryDelay}ms (attempt ${newRetryCount}/${maxRetries})`);

          retryTimeoutRef.current = setTimeout(() => {
            setState(prev => ({ ...prev, connectionStatus: 'connecting' }));
            if (startPollingRef.current) {
              startPollingRef.current();
            }
          }, retryDelay);

          return {
            ...prev,
            connectionStatus: 'disconnected',
            retryCount: newRetryCount
          };
        });
      }
    };

    // Start immediate poll
    poll();

    // Set up interval
    pollingIntervalRef.current = setInterval(poll, pollingInterval);
  }, [videoId, pollingInterval, updateStatus, updateProgress, fetchLatestAnalysis, stopPolling]);


  // Update ref when startPolling changes
  useEffect(() => {
    startPollingRef.current = startPolling;
  }, [startPolling]);

  // Manual retry function
  const retry = useCallback(() => {
    setState(prev => ({ ...prev, retryCount: 0, connectionStatus: 'connecting' }));

    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }

    startPolling();
  }, [startPolling]);

  // Manual refresh function
  const refresh = useCallback(async () => {
    await fetchLatestAnalysis();
  }, [fetchLatestAnalysis]);

  // Initialize real-time updates
  useEffect(() => {
    if (!autoStart) return;

    console.log(`🚀 Initializing real-time updates for ${videoId}`);

    const wsClient = getWebSocketClient();

    // Always start polling (reliable fallback, always runs)
    startPolling();

    // Set up WebSocket subscription
    if (enableWebSocket) {
      // Subscribe to progress events
      wsClient.on('video:progress', handleWebSocketUpdate);

      // Subscribe to connection:established event to retry subscription when connected
      const onConnectionEstablished = () => {
        console.log(`🔌 WebSocket connected, subscribing to ${videoId}`);
        wsClient.subscribeToVideo(videoId);
        setState(prev => ({ ...prev, connectionStatus: 'connected' }));
      };

      wsClient.on('connection:established', onConnectionEstablished);

      // Try to subscribe immediately if already connected
      if (wsClient.isConnected()) {
        console.log(`🔌 WebSocket already connected, subscribing to ${videoId}`);
        wsClient.subscribeToVideo(videoId);
        setState(prev => ({ ...prev, connectionStatus: 'connected' }));
      } else {
        console.log(`📡 WebSocket not connected yet for ${videoId}, will subscribe on connect`);
        setState(prev => ({ ...prev, connectionStatus: 'connecting' }));
      }

      return () => {
        // Cleanup
        wsClient.off('connection:established', onConnectionEstablished);
        wsClient.off('video:progress', handleWebSocketUpdate);
        wsClient.unsubscribeFromVideo(videoId);
        stopPolling();
        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }
      };
    } else {
      console.log(`📡 WebSocket disabled, using polling only for ${videoId}`);
      setState(prev => ({ ...prev, connectionStatus: 'disconnected' }));
      
      return () => {
        stopPolling();
        if (retryTimeoutRef.current) {
          clearTimeout(retryTimeoutRef.current);
        }
      };
    }
  }, [videoId, enableWebSocket, autoStart, handleWebSocketUpdate, startPolling, stopPolling]);

  return {
    ...state,
    // Control functions
    start: startPolling,
    stop: stopPolling,
    retry,
    refresh,
    // Utility functions
    isConnected: state.connectionStatus === 'connected',
    hasError: state.connectionStatus === 'error',
    isComplete: state.status === 'completed',
    isFailed: state.status === 'failed'
  };
}

// Helper function to map backend status to frontend status
function mapBackendStatus(backendStatus: string): ProcessingStatus {
  switch (backendStatus.toLowerCase()) {
    case 'uploading':
      return 'uploading';
    case 'uploaded': // Treat uploaded as processing (waiting for next stage)
    case 'processing':
    case 'running':
      return 'processing';
    case 'completed':
    case 'succeeded':
      return 'completed';
    case 'failed':
    case 'timed_out':
    case 'aborted':
      return 'failed';
    default:
      return 'processing';
  }
}