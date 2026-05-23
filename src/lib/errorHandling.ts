/**
 * Enhanced Error Handling for Bedrock Frontend
 * Implements fallback strategies, retry mechanisms, and graceful error handling
 */

import { AnalysisErrorState, ProcessingStatus } from '@/types/bedrock';
import { reportError, reportApiError } from './errorReporting';

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

export interface ErrorHandlingOptions {
  enableRetry?: boolean;
  retryConfig?: Partial<RetryConfig>;
  fallbackContent?: string;
  onError?: (error: Error) => void;
  onRetry?: (attempt: number) => void;
  onMaxRetriesReached?: () => void;
}

export class ErrorHandler {
  private static readonly DEFAULT_RETRY_CONFIG: RetryConfig = {
    maxRetries: 3,
    baseDelay: 1000,
    maxDelay: 10000,
    backoffMultiplier: 2
  };

  /**
   * Handle Bedrock analysis errors with fallback strategies
   */
  static handleBedrockAnalysisError(
    error: Error,
    markdown?: string,
    options: ErrorHandlingOptions = {}
  ): AnalysisErrorState {
    const { fallbackContent = markdown } = options;

    // Report error for monitoring
    reportError(error, undefined, 'medium', ['bedrock-error', 'analysis-parsing']);

    // Call custom error handler if provided
    options.onError?.(error);

    // Determine error type based on error characteristics
    let errorType: AnalysisErrorState['type'] = 'parsing_error';
    let message = 'Failed to parse analysis data';

    if (!markdown || markdown.trim().length === 0) {
      errorType = 'no_data';
      message = 'No analysis data available';
    } else if (error.message.toLowerCase().includes('network') || 
               error.message.toLowerCase().includes('fetch') ||
               error.message.toLowerCase().includes('connection')) {
      errorType = 'network_error';
      message = 'Network error while fetching analysis';
    }

    return {
      type: errorType,
      message,
      fallbackContent
    };
  }

  /**
   * Handle video streaming errors with retry logic
   */
  static async handleVideoStreamingError(
    error: Error,
    videoUrl: string,
    onUrlRefresh?: () => Promise<string>,
    options: ErrorHandlingOptions = {}
  ): Promise<{ shouldRetry: boolean; newUrl?: string; errorMessage: string }> {
    const { enableRetry = true, retryConfig = {} } = options;
    const config = { ...this.DEFAULT_RETRY_CONFIG, ...retryConfig };

    // Report video streaming error
    reportError(error, undefined, 'high', ['video-error', 'streaming']);

    let errorMessage = 'Unable to load video';
    let shouldRetry = false;
    let newUrl: string | undefined;

    // Analyze error type and determine response
    if (error.message.includes('403') || error.message.includes('Forbidden')) {
      errorMessage = 'Video access denied. The URL may have expired.';
      
      // Try to refresh URL if callback is available
      if (onUrlRefresh && enableRetry) {
        try {
          newUrl = await onUrlRefresh();
          shouldRetry = true;
          errorMessage = 'Refreshing video URL...';
        } catch (refreshError) {
          reportError(refreshError as Error, undefined, 'high', ['video-error', 'url-refresh']);
          
          errorMessage = 'Failed to refresh video URL';
        }
      }
    } else if (error.message.includes('404') || error.message.includes('Not Found')) {
      errorMessage = 'Video not found. The file may have been moved or deleted.';
    } else if (error.message.includes('network') || error.message.includes('Network')) {
      errorMessage = 'Network error. Please check your internet connection.';
      shouldRetry = enableRetry;
    } else {
      errorMessage = 'Video playback error. Please try again.';
      shouldRetry = enableRetry;
    }

    return { shouldRetry, newUrl, errorMessage };
  }

  /**
   * Handle API errors with automatic retry logic
   */
  static async withRetry<T>(
    operation: () => Promise<T>,
    options: ErrorHandlingOptions = {}
  ): Promise<T> {
    const { enableRetry = true, retryConfig = {} } = options;
    const config = { ...this.DEFAULT_RETRY_CONFIG, ...retryConfig };

    let lastError: Error;
    let attempt = 0;

    while (attempt <= config.maxRetries) {
      try {
        if (attempt > 0) {
          options.onRetry?.(attempt);
        }

        return await operation();
      } catch (error) {
        lastError = error as Error;
        attempt++;

        // Don't retry if retries are disabled or max attempts reached
        if (!enableRetry || attempt > config.maxRetries) {
          break;
        }

        // Calculate delay with exponential backoff
        const delay = Math.min(
          config.baseDelay * Math.pow(config.backoffMultiplier, attempt - 1),
          config.maxDelay
        );

        // Add jitter to prevent thundering herd
        const jitteredDelay = delay + Math.random() * 1000;

        console.log(`Retrying operation in ${jitteredDelay}ms (attempt ${attempt}/${config.maxRetries})`);
        await this.delay(jitteredDelay);
      }
    }

    // Max retries reached
    options.onMaxRetriesReached?.();
    throw lastError!;
  }

