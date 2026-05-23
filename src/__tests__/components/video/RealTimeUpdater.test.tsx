import { render, screen, waitFor } from '@testing-library/react';
import { RealTimeUpdater } from '@/components/video/RealTimeUpdater';
import { apiClient } from '@/lib/api';
import { wsClient } from '@/lib/websocket';

// Mock dependencies
jest.mock('@/lib/api');
jest.mock('@/lib/websocket');

const mockApiClient = apiClient as jest.Mocked<typeof apiClient>;
const mockWsClient = wsClient as jest.Mocked<typeof wsClient>;

describe('RealTimeUpdater', () => {
  const mockVideoId = 'test-video-123';
  const mockOnAnalysisUpdate = jest.fn();
  const mockOnStatusChange = jest.fn();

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

  it('renders without crashing', () => {
    render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
      />
    );

    expect(screen.getByTestId('real-time-updater')).toBeInTheDocument();
  });

  it('subscribes to WebSocket updates when enabled', () => {
    render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
        enableWebSocket={true}
      />
    );

    expect(mockWsClient.subscribeToVideo).toHaveBeenCalledWith(mockVideoId);
  });

  it('does not subscribe to WebSocket when disabled', () => {
    render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
        enableWebSocket={false}
      />
    );

    expect(mockWsClient.subscribeToVideo).not.toHaveBeenCalled();
  });

  it('starts polling for status updates', async () => {
    mockApiClient.getVideoStatus.mockResolvedValue({
      success: true,
      videoId: mockVideoId,
      status: 'processing',
      progress: 50,
      createdAt: '2023-01-01T00:00:00Z'
    });

    render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
        pollingInterval={1000}
      />
    );

    // Fast-forward to trigger polling
    jest.advanceTimersByTime(1000);

    await waitFor(() => {
      expect(mockApiClient.getVideoStatus).toHaveBeenCalledWith(mockVideoId);
    });
  });

  it('calls onStatusChange when status updates', async () => {
    mockApiClient.getVideoStatus.mockResolvedValue({
      success: true,
      videoId: mockVideoId,
      status: 'completed',
      progress: 100,
      createdAt: '2023-01-01T00:00:00Z'
    });

    render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
      />
    );

    jest.advanceTimersByTime(1000);

    await waitFor(() => {
      expect(mockOnStatusChange).toHaveBeenCalledWith('completed');
    });
  });

  it('fetches analysis when status is completed', async () => {
    mockApiClient.getVideoStatus.mockResolvedValue({
      success: true,
      videoId: mockVideoId,
      status: 'completed',
      progress: 100,
      createdAt: '2023-01-01T00:00:00Z'
    });

    mockApiClient.getVideoResults.mockResolvedValue({
      success: true,
      videoId: mockVideoId,
      video: { title: 'Test', duration: 60, fileSize: 1000, createdAt: '2023-01-01', status: 'completed' },
      analysis: {
        bedrock: { analysis: 'Test analysis content' },
        hasBedrockData: true
      },
      results: []
    });

    render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
      />
    );

    jest.advanceTimersByTime(1000);

    await waitFor(() => {
      expect(mockOnAnalysisUpdate).toHaveBeenCalledWith('Test analysis content');
    });
  });

  it('handles WebSocket processing updates', () => {
    render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
      />
    );

    // Simulate WebSocket event
    const event = new CustomEvent('processing-update', {
      detail: {
        videoId: mockVideoId,
        stage: 'bedrock_completed',
        progress: 100,
        message: 'Analysis complete'
      }
    });

    window.dispatchEvent(event);

    expect(mockOnStatusChange).toHaveBeenCalledWith('completed');
  });

  it('unsubscribes from WebSocket on unmount', () => {
    const { unmount } = render(
      <RealTimeUpdater
        videoId={mockVideoId}
        onAnalysisUpdate={mockOnAnalysisUpdate}
        onStatusChange={mockOnStatusChange}
      />
    );

    unmount();

    expect(mockWsClient.unsubscribeFromVideo).toHaveBeenCalledWith(mockVideoId);
  });
});