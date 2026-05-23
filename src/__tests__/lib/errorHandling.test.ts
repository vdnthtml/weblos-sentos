import { ErrorHandler } from '@/lib/errorHandling';

describe('ErrorHandler', () => {
  describe('handleBedrockAnalysisError', () => {
    it('should handle parsing errors correctly', () => {
      const error = new Error('Parsing failed');
      const markdown = 'Some markdown content';
      
      const result = ErrorHandler.handleBedrockAnalysisError(error, markdown);
      
      expect(result.type).toBe('parsing_error');
      expect(result.message).toBe('Failed to parse analysis data');
      expect(result.fallbackContent).toBe(markdown);
    });

    it('should handle network errors correctly', () => {
      const error = new Error('Network error occurred');
      const markdown = 'Some markdown content';
      
      const result = ErrorHandler.handleBedrockAnalysisError(error, markdown);
      
      expect(result.type).toBe('network_error');
      expect(result.message).toBe('Network error while fetching analysis');
      expect(result.fallbackContent).toBe(markdown);
    });

    it('should handle no data errors correctly', () => {
      const error = new Error('No data available');
      const markdown = '';
      
      const result = ErrorHandler.handleBedrockAnalysisError(error, markdown);
      
      expect(result.type).toBe('no_data');
      expect(result.message).toBe('No analysis data available');
      expect(result.fallbackContent).toBe(markdown);
    });
  });

  describe('handleVideoStreamingError', () => {
    it('should handle 403 errors correctly', async () => {
      const error = new Error('403 Forbidden');
      const videoUrl = 'https://example.com/video.mp4';
      
      const result = await ErrorHandler.handleVideoStreamingError(error, videoUrl);
      
      expect(result.shouldRetry).toBe(false);
      expect(result.errorMessage).toContain('access denied');
    });

    it('should handle 404 errors correctly', async () => {
      const error = new Error('404 Not Found');
      const videoUrl = 'https://example.com/video.mp4';
      
      const result = await ErrorHandler.handleVideoStreamingError(error, videoUrl);
      
      expect(result.shouldRetry).toBe(false);
      expect(result.errorMessage).toContain('not found');
    });

    it('should handle network errors correctly', async () => {
      const error = new Error('Network error');
      const videoUrl = 'https://example.com/video.mp4';
      
      const result = await ErrorHandler.handleVideoStreamingError(error, videoUrl);
      
      expect(result.shouldRetry).toBe(true);
      expect(result.errorMessage).toContain('Network error');
    });

    it('should refresh URL when callback is provided for 403 errors', async () => {
      const error = new Error('403 Forbidden');
      const videoUrl = 'https://example.com/video.mp4';
      const newUrl = 'https://example.com/new-video.mp4';
      const onUrlRefresh = jest.fn().mockResolvedValue(newUrl);
      
      const result = await ErrorHandler.handleVideoStreamingError(error, videoUrl, onUrlRefresh);
      
      expect(onUrlRefresh).toHaveBeenCalled();
      expect(result.shouldRetry).toBe(true);
      expect(result.newUrl).toBe(newUrl);
    });
  });

  describe('withRetry', () => {
    it('should succeed on first attempt', async () => {
      const operation = jest.fn().mockResolvedValue('success');
      
      const result = await ErrorHandler.withRetry(operation);
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should retry on failure and eventually succeed', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockResolvedValue('success');
      
      const result = await ErrorHandler.withRetry(operation, {
        enableRetry: true,
        retryConfig: { maxRetries: 2, baseDelay: 10 }
      });
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should throw after max retries', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Always fails'));
      
      await expect(
        ErrorHandler.withRetry(operation, {
          enableRetry: true,
          retryConfig: { maxRetries: 2, baseDelay: 10 }
        })
      ).rejects.toThrow('Always fails');
      
      expect(operation).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });
  });

  describe('isRecoverableError', () => {
    it('should identify recoverable errors', () => {
      expect(ErrorHandler.isRecoverableError(new Error('Network timeout'))).toBe(true);
      expect(ErrorHandler.isRecoverableError(new Error('Connection failed'))).toBe(true);
      expect(ErrorHandler.isRecoverableError(new Error('Rate limit exceeded'))).toBe(true);
    });

    it('should identify non-recoverable errors', () => {
      expect(ErrorHandler.isRecoverableError(new Error('Invalid syntax'))).toBe(false);
      expect(ErrorHandler.isRecoverableError(new Error('Permission denied'))).toBe(false);
    });
  });

  describe('getUserFriendlyMessage', () => {
    it('should return user-friendly messages for common errors', () => {
      expect(ErrorHandler.getUserFriendlyMessage(new Error('Network error')))
        .toContain('Connection error');
      
      expect(ErrorHandler.getUserFriendlyMessage(new Error('403 Forbidden')))
        .toContain('Access denied');
      
      expect(ErrorHandler.getUserFriendlyMessage(new Error('404 Not Found')))
        .toContain('not found');
      
      expect(ErrorHandler.getUserFriendlyMessage(new Error('Timeout')))
        .toContain('timed out');
    });

    it('should return context-specific messages', () => {
      expect(ErrorHandler.getUserFriendlyMessage(new Error('Some error'), 'video-streaming'))
        .toContain('video');
      
      expect(ErrorHandler.getUserFriendlyMessage(new Error('Some error'), 'analysis-parsing'))
        .toContain('analysis');
    });
  });
});