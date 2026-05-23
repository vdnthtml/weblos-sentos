import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LoadingState, LoadingStateProps } from '@/components/video/LoadingState';

const defaultProps: LoadingStateProps = {
  status: 'processing',
  videoId: 'test-video-123',
  progress: 50,
};

describe('LoadingState', () => {
  it('renders uploading state correctly', async () => {
    render(<LoadingState {...defaultProps} status="uploading" progress={25} />);
    
    expect(screen.getByText('Uploading Video')).toBeInTheDocument();
    expect(screen.getByText('Your video is being uploaded to our secure servers')).toBeInTheDocument();
    
    // Wait for animated progress to update
    await waitFor(() => {
      expect(screen.getByText('25%')).toBeInTheDocument();
    });
  });

  it('renders processing state with stages', () => {
    render(<LoadingState {...defaultProps} status="processing" progress={60} />);
    
    expect(screen.getByText('Analyzing Your Video')).toBeInTheDocument();
    expect(screen.getByText('Our AI is analyzing your video content and generating insights')).toBeInTheDocument();
    expect(screen.getByText('Processing Stages')).toBeInTheDocument();
    expect(screen.getByText('AI Analysis')).toBeInTheDocument();
  });

  it('renders failed state with retry button', () => {
    const onRetry = jest.fn();
    render(
      <LoadingState 
        {...defaultProps} 
        status="failed" 
        onRetry={onRetry}
        errorMessage="Custom error message"
      />
    );
    
    expect(screen.getByText('Analysis Failed')).toBeInTheDocument();
    expect(screen.getByText('Custom error message')).toBeInTheDocument();
    
    const retryButton = screen.getByText('Try Again');
    expect(retryButton).toBeInTheDocument();
    
    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('displays estimated time when provided', () => {
    render(<LoadingState {...defaultProps} estimatedTime={125} />);
    
    expect(screen.getByText('Estimated time: 2m 5s')).toBeInTheDocument();
  });

  it('displays estimated time in seconds only for short durations', () => {
    render(<LoadingState {...defaultProps} estimatedTime={45} />);
    
    expect(screen.getByText('Estimated time: 45s')).toBeInTheDocument();
  });

  it('shows correct processing stage based on progress', () => {
    const { rerender } = render(<LoadingState {...defaultProps} progress={20} />);
    expect(screen.getByText('Uploading video')).toBeInTheDocument();
    
    rerender(<LoadingState {...defaultProps} progress={40} />);
    expect(screen.getByText('Extracting frames')).toBeInTheDocument();
    
    rerender(<LoadingState {...defaultProps} progress={60} />);
    expect(screen.getByText('AI Analysis')).toBeInTheDocument();
    
    rerender(<LoadingState {...defaultProps} progress={80} />);
    expect(screen.getByText('Finalizing results')).toBeInTheDocument();
  });

  it('animates progress changes', async () => {
    const { rerender } = render(<LoadingState {...defaultProps} progress={30} />);
    
    rerender(<LoadingState {...defaultProps} progress={70} />);
    
    // Progress should animate to new value
    await waitFor(() => {
      expect(screen.getByText('70%')).toBeInTheDocument();
    });
  });

  it('displays video ID in all states', () => {
    const { rerender } = render(<LoadingState {...defaultProps} />);
    expect(screen.getByText(/Video ID:/)).toBeInTheDocument();
    expect(screen.getByText(/test-video-123/)).toBeInTheDocument();
    
    rerender(<LoadingState {...defaultProps} status="failed" />);
    expect(screen.getByText(/Video ID:/)).toBeInTheDocument();
    expect(screen.getByText(/test-video-123/)).toBeInTheDocument();
    
    rerender(<LoadingState {...defaultProps} status="uploading" />);
    expect(screen.getByText(/Video ID:/)).toBeInTheDocument();
    expect(screen.getByText(/test-video-123/)).toBeInTheDocument();
  });

  it('does not show processing stages for uploading status', () => {
    render(<LoadingState {...defaultProps} status="uploading" />);
    
    expect(screen.queryByText('Processing Stages')).not.toBeInTheDocument();
  });

  it('does not show retry button when onRetry is not provided', () => {
    render(<LoadingState {...defaultProps} status="failed" />);
    
    expect(screen.queryByText('Try Again')).not.toBeInTheDocument();
  });
});