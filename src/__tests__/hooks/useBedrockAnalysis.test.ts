import { renderHook, act } from '@testing-library/react';
import { useBedrockAnalysis } from '@/hooks/useBedrockAnalysis';
import { useVideoStore } from '@/stores/videoStore';

// Mock the video store
jest.mock('@/stores/videoStore');

// Mock Cognito and other dependencies
jest.mock('@/lib/auth/cognito', () => ({
  signUp: jest.fn(),
  signIn: jest.fn(),
  signOut: jest.fn(),
  getCurrentUser: jest.fn(),
  confirmSignUp: jest.fn(),
  resendConfirmationCode: jest.fn(),
  forgotPassword: jest.fn(),
  confirmPassword: jest.fn(),
}));

jest.mock('@/lib/api', () => ({
  apiClient: {
    getVideoStatus: jest.fn(),
    getVideoResults: jest.fn(),
  }
}));

describe('useBedrockAnalysis', () => {
  const mockUseVideoStore = useVideoStore as jest.MockedFunction<typeof useVideoStore>;
  
  const mockStoreState = {
    bedrockAnalysis: {},
    bedrockStatus: {},
    startBedrockPolling: jest.fn(),
    stopBedrockPolling: jest.fn(),
    refreshVideoStatus: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseVideoStore.mockImplementation((selector: any) => {
      if (typeof selector === 'function') {
        return selector(mockStoreState);
      }
      return mockStoreState;
    });
  });

  it('should return initial state for new video', () => {
    const { result } = renderHook(() => useBedrockAnalysis('video-123'));
    
    expect(result.current.analysis).toBeNull();
    expect(result.current.status).toBe('uploading');
    expect(result.current.isLoading).toBe(true);
    expect(result.current.isComplete).toBe(false);
    expect(result.current.isFailed).toBe(false);
    expect(result.current.hasAnalysis).toBe(false);
  });

  it('should return analysis when available', () => {
    mockStoreState.bedrockAnalysis['video-123'] = '# Test Analysis';
    mockStoreState.bedrockStatus['video-123'] = 'completed';
    
    const { result } = renderHook(() => useBedrockAnalysis('video-123'));
    
    expect(result.current.analysis).toBe('# Test Analysis');
    expect(result.current.status).toBe('completed');
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isComplete).toBe(true);
    expect(result.current.isFailed).toBe(false);
    expect(result.current.hasAnalysis).toBe(true);
  });

  it('should handle failed status', () => {
    mockStoreState.bedrockStatus['video-123'] = 'failed';
    
    const { result } = renderHook(() => useBedrockAnalysis('video-123'));
    
    expect(result.current.status).toBe('failed');
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isComplete).toBe(false);
    expect(result.current.isFailed).toBe(true);
  });

  it('should start polling automatically for videos without analysis', () => {
    // Set up state where polling should start (no analysis, status is processing)
    mockStoreState.bedrockAnalysis = {}; // No analysis
    mockStoreState.bedrockStatus = { 'video-123': 'processing' }; // Processing status
    
    renderHook(() => useBedrockAnalysis('video-123'));
    
    expect(mockStoreState.startBedrockPolling).toHaveBeenCalledWith('video-123');
  });

  it('should not start polling for completed videos', () => {
    mockStoreState.bedrockAnalysis['video-123'] = '# Test Analysis';
    mockStoreState.bedrockStatus['video-123'] = 'completed';
    
    renderHook(() => useBedrockAnalysis('video-123'));
    
    expect(mockStoreState.startBedrockPolling).not.toHaveBeenCalled();
  });

  it('should provide control functions', () => {
    const { result } = renderHook(() => useBedrockAnalysis('video-123'));
    
    act(() => {
      result.current.startPolling();
    });
    expect(mockStoreState.startBedrockPolling).toHaveBeenCalledWith('video-123');
    
    act(() => {
      result.current.stopPolling();
    });
    expect(mockStoreState.stopBedrockPolling).toHaveBeenCalledWith('video-123');
    
    act(() => {
      result.current.refresh();
    });
    expect(mockStoreState.refreshVideoStatus).toHaveBeenCalledWith('video-123');
  });

  it('should cleanup polling on unmount', () => {
    const { unmount } = renderHook(() => useBedrockAnalysis('video-123'));
    
    unmount();
    
    expect(mockStoreState.stopBedrockPolling).toHaveBeenCalledWith('video-123');
  });
});