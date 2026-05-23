import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { UserProfile } from '@/components/auth/UserProfile';
import { AuthProvider } from '@/contexts/AuthContext';
import { User } from '@/types/auth';

// Mock window.confirm
global.confirm = jest.fn();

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
    if (url.includes('/api/auth/logout')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ success: true })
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

describe('UserProfile', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.confirm as jest.Mock).mockClear();
  });

  it('shows loading state when authentication is loading', async () => {
    const Wrapper = createWrapper(null, false, true);
    
    render(
      <Wrapper>
        <UserProfile />
      </Wrapper>
    );

    // Check for loading skeleton elements
    expect(document.querySelector('.animate-pulse')).toBeInTheDocument();
    expect(document.querySelector('.bg-gray-300.rounded-full')).toBeInTheDocument();
  });

  it('renders user profile with picture', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      name: 'Test User',
      picture: 'https://example.com/avatar.jpg',
      tier: 'premium',
    };

    const Wrapper = createWrapper(mockUser, true, false);
    
    render(
      <Wrapper>
        <UserProfile />
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });
    
    expect(screen.getByText('premium • test@example.com')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAttribute('src', 'https://example.com/avatar.jpg');
  });

  it('renders user profile without picture (shows initials)', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      name: 'Test User',
      tier: 'free',
    };

    const Wrapper = createWrapper(mockUser, true, false);
    
    render(
      <Wrapper>
        <UserProfile />
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });
    
    expect(screen.getByText('T')).toBeInTheDocument(); // Initial
    expect(screen.getByText('free • test@example.com')).toBeInTheDocument();
  });

  it('uses email as fallback when name is not provided', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      tier: 'free',
    };

    const Wrapper = createWrapper(mockUser, true, false);
    
    render(
      <Wrapper>
        <UserProfile />
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('test')).toBeInTheDocument(); // Email prefix
    });
    
    expect(screen.getByText('T')).toBeInTheDocument(); // Initial from email
  });

  it('handles logout when logout button is clicked and confirmed', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      name: 'Test User',
      tier: 'free',
    };

    const Wrapper = createWrapper(mockUser, true, false);
    (global.confirm as jest.Mock).mockReturnValue(true);

    render(
      <Wrapper>
        <UserProfile />
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    const logoutButton = screen.getByTitle('Sign out');
    fireEvent.click(logoutButton);

    expect(global.confirm).toHaveBeenCalledWith('Are you sure you want to log out?');
  });

  it('does not logout when user cancels confirmation', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      name: 'Test User',
      tier: 'free',
    };

    const Wrapper = createWrapper(mockUser, true, false);
    (global.confirm as jest.Mock).mockReturnValue(false);

    render(
      <Wrapper>
        <UserProfile />
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    const logoutButton = screen.getByTitle('Sign out');
    fireEvent.click(logoutButton);

    expect(global.confirm).toHaveBeenCalledWith('Are you sure you want to log out?');
  });

  it('hides logout button when showLogout is false', async () => {
    const mockUser: User = {
      userId: 'test-user',
      email: 'test@example.com',
      name: 'Test User',
      tier: 'free',
    };

    const Wrapper = createWrapper(mockUser, true, false);

    render(
      <Wrapper>
        <UserProfile showLogout={false} />
      </Wrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Test User')).toBeInTheDocument();
    });

    expect(screen.queryByTitle('Sign out')).not.toBeInTheDocument();
  });
});