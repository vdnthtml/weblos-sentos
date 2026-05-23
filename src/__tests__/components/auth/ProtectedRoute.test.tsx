import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AuthProvider } from '@/contexts/AuthContext';
import { User } from '@/types/auth';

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
    return Promise.reject(new Error('Unknown endpoint'));
  });

  const MockAuthProvider = ({ children }: { children: React.ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  );
  MockAuthProvider.displayName = 'MockAuthProvider';
  return MockAuthProvider;
};

describe('ProtectedRoute', () => {
  const TestContent = () => <div data-testid="protected-content">Protected Content</div>;
  TestContent.displayName = 'TestContent';
  const CustomFallback = () => <div data-testid="custom-fallback">Custom Fallback</div>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows loading state when authentication is loading', async () => {
    const Wrapper = createWrapper(null, false, true);
    
    render(
      <Wrapper>
        <ProtectedRoute>
          <TestContent />
        </ProtectedRoute>
      </Wrapper>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('shows login page when user is not authenticated', async () => {
    const Wrapper = createWrapper(null, false, false);
    
    render(
      <Wrapper>
        <ProtectedRoute>
          <TestContent />
        </ProtectedRoute>
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Welcome to Helixar')).toBeInTheDocument();
    });
    
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
  });

  it('shows custom fallback when provided and user is not authenticated', async () => {
    const Wrapper = createWrapper(null, false, false);
    
    render(
      <Wrapper>
        <ProtectedRoute fallback={<CustomFallback />}>
          <TestContent />
        </ProtectedRoute>
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByTestId('custom-fallback')).toBeInTheDocument();
    });
    
    expect(screen.queryByTestId('protected-content')).not.toBeInTheDocument();
    expect(screen.queryByText('Welcome to Helixar')).not.toBeInTheDocument();
  });

  it('shows protected content when user is authenticated', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      tier: 'free',
    };
    
    const Wrapper = createWrapper(mockUser, true, false);
    
    render(
      <Wrapper>
        <ProtectedRoute>
          <TestContent />
        </ProtectedRoute>
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByTestId('protected-content')).toBeInTheDocument();
    });
    
    expect(screen.queryByText('Welcome to Helixar')).not.toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
});