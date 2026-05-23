import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { InputBar } from '@/components/video/InputBar';
import { useVideoStore, useAuthStore } from '@/stores';

// Set up environment variables for Cognito
process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID = 'test-pool-id';
process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID = 'test-client-id';

// Mock dependencies
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/stores', () => ({
  useVideoStore: jest.fn(),
  useAuthStore: jest.fn(),
}));

jest.mock('@/lib', () => ({
  validateVideoUrl: jest.fn(),
  detectPlatform: jest.fn(),
}));

jest.mock('@/lib/auth/cognito', () => ({
  signUp: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
  getCurrentUser: jest.fn(),
  confirmSignUp: jest.fn(),
  resendConfirmationCode: jest.fn(),
}));

const mockPush = jest.fn();
const mockUploadVideo = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  
  (useRouter as jest.Mock).mockReturnValue({
    push: mockPush,
  });
  
  (useVideoStore as jest.Mock).mockReturnValue(mockUploadVideo);
  (useAuthStore as jest.Mock).mockReturnValue(true);
  
  // Mock validation functions
  const { validateVideoUrl, detectPlatform } = require('@/lib');
  validateVideoUrl.mockReturnValue(true);
  detectPlatform.mockReturnValue('youtube');
});

describe('InputBar Upload Success Flow', () => {
  it('should redirect to analysis page immediately after successful URL upload', async () => {
    // Mock successful upload
    mockUploadVideo.mockResolvedValue('test-video-id-456');
    
    render(<InputBar />);
    
    // Enter a YouTube URL
    const input = screen.getByPlaceholderText(/paste youtube or instagram/i);
    fireEvent.change(input, { target: { value: 'https://www.youtube.com/watch?v=test123' } });
    
    // Submit the form
    const submitButton = screen.getByRole('button', { type: 'submit' });
    fireEvent.click(submitButton);
    
    // Wait for upload to complete and redirect
    await waitFor(() => {
      expect(mockUploadVideo).toHaveBeenCalledWith({
        url: 'https://www.youtube.com/watch?v=test123',
        platform: 'youtube',
      });
      expect(mockPush).toHaveBeenCalledWith('/analysis/test-video-id-456');
    });
  });
  
  it('should handle redirect failures gracefully', async () => {
    // Mock successful upload but failed redirect
    mockUploadVideo.mockResolvedValue('test-video-id-456');
    mockPush.mockImplementation(() => {
      throw new Error('Navigation failed');
    });
    
    render(<InputBar />);
    
    const input = screen.getByPlaceholderText(/paste youtube or instagram/i);
    fireEvent.change(input, { target: { value: 'https://www.youtube.com/watch?v=test123' } });
    
    const submitButton = screen.getByRole('button', { type: 'submit' });
    fireEvent.click(submitButton);
    
    // Should show error message for redirect failure
    await waitFor(() => {
      expect(screen.getByText(/upload successful, but failed to navigate/i)).toBeInTheDocument();
    });
  });
  
  it('should clear URL input after successful upload', async () => {
    // Mock successful upload and redirect
    mockUploadVideo.mockResolvedValue('test-video-id-789');
    
    render(<InputBar />);
    
    const input = screen.getByPlaceholderText(/paste youtube or instagram/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'https://www.youtube.com/watch?v=test123' } });
    
    expect(input.value).toBe('https://www.youtube.com/watch?v=test123');
    
    const submitButton = screen.getByRole('button', { type: 'submit' });
    fireEvent.click(submitButton);
    
    // URL should be cleared after successful upload
    await waitFor(() => {
      expect(input.value).toBe('');
    });
  });
});