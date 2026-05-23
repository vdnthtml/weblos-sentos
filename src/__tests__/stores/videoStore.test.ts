import { renderHook, act } from '@testing-library/react';
import { useVideoStore } from '@/stores/videoStore';

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    uploadVideoFile: jest.fn(),
    uploadVideo: jest.fn(),
    getVideoStatus: jest.fn(),
    getVideoResults: jest.fn(),
  }
}));

// Mock the websocket client
jest.mock('@/lib/websocket', () => ({
  wsClient: {
    subscribeToVideo: jest.fn(),
    unsubscribeFromVideo: jest.fn(),
  }
}));

describe('VideoStore - Bedrock Integration', () => {
  beforeEach(() => {
    // Reset the store before each test
    useVideoStore.getState().videos = [];
    useVideoStore.getState().bedrockAnalysis = {};
    useVideoStore.getState().bedrockStatus = {};
    useVideoStore.getState().pollingIntervals = {};
  });

  afterEach(() => {
    // Clean up any polling intervals
    useVideoStore.getState().cleanup();
  });

  it('should initialize with empty Bedrock state', () => {
    const { result } = renderHook(() => useVideoStore());
    
    expect(result.current.bedrockAnalysis).toEqual({});
    expect(result.current.bedrockStatus).toEqual({});
    expect(result.current.pollingIntervals).toEqual({});
  });

  it('should update Bedrock status', () => {
    const { result } = renderHook(() => useVideoStore());
    
    act(() => {
      result.current.updateBedrockStatus('video-123', 'processing');
    });
    
    expect(result.current.bedrockStatus['video-123']).toBe('processing');
  });

  it('should set Bedrock analysis and mark as completed', () => {
    const { result } = renderHook(() => useVideoStore());
    const analysisText = '# Video Analysis\n\n## Scene 1\nThis is a test analysis.';
    
    act(() => {
      result.current.setBedrockAnalysis('video-123', analysisText);
    });
    
    expect(result.current.bedrockAnalysis['video-123']).toBe(analysisText);
    expect(result.current.bedrockStatus['video-123']).toBe('completed');
  });

  it('should clean up polling intervals on cleanup', () => {
    const { result } = renderHook(() => useVideoStore());
    
    // Mock setInterval to track calls
    const mockInterval = jest.fn();
    const originalSetInterval = global.setInterval;
    global.setInterval = jest.fn(() => mockInterval as any);
    
    act(() => {
      result.current.startBedrockPolling('video-123');
    });
    
    expect(global.setInterval).toHaveBeenCalled();
    
    act(() => {
      result.current.cleanup();
    });
    
    expect(result.current.pollingIntervals).toEqual({});
    
    // Restore original setInterval
    global.setInterval = originalSetInterval;
  });

  it('should handle uploadVideoWithRedirect', async () => {
    const { result } = renderHook(() => useVideoStore());
    const { apiClient } = require('@/lib/api');
    
    // Mock successful upload response
    apiClient.uploadVideoFile.mockResolvedValue({
      success: true,
      videoId: 'video-123',
      jobId: 'job-123',
      executionArn: 'arn-123'
    });
    
    let uploadResult;
    await act(async () => {
      uploadResult = await result.current.uploadVideoWithRedirect({
        file: new File(['test'], 'test.mp4', { type: 'video/mp4' }),
        platform: 'upload'
      });
    });
    
    expect(uploadResult).toEqual({
      videoId: 'video-123',
      shouldRedirect: true
    });
    
    // Status might be 'uploading' initially or 'processing' after polling starts
    expect(['uploading', 'processing']).toContain(result.current.bedrockStatus['video-123']);
    expect(result.current.videos).toHaveLength(1);
    expect(result.current.videos[0].id).toBe('video-123');
  });

  it('should delete video and clean up Bedrock data', () => {
    const { result } = renderHook(() => useVideoStore());
    
    // Set up initial state
    act(() => {
      result.current.setBedrockAnalysis('video-123', 'test analysis');
      result.current.updateBedrockStatus('video-123', 'completed');
    });
    
    // Add a video to the store
    act(() => {
      result.current.videos.push({
        id: 'video-123',
        url: 'test.mp4',
        platform: 'upload',
        title: 'Test Video',
        status: 'completed',
        progress: 100,
        createdAt: new Date()
      });
    });
    
    // Delete the video
    act(() => {
      result.current.deleteVideo('video-123');
    });
    
    expect(result.current.videos).toHaveLength(0);
    expect(result.current.bedrockAnalysis['video-123']).toBeUndefined();
    expect(result.current.bedrockStatus['video-123']).toBeUndefined();
  });
});