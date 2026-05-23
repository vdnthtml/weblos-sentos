import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { UploadSuccessLoadingState } from '@/components/video/UploadSuccessLoadingState';

// Mock timers
jest.useFakeTimers();

describe('UploadSuccessLoadingState', () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  it('shows success message initially', () => {
    render(<UploadSuccessLoadingState videoId="test-video-123" />);
    
    expect(screen.getByText('Upload Successful!')).toBeInTheDocument();
    expect(screen.getByText(/has been uploaded successfully/)).toBeInTheDocument();
  });

  it('displays video title when provided', () => {
    render(
      <UploadSuccessLoadingState 
        videoId="test-video-123" 
        videoTitle="My Test Video"
      />
    );
    
    expect(screen.getByText(/My Test Video/)).toBeInTheDocument();
  });

  it('shows video ID', () => {
    render(<UploadSuccessLoadingState videoId="test-video-123" />);
    
    expect(screen.getByText('test-video-123')).toBeInTheDocument();
  });

  it('calls onStartWatching when watch button is clicked', () => {
    const onStartWatching = jest.fn();
    
    render(
      <UploadSuccessLoadingState 
        videoId="test-video-123" 
        onStartWatching={onStartWatching}
      />
    );
    
    const watchButton = screen.getByText('Watch');
    fireEvent.click(watchButton);
    
    expect(onStartWatching).toHaveBeenCalledTimes(1);
  });

  it('transitions to analysis loading state after 2 seconds', async () => {
    render(<UploadSuccessLoadingState videoId="test-video-123" />);
    
    // Initially shows success message
    expect(screen.getByText('Upload Successful!')).toBeInTheDocument();
    
    // Fast-forward time by 2 seconds
    jest.advanceTimersByTime(2000);
    
    await waitFor(() => {
      expect(screen.getByText('Starting AI Analysis')).toBeInTheDocument();
    });
    
    expect(screen.queryByText('Upload Successful!')).not.toBeInTheDocument();
  });

  it('shows analysis preparation state after transition', async () => {
    render(<UploadSuccessLoadingState videoId="test-video-123" />);
    
    // Fast-forward time by 2 seconds
    jest.advanceTimersByTime(2000);
    
    await waitFor(() => {
      expect(screen.getByText('Starting AI Analysis')).toBeInTheDocument();
      expect(screen.getByText('Initializing')).toBeInTheDocument();
      expect(screen.getByText('2-3 minutes')).toBeInTheDocument();
    });
  });

  it('does not show watch button when onStartWatching is not provided', () => {
    render(<UploadSuccessLoadingState videoId="test-video-123" />);
    
    expect(screen.queryByText('Watch')).not.toBeInTheDocument();
  });

  it('shows preparing analysis message initially', () => {
    render(<UploadSuccessLoadingState videoId="test-video-123" />);
    
    expect(screen.getByText('Preparing analysis...')).toBeInTheDocument();
  });
});