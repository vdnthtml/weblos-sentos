import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AnalysisLoadingState } from '@/components/video/AnalysisLoadingState';

// Mock the useRealTimeUpdates hook
jest.mock('@/hooks/useRealTimeUpdates', () => ({
  useRealTimeUpdates: jest.fn(() => ({
    status: 'processing',
    analysis: null,
    connectionStatus: 'connected',
    isPolling: false,
    retryCount: 0,
    lastUpdate: new Date(),
    start: jest.fn(),
    stop: jest.fn(),
    retry: jest.fn(),
    refresh: jest.fn(),
    isConnected: true,
    hasError: false,
    isComplete: false,
    isFailed: false
  })),
}));

const mockUseRealTimeUpdates = require('@/hooks/useRealTimeUpdates').useRealTimeUpdates;

describe('AnalysisLoadingState', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'processing',
      analysis: null,
      connectionStatus: 'connected',
      isPolling: false,
      retryCount: 0,
      lastUpdate: new Date(),
      start: jest.fn(),
      stop: jest.fn(),
      retry: jest.fn(),
      refresh: jest.fn(),
      isConnected: true,
      hasError: false,
      isComplete: false,
      isFailed: false
    });
  });

  it('renders with default processing status', () => {
    render(<AnalysisLoadingState videoId="test-video-123" />);
    
    expect(screen.getByText('Analyzing Your Video')).toBeInTheDocument();
  });

  it('calls onAnalysisComplete when analysis is received', () => {
    const onAnalysisComplete = jest.fn();
    const mockAnalysis = 'Test analysis content';
    
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'processing',
      analysis: mockAnalysis,
      connectionStatus: 'connected',
      isPolling: false,
      retryCount: 0,
      lastUpdate: new Date(),
      start: jest.fn(),
      stop: jest.fn(),
      retry: jest.fn(),
      refresh: jest.fn(),
      isConnected: true,
      hasError: false,
      isComplete: false,
      isFailed: false
    });

    render(
      <AnalysisLoadingState 
        videoId="test-video-123" 
        onAnalysisComplete={onAnalysisComplete}
      />
    );

    waitFor(() => {
      expect(onAnalysisComplete).toHaveBeenCalledWith(mockAnalysis);
    });
  });

  it('handles connection errors', () => {
    const onError = jest.fn();
    
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'failed',
      analysis: null,
      connectionStatus: 'error',
      isPolling: false,
      retryCount: 0,
      lastUpdate: null,
      start: jest.fn(),
      stop: jest.fn(),
      retry: jest.fn(),
      refresh: jest.fn(),
      isConnected: false,
      hasError: true,
      isComplete: false,
      isFailed: true
    });

    render(
      <AnalysisLoadingState 
        videoId="test-video-123" 
        onError={onError}
      />
    );

    expect(screen.getByText('Analysis Failed')).toBeInTheDocument();
    expect(onError).toHaveBeenCalledWith('Connection error occurred');
  });

  it('shows reconnecting indicator when disconnected', () => {
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'processing',
      analysis: null,
      connectionStatus: 'disconnected',
      isPolling: false,
      retryCount: 0,
      lastUpdate: new Date(),
      start: jest.fn(),
      stop: jest.fn(),
      retry: jest.fn(),
      refresh: jest.fn(),
      isConnected: false,
      hasError: false,
      isComplete: false,
      isFailed: false
    });

    render(<AnalysisLoadingState videoId="test-video-123" />);
    
    expect(screen.getByText('Reconnecting...')).toBeInTheDocument();
  });

  it('updates status from real-time updates', () => {
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'uploading',
      analysis: null,
      connectionStatus: 'connected',
      isPolling: false,
      retryCount: 0,
      lastUpdate: new Date(),
      start: jest.fn(),
      stop: jest.fn(),
      retry: jest.fn(),
      refresh: jest.fn(),
      isConnected: true,
      hasError: false,
      isComplete: false,
      isFailed: false
    });

    render(<AnalysisLoadingState videoId="test-video-123" />);

    expect(screen.getByText('Uploading Video')).toBeInTheDocument();
  });

  it('handles retry functionality', () => {
    const mockRetry = jest.fn();
    
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'failed',
      analysis: null,
      connectionStatus: 'error',
      isPolling: false,
      retryCount: 0,
      lastUpdate: null,
      start: jest.fn(),
      stop: jest.fn(),
      retry: mockRetry,
      refresh: jest.fn(),
      isConnected: false,
      hasError: true,
      isComplete: false,
      isFailed: true
    });

    render(<AnalysisLoadingState videoId="test-video-123" />);
    
    const retryButton = screen.getByText('Try Again');
    fireEvent.click(retryButton);
    
    expect(mockRetry).toHaveBeenCalledTimes(1);
  });

  it('shows last update time', () => {
    const lastUpdate = new Date(Date.now() - 5000); // 5 seconds ago
    
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'processing',
      analysis: null,
      connectionStatus: 'connected',
      isPolling: false,
      retryCount: 0,
      lastUpdate,
      start: jest.fn(),
      stop: jest.fn(),
      retry: jest.fn(),
      refresh: jest.fn(),
      isConnected: true,
      hasError: false,
      isComplete: false,
      isFailed: false
    });

    render(<AnalysisLoadingState videoId="test-video-123" />);
    
    expect(screen.getByText(/Last update:/)).toBeInTheDocument();
  });

  it('starts with custom initial status', () => {
    mockUseRealTimeUpdates.mockReturnValue({
      status: 'uploading',
      analysis: null,
      connectionStatus: 'connected',
      isPolling: false,
      retryCount: 0,
      lastUpdate: new Date(),
      start: jest.fn(),
      stop: jest.fn(),
      retry: jest.fn(),
      refresh: jest.fn(),
      isConnected: true,
      hasError: false,
      isComplete: false,
      isFailed: false
    });

    render(
      <AnalysisLoadingState 
        videoId="test-video-123" 
        initialStatus="uploading"
      />
    );
    
    expect(screen.getByText('Uploading Video')).toBeInTheDocument();
  });
});