import React from 'react';
import { render, screen } from '@testing-library/react';
import { SimpleBedrockDisplay } from '@/components/video/SimpleBedrockDisplay';

// Mock the lucide-react icons
jest.mock('lucide-react', () => ({
  Brain: () => <div data-testid="brain-icon">Brain</div>,
  AlertCircle: () => <div data-testid="alert-icon">Alert</div>,
  RefreshCw: () => <div data-testid="refresh-icon">Refresh</div>,
}));

// Mock the error handling and parser modules
jest.mock('@/lib/errorHandling', () => ({
  ErrorHandler: {
    handleBedrockAnalysisError: jest.fn(() => ({
      type: 'parsing_error',
      message: 'Test error',
      fallbackContent: 'Test fallback'
    })),
    getUserFriendlyMessage: jest.fn(() => 'User friendly error message')
  }
}));

jest.mock('@/lib/bedrockMarkdownParser', () => ({
  parseBedrockAnalysis: jest.fn((content) => content),
  isAnalysisError: jest.fn(() => false)
}));

describe('SimpleBedrockDisplay Accessibility', () => {
  const mockProps = {
    analysisContent: '# Video Performance Analysis\n\nTest analysis content',
    isLoading: false,
    error: null,
    processingStatus: 'completed' as const,
    videoId: 'test-video-123'
  };

  it('should have proper ARIA labels and roles', () => {
    render(<SimpleBedrockDisplay {...mockProps} />);
    
    // Check main container has proper role
    expect(screen.getByRole('main')).toBeInTheDocument();
    
    // Check header has proper role
    expect(screen.getByRole('banner')).toBeInTheDocument();
    
    // Check analysis content has proper role
    expect(screen.getByRole('document')).toBeInTheDocument();
    expect(screen.getByRole('article')).toBeInTheDocument();
  });

  it('should have skip link for keyboard navigation', () => {
    render(<SimpleBedrockDisplay {...mockProps} />);
    
    const skipLink = screen.getByText('Skip to analysis content');
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute('href', '#analysis-content');
  });

  it('should have proper heading hierarchy', () => {
    render(<SimpleBedrockDisplay {...mockProps} />);
    
    // Main heading should be h1
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AI Analysis');
  });

  it('should have proper status indicators with ARIA live regions', () => {
    render(<SimpleBedrockDisplay {...mockProps} />);
    
    const statusRegion = screen.getByRole('status');
    expect(statusRegion).toHaveAttribute('aria-live', 'polite');
    expect(statusRegion).toHaveTextContent('Complete');
  });

  it('should handle loading state with proper accessibility', () => {
    const loadingProps = {
      ...mockProps,
      isLoading: true,
      processingStatus: 'processing' as const
    };
    
    render(<SimpleBedrockDisplay {...loadingProps} />);
    
    // Check for loading status with proper ARIA attributes
    const loadingStatus = screen.getByRole('status');
    expect(loadingStatus).toHaveAttribute('aria-live', 'polite');
    
    // Check for progress bar
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
  });

  it('should handle error state with proper accessibility', () => {
    const errorProps = {
      ...mockProps,
      error: 'Test error message'
    };
    
    render(<SimpleBedrockDisplay {...errorProps} />);
    
    // Check for error alert
    const errorAlert = screen.getByRole('alert');
    expect(errorAlert).toHaveAttribute('aria-live', 'assertive');
    
    // Check for retry button with proper labeling
    const retryButton = screen.getByRole('button', { name: /retry/i });
    expect(retryButton).toBeInTheDocument();
  });

  it('should have proper focus management', () => {
    render(<SimpleBedrockDisplay {...mockProps} />);
    
    const analysisContainer = screen.getByRole('document');
    expect(analysisContainer).toHaveAttribute('tabIndex', '0');
    expect(analysisContainer).toHaveAttribute('id', 'analysis-content');
  });

  it('should have screen reader descriptions', () => {
    render(<SimpleBedrockDisplay {...mockProps} />);
    
    // Check for screen reader only description
    expect(screen.getByText(/AI-generated video analysis content/)).toBeInTheDocument();
  });

  it('should support high contrast mode', () => {
    render(<SimpleBedrockDisplay {...mockProps} />);
    
    const analysisContainer = screen.getByRole('document');
    
    // Check that the component has the necessary CSS classes for styling
    expect(analysisContainer).toHaveClass('bedrock-analysis-container');
  });
});