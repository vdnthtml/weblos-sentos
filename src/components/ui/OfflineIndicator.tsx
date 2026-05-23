'use client';

import React from 'react';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useOfflineQueue } from '@/lib/offlineQueue';

export function OfflineIndicator() {
  const { isOnline, isSlowConnection, effectiveType } = useNetworkStatus();
  const { queue } = useOfflineQueue();

  if (isOnline && !isSlowConnection && queue.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      {!isOnline && (
        <div className="bg-red-600 text-white px-4 py-2 text-sm text-center">
          <div className="flex items-center justify-center space-x-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M18.364 5.636l-12.728 12.728m0-12.728l12.728 12.728"
              />
            </svg>
            <span>You&apos;re offline</span>
            {queue.length > 0 && (
              <span className="bg-red-700 px-2 py-1 rounded text-xs">
                {queue.length} action{queue.length !== 1 ? 's' : ''} queued
              </span>
            )}
          </div>
        </div>
      )}

      {isOnline && isSlowConnection && (
        <div className="bg-yellow-600 text-white px-4 py-2 text-sm text-center">
          <div className="flex items-center justify-center space-x-2">
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            <span>Slow connection detected ({effectiveType})</span>
          </div>
        </div>
      )}

      {isOnline && queue.length > 0 && (
        <div className="bg-blue-600 text-white px-4 py-2 text-sm text-center">
          <div className="flex items-center justify-center space-x-2">
            <svg
              className="w-4 h-4 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span>Processing {queue.length} queued action{queue.length !== 1 ? 's' : ''}...</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function OfflineQueueStatus() {
  const { isOnline } = useNetworkStatus();
  const { queue, clear, processQueue } = useOfflineQueue();

  if (queue.length === 0) {
    return null;
  }

  const handleClearQueue = () => {
    if (confirm('Are you sure you want to clear all queued actions? This cannot be undone.')) {
      clear();
    }
  };

  const handleRetryQueue = () => {
    processQueue();
  };

  return (
    <div className="fixed bottom-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-900">
          Queued Actions
        </h4>
        <span className="text-xs text-gray-500">
          {queue.length} item{queue.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
        {queue.slice(0, 3).map((action) => (
          <div key={action.id} className="text-xs text-gray-600 flex items-center justify-between">
            <span className="truncate">{action.type}</span>
            <span className="text-gray-400 ml-2">
              {action.retryCount > 0 && `(${action.retryCount}/${action.maxRetries})`}
            </span>
          </div>
        ))}
        {queue.length > 3 && (
          <div className="text-xs text-gray-400">
            +{queue.length - 3} more...
          </div>
        )}
      </div>

      <div className="flex space-x-2">
        {isOnline && (
          <button
            onClick={handleRetryQueue}
            className="flex-1 bg-blue-600 text-white text-xs px-3 py-1 rounded hover:bg-blue-700 transition-colors"
          >
            Retry Now
          </button>
        )}
        <button
          onClick={handleClearQueue}
          className="flex-1 bg-gray-600 text-white text-xs px-3 py-1 rounded hover:bg-gray-700 transition-colors"
        >
          Clear
        </button>
      </div>
    </div>
  );
}