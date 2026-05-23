import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LiveProcessingLogs } from '@/components/video/LiveProcessingLogs';

// Mock the video store
jest.mock('@/stores/videoStore', () => ({
  useVideoStore: jest.fn(() => ({
    videos: [
      {
        id: 'test-video-123',
        status: 'analyzing',
        progress: 50,
        title: 'Test Video'
      }
    ]
  }))
}));

// Mock the WebSocket client
jest.mock('@/lib/websocket', () => ({
  wsClient: {
    socket: {
      on: jest.fn(),
      off: jest.fn()
    }
  }
}));

describe('LiveProcessingLogs', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('renders the component with basic elements', () => {
    render(<LiveProcessingLogs videoId="test-video-123" />);
    
    // Check for main elements
    expect(screen.getByText('Live Processing Logs')).toBeInTheDocument();
    expect(screen.getByText('(0 entries)')).toBeInTheDocument();
    expect(screen.getByText('Expand')).toBeInTheDocument();
  });

  it('shows stage progress indicators', () => {
    render(<LiveProcessingLogs videoId="test-video-123" />);
    
    // Check for stage indicators
    expect(screen.getByText('Upload')).toBeInTheDocument();
    expect(screen.getByText('S3 Storage')).toBeInTheDocument();
    // Step Function stage removed per requirements 1.1, 1.2
    expect(screen.getByText('AI Analysis')).toBeInTheDocument();
    expect(screen.getByText('Complete')).toBeInTheDocument();
  });

  it('displays terminal-style log area', () => {
    render(<LiveProcessingLogs videoId="test-video-123" />);
    
    // Check for terminal area
    const terminalArea = screen.getByText('Waiting for processing logs...');
    expect(terminalArea).toBeInTheDocument();
    expect(terminalArea.parentElement).toHaveClass('bg-gray-900', 'text-gray-100', 'font-mono');
  });

  it('shows current status in footer', () => {
    render(<LiveProcessingLogs videoId="test-video-123" />);
    
    // Check for status footer
    expect(screen.getByText('Currently: Upload')).toBeInTheDocument();
    expect(screen.getByText('0% complete')).toBeInTheDocument();
  });

  it('can expand and collapse terminal view', () => {
    render(<LiveProcessingLogs videoId="test-video-123" />);
    
    const expandButton = screen.getByText('Expand');
    
    // Click to expand
    fireEvent.click(expandButton);
    expect(screen.getByText('Collapse')).toBeInTheDocument();
    
    // Click to collapse
    fireEvent.click(screen.getByText('Collapse'));
    expect(screen.getByText('Expand')).toBeInTheDocument();
  });

  it('handles processing update events', async () => {
    render(<LiveProcessingLogs videoId="test-video-123" />);
    
    // Simulate a processing update event
    const event = new CustomEvent('processing-update', {
      detail: {
        videoId: 'test-video-123',
        stage: 'frame_extraction',
        message: 'Extracting frames from video',
        progress: 30,
        timestamp: new Date().toISOString()
      }
    });
    
    window.dispatchEvent(event);
    
    // Wait for the component to update
    await waitFor(() => {
      expect(screen.getByText('(1 entries)')).toBeInTheDocument();
    });
  });

  it('does not render when isVisible is false', () => {
    const { container } = render(
      <LiveProcessingLogs videoId="test-video-123" isVisible={false} />
    );
    
    expect(container.firstChild).toBeNull();
  });

  it('calls onComplete callback when processing finishes', async () => {
    const onComplete = jest.fn();
    render(
      <LiveProcessingLogs 
        videoId="test-video-123" 
        onComplete={onComplete}
      />
    );
    
    // Simulate completion event
    const event = new CustomEvent('processing-update', {
      detail: {
        videoId: 'test-video-123',
        stage: 'analysis_complete',
        message: 'Video analysis completed successfully!',
        progress: 100,
        timestamp: new Date().toISOString()
      }
    });
    
    window.dispatchEvent(event);
    
    // Wait for callback to be called
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalled();
    });
  });

  it('shows error state correctly', async () => {
    render(<LiveProcessingLogs videoId="test-video-123" />);
    
    // Simulate error event
    const event = new CustomEvent('processing-update', {
      detail: {
        videoId: 'test-video-123',
        stage: 'error',
        message: 'Processing failed due to network timeout',
        progress: 45,
        timestamp: new Date().toISOString()
      }
    });
    
    window.dispatchEvent(event);
    
    // Wait for error state to show
    await waitFor(() => {
      expect(screen.getByText('Processing failed')).toBeInTheDocument();
    });
  });
});