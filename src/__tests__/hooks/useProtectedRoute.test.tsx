import React from 'react';
import { renderHook } from '@testing-library/react';
import { useProtectedRoute } from '@/hooks/useProtectedRoute';
import { AuthProvider } from '@/contexts/AuthContext';
import { User } from '@/types/auth';

// Mock Next.js router
const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    prefetch: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    refresh: jest.fn(),
  }),
}));

// Create a test wrapper that provides AuthContext
const createWrapper = (initialUser: User | null = null, isAuthenticated = false, isLoading = false) => {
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
    if (url.includes('/api/auth/login-url')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          success: true,
          loginUrl: 'https://oauth.example.com/login'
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

describe('useProtectedRoute', () => {
  beforeEach(() => {
    mockPush.mockClear();
    jest.clearAllMocks();
  });

  it('allows access when user is authenticated', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      tier: 'free',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useProtectedRoute(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.canAccess).toBe(true);
  });

  it('does not redirect while loading', async () => {
    const wrapper = createWrapper(null, false, true);
    const { result } = renderHook(() => useProtectedRoute(), { wrapper });

    expect(result.current.canAccess).toBe(false);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('redirects to custom path when specified', async () => {
    const wrapper = createWrapper(null, false, false);
    renderHook(() => useProtectedRoute({ redirectTo: '/custom-login' }), { wrapper });

    // Wait for auth context to initialize and trigger redirect
    await new Promise(resolve => setTimeout(resolve, 200));

    expect(mockPush).toHaveBeenCalledWith('/custom-login');
  });

  it('calls onUnauthorized callback when provided', async () => {
    const mockOnUnauthorized = jest.fn();
    
    const wrapper = createWrapper(null, false, false);
    renderHook(() => useProtectedRoute({ onUnauthorized: mockOnUnauthorized }), { wrapper });

    // Wait for auth context to initialize and trigger callback
    await new Promise(resolve => setTimeout(resolve, 200));

    expect(mockOnUnauthorized).toHaveBeenCalledTimes(1);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('allows access when requireAuth is false', async () => {
    const wrapper = createWrapper(null, false, false);
    const { result } = renderHook(() => useProtectedRoute({ requireAuth: false }), { wrapper });

    expect(result.current.canAccess).toBe(true);
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('requireAuthentication helper works correctly when authenticated', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      tier: 'free',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useProtectedRoute(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.requireAuthentication()).toBe(true);
  });

  it('requireAuthentication triggers login when not authenticated', async () => {
    const wrapper = createWrapper(null, false, false);
    const { result } = renderHook(() => useProtectedRoute(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    expect(result.current.requireAuthentication()).toBe(false);
  });

  it('redirectTo helper works correctly', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      tier: 'free',
    };

    const wrapper = createWrapper(mockUser, true, false);
    const { result } = renderHook(() => useProtectedRoute(), { wrapper });

    // Wait for auth context to initialize
    await new Promise(resolve => setTimeout(resolve, 100));

    result.current.redirectTo('/dashboard');
    expect(mockPush).toHaveBeenCalledWith('/dashboard');
  });
});