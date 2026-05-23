import React from 'react';
import { renderHook } from '@testing-library/react';
import { useUser } from '@/hooks/useUser';
import { AuthProvider } from '@/contexts/AuthContext';
import { User } from '@/types/auth';

// Create a test wrapper that provides AuthContext
const createWrapper = (initialUser: User | null = null, isAuthenticated = false, isLoading = false) => {
  // Mock the API client for testing
  const mockApiClient = {
    getCurrentUser: jest.fn().mockResolvedValue({
      user: initialUser,
      isAuthenticated: isAuthenticated
    })
  };

  // Mock the fetch calls used by AuthContext
  global.fetch = jest.fn().mockImplementation((url: string) => {
    if (url.includes('/api/auth/me')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: isAuthenticated,
          user: initialUser,
          isAuthenticated: isAuthenticated
        })
      });
    }
    return Promise.reject(new Error('Unknown endpoint'));
  });

  const MockAuthProvider = ({ children }: { children: React.ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  );
  MockAuthProvider.displayName = 'MockAuthProvider';
  return MockAuthProvider;
};

describe('useUser', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns user data when authenticated', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      name: 'Test User',
      tier: 'premium',
      picture: 'https://example.com/avatar.jpg',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useUser(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.userName).toBe('Test User');
    expect(result.current.userEmail).toBe('test@example.com');
    expect(result.current.userTier).toBe('premium');
    expect(result.current.userPicture).toBe('https://example.com/avatar.jpg');
  });

  it('returns default values when not authenticated', async () => {
    const wrapper = createWrapper(null, false, false);
    const { result } = renderHook(() => useUser(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.isLoggedIn).toBe(false);
    expect(result.current.userName).toBe('');
    expect(result.current.userEmail).toBe('');
    expect(result.current.userTier).toBe('free');
    expect(result.current.userPicture).toBeUndefined();
  });

  it('uses email prefix as userName when name is not provided', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'testuser@example.com',
      tier: 'free',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useUser(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.userName).toBe('testuser');
  });

  it('hasPermission works correctly for different tiers', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      tier: 'premium',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useUser(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.hasPermission('upload_video')).toBe(true);
    expect(result.current.hasPermission('premium_features')).toBe(true);
    expect(result.current.hasPermission('enterprise_features')).toBe(false);
    expect(result.current.hasPermission('unknown_permission')).toBe(false);
  });

  it('canUploadVideo returns correct values', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      tier: 'free',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useUser(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.canUploadVideo()).toBe(true);
  });

  it('getDisplayName returns correct display name', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'testuser@example.com',
      name: 'Test User',
      tier: 'free',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useUser(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.getDisplayName()).toBe('Test User');
  });

  it('getInitials returns correct initials', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      name: 'Test User Name',
      tier: 'free',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useUser(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.getInitials()).toBe('TU');
  });
});