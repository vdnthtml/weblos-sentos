'use client';

import { useEffect, useState } from 'react';
import { LoadingState, LoadingStatus } from './LoadingState';
import { useRealTimeUpdates } from '@/hooks/useRealTimeUpdates';
import { apiClient } from '@/lib/api';

export interface AnalysisLoadingStateProps {
  videoId: string;
  onAnalysisComplete?: (analysis: string, source?: 'gemini' | 'bedrock') => void;
  onError?: (error: string) => void;
  initialStatus?: LoadingStatus;
}

export function AnalysisLoadingState({
  videoId,
  onAnalysisComplete,
  onError,
  initialStatus = 'processing'
}: AnalysisLoadingStateProps) {
  const [status, setStatus] = useState<LoadingStatus>(initialStatus);
  const [estimatedTime, setEstimatedTime] = useState<number>();
  const [errorMessage, setErrorMessage] = useState<string>();

  // Use real-time updates hook (reduced polling interval, WebSocket preferred)
  const realTimeState = useRealTimeUpdates(videoId, {
    pollingInterval: 1000, // Faster polling as fallback (1s instead of 3s)
    enableWebSocket: true,
    autoStart: true
  });

  const [startTime] = useState(Date.now());

  // Handle status updates from real-time hook
  useEffect(() => {
    // Map ProcessingStatus to LoadingStatus
    let newStatus: LoadingStatus;
    switch (realTimeState.status) {
      case 'uploading':
        newStatus = 'uploading';
        break;
      case 'processing':
        newStatus = 'processing';
        break;
      case 'failed':
        newStatus = 'failed';
        break;
      case 'completed':
        // When completed, we don't show loading anymore
        return;
      default:
        newStatus = 'processing';
    }

    setStatus(newStatus);
  }, [realTimeState.status]);

  // Handle analysis updates
  useEffect(() => {
    if (realTimeState.analysis && onAnalysisComplete) {
      onAnalysisComplete(realTimeState.analysis, 'bedrock');
    }
  }, [realTimeState.analysis, onAnalysisComplete]);

  // Check for Gemini analysis when completed (fallback if hook doesn't find it)
  useEffect(() => {
    const checkForGeminiAnalysis = async () => {
      if (realTimeState.status === 'completed' && !realTimeState.analysis) {
        try {
          console.log('🔍 Checking for Gemini analysis...');
          const response = await apiClient.getVideoResults(videoId);

          if (response.success && response.analysis?.gemini) {
            console.log('✅ Found Gemini analysis!');
            const geminiAnalysis = typeof response.analysis.gemini === 'string'
              ? response.analysis.gemini
              : JSON.stringify(response.analysis.gemini);

            if (onAnalysisComplete) {
              onAnalysisComplete(geminiAnalysis, 'gemini');
            }
          } else {
            console.warn('⚠️ No Gemini analysis found:', response);
            setStatus('failed');
            setErrorMessage('Analysis completed but no results were found.');
            if (onError) onError('Analysis completed but no results were found.');
          }
        } catch (error) {
          console.error('❌ Failed to fetch Gemini analysis:', error);
          setStatus('failed');
          setErrorMessage('Failed to retrieve analysis results.');
          if (onError) onError('Failed to retrieve analysis results.');
        }
      }
    };

    checkForGeminiAnalysis();
  }, [realTimeState.status, realTimeState.analysis, videoId, onAnalysisComplete, onError]);

  // Handle connection errors
  useEffect(() => {
    if (realTimeState.hasError) {
      setStatus('failed');
      setErrorMessage('Connection error occurred');
      if (onError) {
        onError('Connection error occurred');
      }
    }
  }, [realTimeState.hasError, onError]);

  // Estimate time based on progress
  useEffect(() => {
    if (realTimeState.progress > 0 && realTimeState.progress < 100) {
      const elapsed = Date.now() - startTime;
      const totalEstimated = (elapsed / realTimeState.progress) * 100;
      const remaining = Math.max(0, totalEstimated - elapsed);
      setEstimatedTime(Math.round(remaining / 1000));
    }
  }, [realTimeState.progress, startTime]);

  const handleRetry = () => {
    setStatus('processing');
    setErrorMessage(undefined);
    setEstimatedTime(undefined);
    realTimeState.retry();
  };

  return (
    <LoadingState
      status={status}
      progress={realTimeState.progress}
      estimatedTime={estimatedTime}
      videoId={videoId}
      onRetry={handleRetry}
      errorMessage={errorMessage}
    />
  );
}