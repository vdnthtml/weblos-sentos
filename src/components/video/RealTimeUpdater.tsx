'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { apiClient } from '@/lib/api';
import { wsClient } from '@/lib/websocket';
import { ProcessingStatus } from '@/types/bedrock';

export interface RealTimeUpdaterProps {
  videoId: string;
  onAnalysisUpdate: (analysis: string) => void;
  onStatusChange: (status: ProcessingStatus) => void;
  pollingInterval?: number;
  enableWebSocket?: boolean;
}

interface ProcessingUpdate {
  status: ProcessingStatus;
  progress: number;
  bedrockData?: any;
  errorMessage?: string;
}

export function RealTimeUpdater({
  videoId,
  onAnalysisUpdate,
  onStatusChange,
  pollingInterval = 3000,
  enableWebSocket = true
}: RealTimeUpdaterProps) {
  const [isPolling, setIsPolling] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('connecting');
  const [retryCount, setRetryCount] = useState(0);
  const maxRetries = 5;
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastStatusRef = useRef<ProcessingStatus>('uploading');
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // WebSocket event handler
  const handleWebSocketUpdate = useCallback((event: Event) => {
    const customEvent = event as CustomEvent;
    const { videoId: eventVideoId, stage, progress, message } = customEvent.detail;
    
    if (eventVideoId !== videoId) return;

    console.log(`🔄 WebSocket update for ${videoId}: ${stage} (${progress}%)`);

    // Map WebSocket stages to processing status
    let status: ProcessingStatus = 'processing';
    
    if (stage === 'bedrock_completed' || stage === 'analysis_complete') {
      status = 'completed';
    } else if (stage === 'upload' || stage === 's3_storage') {
      status = 'uploading';
    } else if (message?.toLowerCase().includes('error') || message?.toLowerCase().includes('failed')) {
      status = 'failed';
    }

    // Only update if status changed
    if (status !== lastStatusRef.current) {
      lastStatusRef.current = status;
      onStatusChange(status);
    }

    // If Bedrock analysis is complete, fetch the latest results
    if (stage === 'bedrock_completed' || stage === 'analysis_complete') {
      fetchLatestAnalysis();
    }
  }, [videoId, onStatusChange]);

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
          onAnalysisUpdate(analysisText);
        }
      }
    } catch (error) {
      console.error('Failed to fetch latest analysis:', error);
    }
  }, [videoId, onAnalysisUpdate]);

  // Polling mechanism
  const startPolling = useCallback(() => {
    if (isPolling || pollingIntervalRef.current) return;

    console.log(`🔄 Starting polling for ${videoId} (interval: ${pollingInterval}ms)`);
    setIsPolling(true);

    const poll = async () => {
      try {
        const statusResponse = await apiClient.getVideoStatus(videoId);
        
        if (statusResponse.success) {
          const status = mapBackendStatus(statusResponse.status);
          
          // Update status if changed
          if (status !== lastStatusRef.current) {
            lastStatusRef.current = status;
            onStatusChange(status);
            console.log(`📊 Status update for ${videoId}: ${status}`);
          }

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
          setRetryCount(0);
          setConnectionStatus('connected');
        }
      } catch (error) {
        console.error('Polling error:', error);
        handlePollingError();
      }
    };

    // Start immediate poll
    poll();

    // Set up interval
    pollingIntervalRef.current = setInterval(poll, pollingInterval);
  }, [videoId, pollingInterval, isPolling, onStatusChange, fetchLatestAnalysis]);

  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    setIsPolling(false);
    console.log(`⏹️ Stopped polling for ${videoId}`);
  }, [videoId]);

  // Handle polling errors with exponential backoff
  const handlePollingError = useCallback(() => {
    const newRetryCount = retryCount + 1;
    setRetryCount(newRetryCount);

    if (newRetryCount >= maxRetries) {
      console.error(`❌ Max polling retries reached for ${videoId}`);
      setConnectionStatus('error');
      stopPolling();
      return;
    }

    setConnectionStatus('disconnected');
    
    // Exponential backoff: 2^retryCount * 1000ms
    const backoffDelay = Math.pow(2, newRetryCount) * 1000;
    console.log(`🔄 Retrying polling in ${backoffDelay}ms (attempt ${newRetryCount}/${maxRetries})`);

    retryTimeoutRef.current = setTimeout(() => {
      setConnectionStatus('connecting');
      startPolling();
    }, backoffDelay);
  }, [retryCount, maxRetries, videoId, stopPolling, startPolling]);

  // Initialize real-time updates
  useEffect(() => {
    console.log(`🚀 Initializing real-time updates for ${videoId}`);

    // Set up WebSocket if enabled and available
    if (enableWebSocket && wsClient.isConnected()) {
      console.log(`🔌 Setting up WebSocket for ${videoId}`);
      wsClient.subscribeToVideo(videoId);
      window.addEventListener('processing-update', handleWebSocketUpdate as EventListener);
      setConnectionStatus('connected');
    } else {
      console.log(`📡 WebSocket not available, using polling only for ${videoId}`);
      setConnectionStatus('disconnected');
    }

    // Always start polling as fallback
    startPolling();

    return () => {
      // Cleanup
      if (enableWebSocket) {
        wsClient.unsubscribeFromVideo(videoId);
        window.removeEventListener('processing-update', handleWebSocketUpdate as EventListener);
      }
      
      stopPolling();
      
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
    };
  }, [videoId, enableWebSocket, handleWebSocketUpdate, startPolling, stopPolling]);

  // Provide connection status for debugging (optional)
  return (
    <div className="hidden" data-testid="real-time-updater">
      <span data-connection-status={connectionStatus} />
      <span data-polling-active={isPolling} />
      <span data-retry-count={retryCount} />
    </div>
  );
}

// Helper function to map backend status to frontend status
function mapBackendStatus(backendStatus: string): ProcessingStatus {
  switch (backendStatus.toLowerCase()) {
    case 'uploaded':
    case 'uploading':
      return 'uploading';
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

export default RealTimeUpdater;