  /**
   * Handle malformed markdown parsing gracefully
   */
  static handleMarkdownParsingError(
    error: Error,
    markdown: string,
    options: ErrorHandlingOptions = {}
  ): { success: false; error: AnalysisErrorState } {
    console.warn('Markdown parsing failed, attempting graceful fallback:', error.message);

    // Report parsing error
    reportError(error, undefined, 'medium', ['parsing-error', 'markdown']);

    // Try to extract basic information even from malformed markdown
    const fallbackAnalysis = this.createFallbackAnalysis(markdown);

    return {
      success: false,
      error: {
        type: 'parsing_error',
        message: 'Analysis format error. Showing available content.',
        fallbackContent: fallbackAnalysis
      }
    };
  }

  /**
   * Create fallback analysis from malformed markdown
   */
  private static createFallbackAnalysis(markdown: string): string {
    try {
      // Extract any recognizable patterns
      const lines = markdown.split('\n');
      const cleanedLines: string[] = [];

      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.length > 0) {
          // Keep lines that look like content
          if (trimmed.includes('SCENE') || 
              trimmed.includes('**') || 
              trimmed.includes('|') ||
              trimmed.length > 20) {
            cleanedLines.push(trimmed);
          }
        }
      }

      return cleanedLines.length > 0 
        ? cleanedLines.join('\n\n')
        : 'Analysis data is being processed. Please check back in a few moments.';
    } catch (error) {
      console.warn('Failed to create fallback analysis:', error);
      return 'Analysis data is being processed. Please check back in a few moments.';
    }
  }

  /**
   * Handle processing status errors
   */
  static handleProcessingStatusError(
    error: Error,
    videoId: string,
    currentStatus: ProcessingStatus
  ): ProcessingStatus {
    reportApiError(error, `/api/videos/${videoId}/status`, 'GET');

    // Return appropriate fallback status based on current state
    if (currentStatus === 'completed') {
      return 'completed'; // Don't regress from completed state
    }

    // If we can't get status, assume it's still processing unless it was failed
    return currentStatus === 'failed' ? 'failed' : 'processing';
  }

  /**
   * Handle real-time update connection errors
   */
  static handleConnectionError(
    error: Error,
    connectionType: 'websocket' | 'polling',
    videoId: string
  ): { shouldRetry: boolean; retryDelay: number } {
    reportError(error, undefined, 'medium', ['connection-error', connectionType]);

    // WebSocket errors should retry with longer delay
    if (connectionType === 'websocket') {
      return { shouldRetry: true, retryDelay: 5000 };
    }

    // Polling errors should retry more aggressively
    return { shouldRetry: true, retryDelay: 2000 };
  }

  /**
   * Sanitize URL for logging (remove sensitive parameters)
   */
  private static sanitizeUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      
      // Remove sensitive query parameters
      const sensitiveParams = ['X-Amz-Signature', 'X-Amz-Credential', 'X-Amz-Security-Token'];
      sensitiveParams.forEach(param => {
        if (urlObj.searchParams.has(param)) {
          urlObj.searchParams.set(param, '[REDACTED]');
        }
      });

      return urlObj.toString();
    } catch {
      return '[INVALID_URL]';
    }
  }

  /**
   * Utility function for delays
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Check if error is recoverable
   */
  static isRecoverableError(error: Error): boolean {
    const recoverablePatterns = [
      'network',
      'timeout',
      'connection',
      'temporary',
      '5xx',
      'rate limit'
    ];

    const errorMessage = error.message.toLowerCase();
    return recoverablePatterns.some(pattern => errorMessage.includes(pattern));
  }

  /**
   * Get user-friendly error message
   */
  static getUserFriendlyMessage(error: Error, context?: string): string {
    const message = error.message.toLowerCase();

    if (message.includes('network') || message.includes('fetch')) {
      return 'Connection error. Please check your internet connection and try again.';
    }

    if (message.includes('403') || message.includes('forbidden')) {
      return 'Access denied. You may need to refresh the page or sign in again.';
    }

    if (message.includes('404') || message.includes('not found')) {
      return 'The requested content was not found.';
    }

    if (message.includes('timeout')) {
      return 'The request timed out. Please try again.';
    }

    if (message.includes('rate limit')) {
      return 'Too many requests. Please wait a moment and try again.';
    }

    // Context-specific messages
    if (context === 'video-streaming') {
      return 'Unable to load video. Please try refreshing the page.';
    }

    if (context === 'analysis-parsing') {
      return 'There was an issue processing the analysis. The content may still be loading.';
    }

    // Generic fallback
    return 'An unexpected error occurred. Please try again.';
  }
}

/**
 * React hook for error handling with retry logic
 */
export function useErrorHandler(options: ErrorHandlingOptions = {}) {
  const handleError = (error: Error, context?: string) => {
    return ErrorHandler.getUserFriendlyMessage(error, context);
  };

  const withRetry = <T>(operation: () => Promise<T>) => {
    return ErrorHandler.withRetry(operation, options);
  };

  const handleBedrockError = (error: Error, markdown?: string) => {
    return ErrorHandler.handleBedrockAnalysisError(error, markdown, options);
  };

  const handleVideoError = (error: Error, videoUrl: string, onUrlRefresh?: () => Promise<string>) => {
    return ErrorHandler.handleVideoStreamingError(error, videoUrl, onUrlRefresh, options);
  };

  return {
    handleError,
    withRetry,
    handleBedrockError,
    handleVideoError,
    isRecoverable: ErrorHandler.isRecoverableError
  };
}

export default ErrorHandler;