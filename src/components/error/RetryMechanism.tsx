'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { RefreshCw, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

interface RetryMechanismProps {
  onRetry: () => Promise<void>;
  maxRetries?: number;
  baseDelay?: number;
  backoffMultiplier?: number;
  autoRetry?: boolean;
  retryCondition?: () => boolean;
  onMaxRetriesReached?: () => void;
  onSuccess?: () => void;
  children?: React.ReactNode;
}

interface RetryState {
  isRetrying: boolean;
  retryCount: number;
  nextRetryIn: number;
  lastError: Error | null;
  hasSucceeded: boolean;
}

export function RetryMechanism({
  onRetry,
  maxRetries = 3,
  baseDelay = 1000,
  backoffMultiplier = 2,
  autoRetry = false,
  retryCondition,
  onMaxRetriesReached,
  onSuccess,
  children
}: RetryMechanismProps) {
  const [state, setState] = useState<RetryState>({
    isRetrying: false,
    retryCount: 0,
    nextRetryIn: 0,
    lastError: null,
    hasSucceeded: false
  });

  const [countdownTimer, setCountdownTimer] = useState<NodeJS.Timeout | null>(null);
  const [retryTimer, setRetryTimer] = useState<NodeJS.Timeout | null>(null);

  // Calculate delay with exponential backoff
  const calculateDelay = useCallback((attempt: number) => {
    return Math.min(baseDelay * Math.pow(backoffMultiplier, attempt), 30000); // Max 30 seconds
  }, [baseDelay, backoffMultiplier]);

  // Perform retry attempt
  const performRetry = useCallback(async () => {
    if (state.retryCount >= maxRetries) {
      onMaxRetriesReached?.();
      return;
    }

    setState(prev => ({
      ...prev,
      isRetrying: true,
      lastError: null
    }));

    try {
      await onRetry();
      
      setState(prev => ({
        ...prev,
        isRetrying: false,
        hasSucceeded: true,
        lastError: null
      }));

      onSuccess?.();
    } catch (error) {
      const newRetryCount = state.retryCount + 1;
      
      setState(prev => ({
        ...prev,
        isRetrying: false,
        retryCount: newRetryCount,
        lastError: error as Error
      }));

      // Schedule next retry if we haven't reached max attempts
      if (newRetryCount < maxRetries && (autoRetry || (retryCondition && retryCondition()))) {
        scheduleNextRetry(newRetryCount);
      } else if (newRetryCount >= maxRetries) {
        onMaxRetriesReached?.();
      }
    }
  }, [state.retryCount, maxRetries, onRetry, onSuccess, onMaxRetriesReached, autoRetry, retryCondition]);

  // Schedule next retry with countdown
  const scheduleNextRetry = useCallback((attempt: number) => {
    const delay = calculateDelay(attempt);
    
    setState(prev => ({
      ...prev,
      nextRetryIn: Math.ceil(delay / 1000)
    }));

    // Countdown timer
    const countdown = setInterval(() => {
      setState(prev => {
        if (prev.nextRetryIn <= 1) {
          clearInterval(countdown);
          return { ...prev, nextRetryIn: 0 };
        }
        return { ...prev, nextRetryIn: prev.nextRetryIn - 1 };
      });
    }, 1000);

    setCountdownTimer(countdown);

    // Retry timer
    const retry = setTimeout(() => {
      performRetry();
    }, delay);

    setRetryTimer(retry);
  }, [calculateDelay, performRetry]);

  // Manual retry trigger
  const manualRetry = useCallback(() => {
    // Clear any existing timers
    if (countdownTimer) {
      clearInterval(countdownTimer);
      setCountdownTimer(null);
    }
    if (retryTimer) {
      clearTimeout(retryTimer);
      setRetryTimer(null);
    }

    setState(prev => ({
      ...prev,
      nextRetryIn: 0
    }));

    performRetry();
  }, [countdownTimer, retryTimer, performRetry]);

  // Reset retry state
  const reset = useCallback(() => {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      setCountdownTimer(null);
    }
    if (retryTimer) {
      clearTimeout(retryTimer);
      setRetryTimer(null);
    }

    setState({
      isRetrying: false,
      retryCount: 0,
      nextRetryIn: 0,
      lastError: null,
      hasSucceeded: false
    });
  }, [countdownTimer, retryTimer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (countdownTimer) clearInterval(countdownTimer);
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [countdownTimer, retryTimer]);

  // Auto-retry on mount if enabled
  useEffect(() => {
    if (autoRetry && state.retryCount === 0 && !state.hasSucceeded && !state.isRetrying) {
      performRetry();
    }
  }, [autoRetry, performRetry, state.retryCount, state.hasSucceeded, state.isRetrying]);

  const canRetry = state.retryCount < maxRetries && !state.isRetrying && !state.hasSucceeded;
  const isWaitingForRetry = state.nextRetryIn > 0;

  return (
    <div className="space-y-4">
      {children}
      
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
        <div className="flex items-center space-x-3">
          {state.hasSucceeded ? (
            <CheckCircle className="w-5 h-5 text-green-500" />
          ) : state.isRetrying ? (
            <RefreshCw className="w-5 h-5 text-blue-500 animate-spin" />
          ) : state.lastError ? (
            <AlertTriangle className="w-5 h-5 text-red-500" />
          ) : (
            <Clock className="w-5 h-5 text-gray-500" />
          )}
          
          <div>
            <div className="text-sm font-medium text-gray-900">
              {state.hasSucceeded ? (
                'Operation Successful'
              ) : state.isRetrying ? (
                'Retrying...'
              ) : state.lastError ? (
                `Attempt ${state.retryCount} failed`
              ) : (
                'Ready to retry'
              )}
            </div>
            
            <div className="text-xs text-gray-600">
              {state.hasSucceeded ? (
                'The operation completed successfully'
              ) : isWaitingForRetry ? (
                `Next retry in ${state.nextRetryIn} seconds`
              ) : state.lastError ? (
                state.lastError.message
              ) : (
                `${state.retryCount}/${maxRetries} attempts used`
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {canRetry && !isWaitingForRetry && (
            <button
              onClick={manualRetry}
              className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Retry Now
            </button>
          )}
          
          {(state.retryCount > 0 || state.hasSucceeded) && (
            <button
              onClick={reset}
              className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Progress indicator */}
      {maxRetries > 1 && (
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${
              state.hasSucceeded
                ? 'bg-green-500'
                : state.retryCount >= maxRetries
                ? 'bg-red-500'
                : 'bg-blue-500'
            }`}
            style={{
              width: `${Math.min((state.retryCount / maxRetries) * 100, 100)}%`
            }}
          />
        </div>
      )}

      {/* Countdown progress for auto-retry */}
      {isWaitingForRetry && (
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div
            className="h-1 bg-blue-500 rounded-full transition-all duration-1000 ease-linear"
            style={{
              width: `${100 - (state.nextRetryIn / Math.ceil(calculateDelay(state.retryCount) / 1000)) * 100}%`
            }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Hook for using retry mechanism in components
 */
export function useRetryMechanism(
  operation: () => Promise<void>,
  options: {
    maxRetries?: number;
    baseDelay?: number;
    backoffMultiplier?: number;
    autoRetry?: boolean;
  } = {}
) {
  const [retryState, setRetryState] = useState<RetryState>({
    isRetrying: false,
    retryCount: 0,
    nextRetryIn: 0,
    lastError: null,
    hasSucceeded: false
  });

  const {
    maxRetries = 3,
    baseDelay = 1000,
    backoffMultiplier = 2,
    autoRetry = false
  } = options;

  const retry = useCallback(async () => {
    if (retryState.retryCount >= maxRetries) return;

    setRetryState(prev => ({
      ...prev,
      isRetrying: true,
      lastError: null
    }));

    try {
      await operation();
      setRetryState(prev => ({
        ...prev,
        isRetrying: false,
        hasSucceeded: true
      }));
    } catch (error) {
      setRetryState(prev => ({
        ...prev,
        isRetrying: false,
        retryCount: prev.retryCount + 1,
        lastError: error as Error
      }));
    }
  }, [operation, retryState.retryCount, maxRetries]);

  const reset = useCallback(() => {
    setRetryState({
      isRetrying: false,
      retryCount: 0,
      nextRetryIn: 0,
      lastError: null,
      hasSucceeded: false
    });
  }, []);

  return {
    ...retryState,
    retry,
    reset,
    canRetry: retryState.retryCount < maxRetries && !retryState.isRetrying && !retryState.hasSucceeded
  };
}