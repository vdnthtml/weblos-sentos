'use client';

import React, { useState } from 'react';
import { 
  AlertCircle, 
  RefreshCw, 
  Play, 
  Wifi, 
  Lock, 
  FileX, 
  Clock,
  ExternalLink 
} from 'lucide-react';

interface VideoStreamingErrorFallbackProps {
  error: Error;
  videoUrl?: string;
  onRetry?: () => void;
  onUrlRefresh?: () => Promise<string>;
  retryCount?: number;
  maxRetries?: number;
  videoId?: string;
}

export function VideoStreamingErrorFallback({
  error,
  videoUrl,
  onRetry,
  onUrlRefresh,
  retryCount = 0,
  maxRetries = 3,
  videoId
}: VideoStreamingErrorFallbackProps) {
  const [isRetrying, setIsRetrying] = useState(false);
  const [isRefreshingUrl, setIsRefreshingUrl] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handleRetry = async () => {
    if (!onRetry) return;
    
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  const handleUrlRefresh = async () => {
    if (!onUrlRefresh) return;
    
    setIsRefreshingUrl(true);
    try {
      await onUrlRefresh();
    } finally {
      setIsRefreshingUrl(false);
    }
  };

  const getErrorConfig = () => {
    const errorMessage = error.message.toLowerCase();

    if (errorMessage.includes('403') || errorMessage.includes('forbidden')) {
      return {
        icon: <Lock className="w-12 h-12 text-red-500" />,
        title: 'Access Denied',
        message: 'The video URL has expired or access is restricted.',
        color: 'red',
        showUrlRefresh: true,
        showRetry: false,
        actionText: 'Refresh Video URL'
      };
    }

    if (errorMessage.includes('404') || errorMessage.includes('not found')) {
      return {
        icon: <FileX className="w-12 h-12 text-orange-500" />,
        title: 'Video Not Found',
        message: 'The video file could not be found. It may have been moved or deleted.',
        color: 'orange',
        showUrlRefresh: false,
        showRetry: true,
        actionText: 'Try Again'
      };
    }

    if (errorMessage.includes('network') || errorMessage.includes('connection')) {
      return {
        icon: <Wifi className="w-12 h-12 text-blue-500" />,
        title: 'Connection Error',
        message: 'Unable to connect to the video server. Please check your internet connection.',
        color: 'blue',
        showUrlRefresh: false,
        showRetry: true,
        actionText: 'Retry Connection'
      };
    }

    if (errorMessage.includes('timeout')) {
      return {
        icon: <Clock className="w-12 h-12 text-yellow-500" />,
        title: 'Connection Timeout',
        message: 'The video is taking too long to load. This may be due to a slow connection.',
        color: 'yellow',
        showUrlRefresh: false,
        showRetry: true,
        actionText: 'Try Again'
      };
    }

    // Generic video error
    return {
      icon: <Play className="w-12 h-12 text-gray-500" />,
      title: 'Video Playback Error',
      message: 'There was an issue loading the video. Please try again.',
      color: 'gray',
      showUrlRefresh: !!onUrlRefresh,
      showRetry: true,
      actionText: 'Retry Playback'
    };
  };

  const config = getErrorConfig();
  const canRetry = retryCount < maxRetries;

  return (
    <div className="w-full aspect-video bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
      <div className="text-center text-white p-8 max-w-md">
        {/* Error Icon */}
        <div className="flex justify-center mb-4">
          {config.icon}
        </div>

        {/* Title and Message */}
        <h3 className="text-xl font-semibold mb-2">
          {config.title}
        </h3>
        <p className="text-gray-300 mb-6">
          {config.message}
        </p>

        {/* Retry Count Indicator */}
        {retryCount > 0 && (
          <p className="text-sm text-gray-400 mb-4">
            Attempt {retryCount} of {maxRetries}
          </p>
        )}

        {/* Video ID for debugging */}
        {videoId && (
          <p className="text-xs text-gray-500 mb-4">
            Video ID: {videoId}
          </p>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {/* URL Refresh Button (for expired signed URLs) */}
          {config.showUrlRefresh && onUrlRefresh && (
            <button
              onClick={handleUrlRefresh}
              disabled={isRefreshingUrl}
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            >
              {isRefreshingUrl ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Refreshing URL...</span>
                </>
              ) : (
                <>
                  <ExternalLink className="w-4 h-4" />
                  <span>Refresh Video URL</span>
                </>
              )}
            </button>
          )}

          {/* Retry Button */}
          {config.showRetry && onRetry && canRetry && (
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
                config.color === 'red'
                  ? 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500'
                  : config.color === 'blue'
                  ? 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500'
                  : config.color === 'yellow'
                  ? 'bg-yellow-600 hover:bg-yellow-700 text-white focus:ring-yellow-500'
                  : 'bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500'
              }`}
            >
              {isRetrying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Retrying...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>{config.actionText}</span>
                </>
              )}
            </button>
          )}

          {/* Max retries reached */}
          {!canRetry && retryCount >= maxRetries && (
            <div className="text-center">
              <p className="text-sm text-gray-400 mb-3">
                Maximum retry attempts reached
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                Reload Page
              </button>
            </div>
          )}

          {/* Show error details toggle */}
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-sm text-gray-400 hover:text-gray-300 underline"
          >
            {showDetails ? 'Hide Details' : 'Show Error Details'}
          </button>
        </div>

        {/* Error Details */}
        {showDetails && (
          <div className="mt-6 p-4 bg-gray-800 rounded-lg text-left">
            <h4 className="text-sm font-medium text-gray-300 mb-2">
              Technical Details
            </h4>
            <div className="text-xs text-gray-400 space-y-1">
              <p><strong>Error:</strong> {error.message}</p>
              {videoUrl && (
                <p><strong>URL:</strong> {videoUrl.substring(0, 50)}...</p>
              )}
              <p><strong>Retry Count:</strong> {retryCount}</p>
              <p><strong>Timestamp:</strong> {new Date().toLocaleString()}</p>
            </div>
          </div>
        )}

        {/* Troubleshooting Tips */}
        <div className="mt-6 text-left">
          <details className="text-sm text-gray-400">
            <summary className="cursor-pointer font-medium hover:text-gray-300">
              Troubleshooting Tips
            </summary>
            <div className="mt-2 space-y-2 text-xs">
              <p>• Check your internet connection</p>
              <p>• Try refreshing the page</p>
              <p>• Disable browser extensions that might block video</p>
              <p>• Clear your browser cache and cookies</p>
              {config.showUrlRefresh && (
                <p>• The video URL may have expired - try refreshing it</p>
              )}
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}

/**
 * Compact video error indicator for smaller spaces
 */
export function CompactVideoErrorIndicator({
  error,
  onRetry,
  retryCount = 0
}: {
  error: Error;
  onRetry?: () => void;
  retryCount?: number;
}) {
  const getErrorIcon = () => {
    const errorMessage = error.message.toLowerCase();
    
    if (errorMessage.includes('403') || errorMessage.includes('forbidden')) {
      return <Lock className="w-5 h-5 text-red-500" />;
    }
    if (errorMessage.includes('404')) {
      return <FileX className="w-5 h-5 text-orange-500" />;
    }
    if (errorMessage.includes('network')) {
      return <Wifi className="w-5 h-5 text-blue-500" />;
    }
    return <AlertCircle className="w-5 h-5 text-gray-500" />;
  };

  return (
    <div className="flex items-center space-x-2 p-2 bg-red-50 border border-red-200 rounded text-sm">
      {getErrorIcon()}
      <span className="text-red-700 flex-1">Video error</span>
      {retryCount > 0 && (
        <span className="text-xs text-red-500">({retryCount} retries)</span>
      )}
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs text-red-600 hover:text-red-800 underline"
        >
          Retry
        </button>
      )}
    </div>
  );
}