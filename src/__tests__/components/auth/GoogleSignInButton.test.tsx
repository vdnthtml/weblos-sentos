import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';
import { AuthProvider } from '@/contexts/AuthContext';

describe('GoogleSignInButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock fetch for auth context
    global.fetch = jest.fn().mockImplementation((url: string) => {
      if (url.includes('/api/auth/me')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: false,
            user: null,
            isAuthenticated: false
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

    // Window.location is already mocked in jest.setup.js
  });

  it('renders correctly', async () => {
    render(
      <AuthProvider>
        <GoogleSignInButton />
      </AuthProvider>
    );
    
    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(screen.getByText('Continue with Google')).toBeInTheDocument();
  });

  it('calls login when clicked', async () => {
    render(
      <AuthProvider>
        <GoogleSignInButton />
      </AuthProvider>
    );
    
    // Wait for auth context to initialize
    await waitFor(() => {
      expect(screen.getByRole('button')).not.toBeDisabled();
    });

    const button = screen.getByRole('button');
    fireEvent.click(button);

    // Should show loading state
    await waitFor(() => {
      expect(screen.getByText('Redirecting...')).toBeInTheDocument();
    });
  });

  it('shows loading state when clicked', async () => {
    render(
      <AuthProvider>
        <GoogleSignInButton />
      </AuthProvider>
    );
    
    // Wait for auth context to initialize
    await waitFor(() => {
      expect(screen.getByRole('button')).not.toBeDisabled();
    });

    const button = screen.getByRole('button');
    fireEvent.click(button);

    await waitFor(() => {
      expect(screen.getByText('Redirecting...')).toBeInTheDocument();
      expect(button).toBeDisabled();
    });
  });

  it('handles login error gracefully', async () => {
    // Mock fetch to fail on login URL request
    global.fetch = jest.fn().mockImplementation((url: string) => {
      if (url.includes('/api/auth/me')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            success: false,
            user: null,
            isAuthenticated: false
          })
        });
      }
      if (url.includes('/api/auth/login-url')) {
        return Promise.reject(new Error('Login failed'));
      }
      return Promise.reject(new Error('Unknown endpoint'));
    });

    render(
      <AuthProvider>
        <GoogleSignInButton />
      </AuthProvider>
    );
    
    // Wait for auth context to initialize
    await waitFor(() => {
      expect(screen.getByRole('button')).not.toBeDisabled();
    });

    const button = screen.getByRole('button');
    fireEvent.click(button);

    // Should show loading state first
    await waitFor(() => {
      expect(screen.getByText('Redirecting...')).toBeInTheDocument();
    });

    // The button will stay in redirecting state because the auth context 
    // handles the error by redirecting to fallback URL
    expect(button).toBeDisabled();
  });
});