import { renderHook, act, waitFor } from '@testing-library/react';
import { useRealTimeUpdates } from '@/hooks/useRealTimeUpdates';
import { apiClient } from '@/lib/api';
import { wsClient } from '@/lib/websocket';

// Mock dependencies
jest.mock('@/lib/api');
jest.mock('@/lib/websocket');

const mockApiClient = apiClient as jest.Mocked<typeof apiClient>;
const mockWsClient = wsClient as jest.Mocked<typeof wsClient>;

describe('useRealTimeUpdates', () => {
  const mockVideoId = 'test-video-123';

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    
    // Mock WebSocket as connected by default
    mockWsClient.isConnected.mockReturnValue(true);
    mockWsClient.subscribeToVideo.mockImplementation(() => {});
    mockWsClient.unsubscribeFromVideo.mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('initializes with default state', () => {
    const { result } = renderHook(() => 
      useRealTimeUpdates(mockVideoId, { autoStart: false })
    );

    expect(result.current.status).toBe('uploading');
    expect(result.current.analysis).toBeNull();
    expect(result.current.isPolling).toBe(false);
    expect(result.current.retryCount).toBe(0);
  });

  it('starts polling automatically when autoStart is true', () => {
    mockApiClient.getVideoStatus.mockResolvedValue({
      success: true,
      videoId: mockVideoId,
      status: 'processing',
      progress: 50,
      createdAt: '2023-01-01T00:00:00Z'
    });

    renderHook(() => useRealTimeUpdates(mockVideoId));

    expect(mockWsClient.subscribeToVideo).toHaveBeenCalledWith(mockVideoId);
  });

  it('updates status when polling receives new data', async () => {
    mockApiClient.getVideoStatus.mockResolvedValue({
      success: true,
      videoId: mockVideoId,
      status: 'completed',
      progress: 100,
      createdAt: '2023-01-01T00:00:00Z'
    });

    const { result } = renderHook(() => useRealTimeUpdates(mockVideoId));

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    await waitFor(() => {
      expect(result.current.status).toBe('completed');
    });
  });

  it('provides manual control functions', () => {
    const { result } = renderHook(() => 
      useRealTimeUpdates(mockVideoId, { autoStart: false })
    );

    expect(typeof result.current.start).toBe('function');
    expect(typeof result.current.stop).toBe('function');
    expect(typeof result.current.retry).toBe('function');
    expect(typeof result.current.refresh).toBe('function');
  });

  it('handles connection status correctly', () => {
    mockWsClient.isConnected.mockReturnValue(true);

    const { result } = renderHook(() => useRealTimeUpdates(mockVideoId));

    expect(result.current.isConnected).toBe(true);
    expect(result.current.hasError).toBe(false);
  });
});