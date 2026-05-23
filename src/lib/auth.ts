import { User } from '@/types';
import { apiClient } from './api';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

export class AuthService {
  private static instance: AuthService;
  private currentUser: User | null = null;
  private isAuthenticated: boolean = false;
  private isLoading: boolean = false;

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async initialize(): Promise<void> {
    this.isLoading = true;
    try {
      const response = await apiClient.getCurrentUser();
      this.currentUser = response.user;
      this.isAuthenticated = response.isAuthenticated;
    } catch (error) {
      console.log('User not authenticated:', error);
      this.currentUser = null;
      this.isAuthenticated = false;
    } finally {
      this.isLoading = false;
    }
  }

  async signIn(email: string, password: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/api/auth/signin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      const data = await response.json();
      
      // Store tokens
      if (data.tokens) {
        return data.tokens;
      }
      
      return data;
    } catch (error: any) {
      console.error('Sign in error:', error);
      throw error;
    }
  }

  async signUp(email: string, password: string, name: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/api/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password, name }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Registration failed');
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('Sign up error:', error);
      throw error;
    }
  }

  async confirmSignUp(email: string, code: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/api/auth/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, code }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Confirmation failed');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Confirm sign up error:', error);
      throw error;
    }
  }

  async forgotPassword(email: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Password reset request failed');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Forgot password error:', error);
      throw error;
    }
  }

  async resendConfirmationCode(email: string): Promise<any> {
    try {
      const response = await fetch(`${API_URL}/api/auth/resend-code`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to resend code');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Resend code error:', error);
      throw error;
    }
  }

  async signOut(): Promise<void> {
    try {
      // Call backend logout endpoint
      await fetch(`${API_URL}/api/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      
      // Clear local state
      this.currentUser = null;
      this.isAuthenticated = false;
    } catch (error) {
      console.error('Logout error:', error);
      // Clear local state even if backend call fails
      this.currentUser = null;
      this.isAuthenticated = false;
    }
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  getIsAuthenticated(): boolean {
    return this.isAuthenticated;
  }

  getIsLoading(): boolean {
    return this.isLoading;
  }

  // Check if user needs authentication for protected actions
  requireAuth(): boolean {
    if (!this.isAuthenticated) {
      return false;
    }
    return true;
  }
}

// Create singleton instance
export const authService = AuthService.getInstance();

