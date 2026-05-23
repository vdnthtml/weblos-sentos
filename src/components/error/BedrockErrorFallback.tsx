'use client';

import React, { useState } from 'react';
import { AlertTriangle, RefreshCw, Brain, FileText, Wifi, WifiOff } from 'lucide-react';
import { AnalysisErrorState } from '@/types/bedrock';

interface BedrockErrorFallbackProps {
  error: AnalysisErrorState;
  onRetry?: () => void;
  onRefresh?: () => void;
  videoId?: string;
  showFallbackContent?: boolean;
}

export function BedrockErrorFallback({
  error,
  onRetry,
  onRefresh,
  videoId,
  showFallbackContent = true
}: BedrockErrorFallbackProps) {
  const [isRetrying, setIsRetrying] = useState(false);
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

  const getErrorConfig = () => {
    switch (error.type) {
      case 'no_data':
        return {
          icon: <Brain className="w-12 h-12 text-blue-500" />,
          title: 'Analysis in Progress',
          message: 'AI analysis is still being processed. This may take a few minutes.',
          color: 'blue',
          showRetry: true,
          actionText: 'Check Status'
        };
      
      case 'network_error':
        return {
          icon: <WifiOff className="w-12 h-12 text-red-500" />,
          title: 'Connection Error',
          message: 'Unable to fetch analysis results. Please check your internet connection.',
          color: 'red',
          showRetry: true,
          actionText: 'Retry Connection'
        };
      
      case 'parsing_error':
        return {
          icon: <FileText className="w-12 h-12 text-yellow-500" />,
          title: 'Analysis Format Issue',
          message: 'The AI analysis is available but in an unexpected format.',
          color: 'yellow',
          showRetry: false,
          actionText: 'Show Raw Content'
        };
      
      default:
        return {
          icon: <AlertTriangle className="w-12 h-12 text-gray-500" />,
          title: 'Analysis Error',
          message: 'There was an issue loading the analysis.',
          color: 'gray',
          showRetry: true,
          actionText: 'Try Again'
        };
    }
  };

  const config = getErrorConfig();

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          {/* Icon */}
          <div className="flex justify-center mb-4">
            {config.icon}
          </div>

          {/* Title and Message */}
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {config.title}
          </h3>
          <p className="text-gray-600 mb-6">
            {config.message}
          </p>

          {/* Video ID for debugging */}
          {videoId && (
            <p className="text-xs text-gray-400 mb-4">
              Video ID: {videoId}
            </p>
          )}

          {/* Action Buttons */}
          <div className="space-y-3">
            {config.showRetry && onRetry && (
              <button
                onClick={handleRetry}
                disabled={isRetrying}
                className={`w-full flex items-center justify-center space-x-2 px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  config.color === 'blue'
                    ? 'bg-blue-600 hover:bg-blue-700 text-white focus:ring-blue-500'
                    : config.color === 'red'
                    ? 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500'
                    : 'bg-gray-600 hover:bg-gray-700 text-white focus:ring-gray-500'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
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

            {onRefresh && (
              <button
                onClick={onRefresh}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Refresh Page
              </button>
            )}

            {/* Show fallback content button for parsing errors */}
            {error.type === 'parsing_error' && error.fallbackContent && showFallbackContent && (
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full px-4 py-2 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2"
              >
                {showDetails ? 'Hide Raw Content' : 'Show Raw Content'}
              </button>
            )}
          </div>

          {/* Troubleshooting Tips */}
          <div className="mt-6 text-left">
            <details className="text-sm text-gray-600">
              <summary className="cursor-pointer font-medium hover:text-gray-800">
                Troubleshooting Tips
              </summary>
              <div className="mt-2 space-y-2 text-xs">
                {error.type === 'no_data' && (
                  <>
                    <p>• Analysis typically takes 2-5 minutes to complete</p>
                    <p>• Longer videos may require additional processing time</p>
                    <p>• Try refreshing the page if the status doesn't update</p>
                  </>
                )}
                {error.type === 'network_error' && (
                  <>
                    <p>• Check your internet connection</p>
                    <p>• Try refreshing the page</p>
                    <p>• Disable any VPN or proxy if enabled</p>
                  </>
                )}
                {error.type === 'parsing_error' && (
                  <>
                    <p>• The analysis data is available but in an unexpected format</p>
                    <p>• You can view the raw content using the button above</p>
                    <p>• Try refreshing to see if the issue resolves</p>
                  </>
                )}
              </div>
            </details>
          </div>
        </div>
      </div>

      {/* Fallback Content Display */}
      {showDetails && error.fallbackContent && (
        <div className="border-t border-gray-200 p-4 bg-gray-50 max-h-96 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-900">Raw Analysis Content</h4>
            <button
              onClick={() => setShowDetails(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
          <div className="bg-white p-3 rounded border text-sm text-gray-700 font-mono">
            <pre className="whitespace-pre-wrap">{error.fallbackContent}</pre>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Inline error fallback for smaller components
 */
export function InlineBedrockErrorFallback({
  error,
  onRetry,
  compact = false
}: {
  error: AnalysisErrorState;
  onRetry?: () => void;
  compact?: boolean;
}) {
  const getErrorIcon = () => {
    switch (error.type) {
      case 'no_data':
        return <Brain className="w-5 h-5 text-blue-500" />;
      case 'network_error':
        return <WifiOff className="w-5 h-5 text-red-500" />;
      case 'parsing_error':
        return <FileText className="w-5 h-5 text-yellow-500" />;
      default:
        return <AlertTriangle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getBorderColor = () => {
    switch (error.type) {
      case 'no_data':
        return 'border-blue-200 bg-blue-50';
      case 'network_error':
        return 'border-red-200 bg-red-50';
      case 'parsing_error':
        return 'border-yellow-200 bg-yellow-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  if (compact) {
    return (
      <div className={`p-3 rounded-lg border ${getBorderColor()}`}>
        <div className="flex items-center space-x-2">
          {getErrorIcon()}
          <span className="text-sm text-gray-700">{error.message}</span>
          {onRetry && (
            <button
              onClick={onRetry}
              className="text-xs text-blue-600 hover:text-blue-800 underline"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-lg border ${getBorderColor()}`}>
      <div className="flex items-start space-x-3">
        {getErrorIcon()}
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900 mb-1">
            Analysis Error
          </h4>
          <p className="text-sm text-gray-700 mb-3">
            {error.message}
          </p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="text-sm bg-white border border-gray-300 text-gray-700 px-3 py-1 rounded hover:bg-gray-50 transition-colors"
            >
              Try Again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Network status indicator for real-time updates
 */
export function NetworkStatusIndicator({
  status,
  onRetry
}: {
  status: 'connecting' | 'connected' | 'disconnected' | 'error';
  onRetry?: () => void;
}) {
  const getStatusConfig = () => {
    switch (status) {
      case 'connecting':
        return {
          icon: <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />,
          text: 'Connecting...',
          color: 'text-blue-600 bg-blue-50 border-blue-200'
        };
      case 'connected':
        return {
          icon: <Wifi className="w-4 h-4 text-green-500" />,
          text: 'Connected',
          color: 'text-green-600 bg-green-50 border-green-200'
        };
      case 'disconnected':
        return {
          icon: <WifiOff className="w-4 h-4 text-yellow-500" />,
          text: 'Disconnected',
          color: 'text-yellow-600 bg-yellow-50 border-yellow-200'
        };
      case 'error':
        return {
          icon: <AlertTriangle className="w-4 h-4 text-red-500" />,
          text: 'Connection Error',
          color: 'text-red-600 bg-red-50 border-red-200'
        };
    }
  };

  const config = getStatusConfig();

  return (
    <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border text-xs ${config.color}`}>
      {config.icon}
      <span>{config.text}</span>
      {(status === 'disconnected' || status === 'error') && onRetry && (
        <button
          onClick={onRetry}
          className="ml-1 text-xs underline hover:no-underline"
        >
          Retry
        </button>
      )}
    </div>
  );
}