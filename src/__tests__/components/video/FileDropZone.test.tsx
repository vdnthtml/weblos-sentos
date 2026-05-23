import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { FileDropZone } from '@/components/video/FileDropZone';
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

jest.mock('@/hooks/useFileUploadStatus', () => ({
  useFileUploadStatus: jest.fn(),
}));

jest.mock('@/lib/websocket', () => ({
  wsClient: {
    subscribeToVideo: jest.fn(),
    unsubscribeFromVideo: jest.fn(),
  },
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
  
  // Mock useFileUploadStatus
  const { useFileUploadStatus } = require('@/hooks/useFileUploadStatus');
  useFileUploadStatus.mockReturnValue({
    status: { status: 'uploaded', progress: 0 },
    startPolling: jest.fn(),
  });
});

describe('FileDropZone Upload Success Flow', () => {
  it('should redirect to analysis page immediately after successful upload', async () => {
    // Mock successful upload
    mockUploadVideo.mockResolvedValue('test-video-id-123');
    
    render(<FileDropZone />);
    
    // Create a test file
    const file = new File(['test video content'], 'test-video.mp4', {
      type: 'video/mp4',
    });
    
    // Simulate file selection
    const fileInput = screen.getByText('Choose File').parentElement?.querySelector('input[type="file"]');
    
    if (fileInput) {
      Object.defineProperty(fileInput, 'files', {
        value: [file],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      // Wait for file to be selected
      await waitFor(() => {
        expect(screen.getByText('test-video.mp4')).toBeInTheDocument();
      });
      
      // Click upload button
      const uploadButton = screen.getByRole('button', { name: /analyze video/i });
      fireEvent.click(uploadButton);
      
      // Wait for upload to complete and redirect
      await waitFor(() => {
        expect(mockUploadVideo).toHaveBeenCalledWith({
          file,
          platform: 'upload',
        });
        expect(mockPush).toHaveBeenCalledWith('/analysis/test-video-id-123');
      });
    }
  });
  
  it('should handle redirect failures gracefully', async () => {
    // Mock successful upload but failed redirect
    mockUploadVideo.mockResolvedValue('test-video-id-123');
    mockPush.mockImplementation(() => {
      throw new Error('Navigation failed');
    });
    
    render(<FileDropZone />);
    
    const file = new File(['test video content'], 'test-video.mp4', {
      type: 'video/mp4',
    });
    
    const fileInput = screen.getByText('Choose File').parentElement?.querySelector('input[type="file"]');
    
    if (fileInput) {
      Object.defineProperty(fileInput, 'files', {
        value: [file],
        writable: false,
      });
      
      fireEvent.change(fileInput);
      
      await waitFor(() => {
        expect(screen.getByText('test-video.mp4')).toBeInTheDocument();
      });
      
      const uploadButton = screen.getByRole('button', { name: /analyze video/i });
      fireEvent.click(uploadButton);
      
      // Should show error message for redirect failure
      await waitFor(() => {
        expect(screen.getByText(/upload successful, but failed to navigate/i)).toBeInTheDocument();
      });
    }
  });
});