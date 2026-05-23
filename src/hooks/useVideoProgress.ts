/**
 * Production-Grade Video Progress Hook
 * Single source of truth for video progress tracking
 * * Features:
 * - WebSocket-primary for real-time updates
 * - REST fallback for reliability
 * - Handles connection timing issues
 * - Zero polling overhead when WebSocket works
 */

import { useState, useEffect, useRef } from 'react';
import { getWebSocketClient } from '@/lib/websocket';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

export interface VideoProgressState {
  stage: 'upload' | 'processing' | 'analyzing' | 'complete' | 'failed';
  progress: number;
  message: string;
  estimatedSecondsLeft: number;
  isLoading: boolean;
  error: string | null;
  source: 'websocket' | 'rest' | 'initial';
}

const INITIAL_STATE: VideoProgressState = {
  stage: 'upload',
  progress: 0,
  message: '⏳ Loading progress...',
  estimatedSecondsLeft: 60,
  isLoading: true,
  error: null,
  source: 'initial'
};

export function useVideoProgress(videoId: string | null | undefined) {
  const [state, setState] = useState<VideoProgressState>(INITIAL_STATE);

  const { user } = useAuth();
  const hasReceivedWSUpdate = useRef(false);
  const lastWSUpdateTime = useRef<number>(0); // Track when last WebSocket update was received
  const wsConnected = useRef(false);
  const mountedRef = useRef(true);
  const stateRef = useRef(state); // ✅ FIX: Track latest state to avoid stale closures

  // ✅ FIX: Update ref whenever state changes
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Validate videoId
  const isValidVideoId = videoId && videoId !== 'undefined' && videoId !== 'null' && videoId.trim().length > 0;

  // ✅ Primary: WebSocket updates
  useEffect(() => {
    if (!user || !isValidVideoId) return;

    mountedRef.current = true;

    // Get client instance (don't initialize here to avoid loops)
    const wsClient = getWebSocketClient();

    // Wait for connection before subscribing
    const onConnect = () => {
      console.log('✅ [useVideoProgress] WebSocket connected, subscribing to video:', videoId);
      wsConnected.current = true;
      wsClient.subscribeToVideo(videoId);
    };

    // ✅ Unified progress event handler
    const onProgress = (data: any) => {
      if (data.videoId !== videoId) return;
      if (!mountedRef.current) return;

      console.log('📊 [useVideoProgress] Progress update:', {
        progress: data.progress,
        stage: data.stage,
        message: data.message
      });

      hasReceivedWSUpdate.current = true;
      lastWSUpdateTime.current = Date.now(); // Track when update was received

      // ✅ FIX: Ensure progress never goes backwards
      setState(prev => ({
        stage: data.stage,
        progress: Math.max(data.progress, prev.progress), // Never go backwards
        message: data.message,
        estimatedSecondsLeft: data.estimatedSecondsLeft || 0,
        isLoading: data.stage !== 'complete' && data.stage !== 'failed' && data.progress < 95,
        error: data.stage === 'failed' ? (data.error || data.message) : null,
        source: 'websocket'
      }));
    };

    // Handle completion event explicitly if separate
    const onAnalysisComplete = (data: any) => {
      if (data.videoId === videoId && mountedRef.current) {
        setState(prev => ({
          ...prev,
          stage: 'complete',
          progress: Math.max(95, prev.progress), // Use 95% as completion (not 100%)
          message: 'Analysis complete!',
          isLoading: false,
          source: 'websocket'
        }));
      }
    };

    // Handle disconnections
    const onDisconnect = () => {
      console.warn('⚠️ [useVideoProgress] WebSocket disconnected');
      wsConnected.current = false;
    };

    wsClient.on('connect', onConnect);
    wsClient.on('video:progress', onProgress);
    wsClient.on('analysis:complete', onAnalysisComplete);
    wsClient.on('disconnect', onDisconnect);

    // If already connected, subscribe immediately
    if (wsClient.isConnected()) {
      console.log('✅ [useVideoProgress] Already connected, subscribing immediately');
      wsConnected.current = true;
      wsClient.subscribeToVideo(videoId);
    }

    return () => {
      console.log('🔌 [useVideoProgress] Cleaning up WebSocket listeners');
      mountedRef.current = false;
      wsClient.off('connect', onConnect);
      wsClient.off('video:progress', onProgress);
      wsClient.off('analysis:complete', onAnalysisComplete);
      wsClient.off('disconnect', onDisconnect);
      wsClient.unsubscribeFromVideo(videoId);
    };
  }, [user, videoId, isValidVideoId]);

  // ✅ Initial progress fetch (immediate, no delay) - RUNS FIRST BEFORE WEBSOCKET
  useEffect(() => {
    if (!isValidVideoId) return;

    const fetchInitialProgress = async () => {
      try {
        console.log('🔍 [useVideoProgress] Fetching initial progress via REST...');
        const response = await apiClient.getVideoProgress(videoId);
        if (response.success && mountedRef.current) {
          console.log(`📊 [useVideoProgress] Initial progress: ${response.progress}% (${response.stage})`);
          
          // ✅ CRITICAL: Set state IMMEDIATELY to show current progress
          setState({
            stage: response.stage,
            progress: response.progress,
            message: response.message,
            estimatedSecondsLeft: response.estimatedSecondsLeft || 0,
            isLoading: response.stage !== 'complete' && response.stage !== 'failed' && response.progress < 95,
            error: response.stage === 'failed' ? response.message : null,
            source: 'rest'
          });
          
          // ✅ Mark that we have initial progress (prevents showing 0%)
          hasReceivedWSUpdate.current = false; // Will switch to true when WS updates come in
          lastWSUpdateTime.current = Date.now();
        }
      } catch (error) {
        console.error('❌ [useVideoProgress] Initial fetch failed:', error);
        // Show error state instead of loading indefinitely
        if (mountedRef.current) {
          setState(prev => ({
            ...prev,
            error: 'Failed to fetch progress. Retrying...',
            isLoading: true
          }));
        }
      }
    };

    // Fetch immediately on mount - THIS RUNS BEFORE WEBSOCKET SUBSCRIBES
    fetchInitialProgress();
  }, [videoId, isValidVideoId]);

  // ✅ Fallback: REST polling (only if WebSocket fails or hasn't updated recently)
  useEffect(() => {
    // ✅ CRITICAL: Only start polling if video is valid and still loading
    // ✅ FIX: Complete when stage === 'complete' OR progress >= 95% (not 100%)
    if (!isValidVideoId || 
        state.stage === 'complete' || 
        state.progress >= 95 ||
        state.stage === 'failed') {
      return;
    }

    // ✅ FIX: Don't start polling if isLoading is false (component might be unmounting or already complete)
    // But allow polling to continue even if isLoading becomes false temporarily
    if (!state.isLoading && state.stage !== 'analyzing' && state.progress < 95) {
      return;
    }

    let checkCount = 0;
    const maxChecks = 600; // Max 10 minutes (checking every 3s initially, then slowing down)
    let intervalId: NodeJS.Timeout | null = null;

    const stopPolling = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
        console.log('🛑 [useVideoProgress] Stopped polling - analysis complete');
      }
    };

    const checkInterval = async () => {
      checkCount++;

      // ✅ CRITICAL: Check if we should stop before making any requests
      // ✅ FIX: Complete when stage === 'complete' OR progress >= 95% (not 100%)
      const currentState = stateRef.current;
      if (currentState.stage === 'complete' || currentState.progress >= 95) {
        stopPolling();
        return;
      }
      
      if (currentState.stage === 'failed') {
        stopPolling();
        return;
      }

      // ✅ FIX: If WebSocket is working and recently updated, don't poll (reduce conflicts)
      // Only poll if WebSocket hasn't sent an update in the last 15 seconds
      const timeSinceLastWSUpdate = hasReceivedWSUpdate.current ? (Date.now() - lastWSUpdateTime.current) : Infinity;
      if (hasReceivedWSUpdate.current && timeSinceLastWSUpdate < 15000) {
        // WebSocket is active and recently updated (within 15s) - skip polling to avoid conflicts
        return;
      } else {
        // WebSocket not working or stale (>15s since last update), poll as fallback
        if (hasReceivedWSUpdate.current) {
          console.log(`🔄 [useVideoProgress] REST fallback check ${checkCount}/${maxChecks} (WS stale: ${Math.round(timeSinceLastWSUpdate/1000)}s ago)`);
        } else {
          console.log(`🔄 [useVideoProgress] REST fallback check ${checkCount}/${maxChecks} (WS never connected)`);
        }
      }

      try {
        const response = await apiClient.getVideoProgress(videoId);
        if (response.success && mountedRef.current) {
          // ✅ FIX: Complete when stage === 'complete' OR progress >= 95% (not 100%)
          if (response.stage === 'complete' || response.progress >= 95) {
            setState(prev => ({
              stage: 'complete',
              progress: Math.max(95, response.progress), // Use 95% as completion
              message: response.message || '✅ Analysis complete!',
              estimatedSecondsLeft: 0,
              isLoading: false,
              error: null,
              source: 'rest'
            }));
            stopPolling();
            return;
          }
          
          if (response.stage === 'failed') {
            setState(prev => ({
              ...prev,
              stage: 'failed',
              progress: 0,
              message: response.message,
              estimatedSecondsLeft: 0,
              isLoading: false,
              error: response.message,
              source: 'rest'
            }));
            stopPolling();
            return;
          }

          // ✅ FIX: Always update if progress is 95% or higher to ensure we catch completion
          // Only skip update if WebSocket is active AND progress hasn't increased AND stage hasn't changed
          setState(prev => {
            // Check if we should update based on previous state
            const shouldUpdate = !hasReceivedWSUpdate.current ||
              response.progress > prev.progress ||
              response.stage !== prev.stage ||
              response.progress >= 95 || // Always update near completion
              response.stage === 'complete'; // Always update on completion

            if (!shouldUpdate) {
              return prev; // No update needed
            }

            console.log('📊 [useVideoProgress] REST update:', response.progress, response.stage);
            const newState = {
              stage: response.stage,
              progress: Math.max(response.progress, prev.progress), // Never go backwards
              message: response.message,
              estimatedSecondsLeft: response.estimatedSecondsLeft || 0,
              // ✅ FIX: Complete when stage === 'complete' OR progress >= 95% (not 100%)
              isLoading: response.stage !== 'complete' && response.stage !== 'failed' && response.progress < 95,
              error: response.stage === 'failed' ? response.message : null,
              source: 'rest' as const
            };
            // Update ref immediately
            stateRef.current = newState;
            return newState;
          });
        }
      } catch (error) {
        console.error('❌ [useVideoProgress] REST fallback failed:', error);
        // Don't update state on error - keep showing last known progress
      }

      // Stop polling after max attempts
      if (checkCount >= maxChecks) {
        stopPolling();
      }
    };

    // ✅ FIX: Poll every 5 seconds (less frequent to reduce conflicts with WebSocket)
    intervalId = setInterval(checkInterval, 5000);

    return () => {
      stopPolling();
    };
  }, [videoId, isValidVideoId]); // ✅ FIX: Remove state dependencies to prevent effect from re-running on every state change

  return state;
}

















