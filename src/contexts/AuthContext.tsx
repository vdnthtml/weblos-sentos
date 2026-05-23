'use client';

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { SessionExpiredModal } from '@/components/auth/SessionExpiredModal';
import { initTokenRefresh, tokenRefreshManager } from '@/lib/tokenRefresh';
import * as ga from '@/lib/googleAnalytics';

interface User {
  userId: string;
  email: string;
  name?: string;
  picture?: string;
  tier?: 'free' | 'pro';
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  login: (tokens: any) => void;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Track if OAuth login just completed - prevents race condition logout
let oauthJustCompleted = false;
let oauthCompletedTimeout: NodeJS.Timeout | null = null;
let oauthProcessed = false; // Prevent double-processing

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showSessionExpiredModal, setShowSessionExpiredModal] = useState(false);
  
  // Ref to track if checkAuth is currently running (prevents concurrent calls)
  const checkAuthInProgress = useRef(false);

  // ============================================
  // 🚀 PROCESS OAUTH TOKENS DIRECTLY IN CONTEXT
  // This runs BEFORE checkAuth to handle OAuth callback
  // ============================================
  const processOAuthCallback = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined') return false;
    if (oauthProcessed) return false;
    
    const urlParams = new URLSearchParams(window.location.search);
    const authSuccess = urlParams.get('auth');
    const tokensParam = urlParams.get('tokens');
    
    if (authSuccess !== 'success' || !tokensParam) {
      return false;
    }
    
    // Mark as processed to prevent duplicate handling
    oauthProcessed = true;
    console.log('🔐 [AuthContext] Processing OAuth callback directly...');
    
    try {
      // Decode tokens from URL
      const decodedString = atob(decodeURIComponent(tokensParam));
      const tokenData = JSON.parse(decodedString);
      
      // Store tokens
      if (tokenData.accessToken) {
        localStorage.setItem('accessToken', tokenData.accessToken);
      }
      if (tokenData.idToken) {
        localStorage.setItem('idToken', tokenData.idToken);
      }
      if (tokenData.refreshToken) {
        localStorage.setItem('refreshToken', tokenData.refreshToken);
      }
      if (tokenData.user) {
        localStorage.setItem('user', JSON.stringify(tokenData.user));
        localStorage.setItem('isAuth', 'true');
        
        // Set user state immediately
        setUser({
          userId: tokenData.user.userId || tokenData.user.sub,
          email: tokenData.user.email,
          name: tokenData.user.name,
          picture: tokenData.user.picture,
          tier: tokenData.user.tier || 'free'
        });
        setIsAuthenticated(true);
        
        // Track in GA
        ga.setUserId(tokenData.user.userId || tokenData.user.sub);
        ga.setUserProperties({
          user_tier: tokenData.user.tier || 'free',
          user_email_domain: tokenData.user.email?.split('@')[1],
        });
      }
      
      // Set OAuth completion flag
      oauthJustCompleted = true;
      if (oauthCompletedTimeout) clearTimeout(oauthCompletedTimeout);
      oauthCompletedTimeout = setTimeout(() => {
        oauthJustCompleted = false;
      }, 5000);
      
      // Clean URL (remove tokens for security)
      const cleanUrl = window.location.pathname;
      window.history.replaceState({}, document.title, cleanUrl);
      
      console.log('✅ [AuthContext] OAuth tokens processed successfully');
      return true;
      
    } catch (error) {
      console.error('❌ [AuthContext] Failed to process OAuth tokens:', error);
      oauthProcessed = false; // Allow retry
      return false;
    }
  }, []);

  const checkAuth = useCallback(async () => {
    // Prevent concurrent checkAuth calls (React Strict Mode causes double-calls)
    if (checkAuthInProgress.current) {
      console.log('🔐 checkAuth already in progress, skipping duplicate call');
      return;
    }
    checkAuthInProgress.current = true;
    
    // 🚀 FIRST: Try to process OAuth callback if present
    const oauthHandled = await processOAuthCallback();
    if (oauthHandled) {
      console.log('🔐 OAuth handled, skipping normal auth check');
      setIsLoading(false);
      checkAuthInProgress.current = false;
      return;
    }
    
    // Check if OAuth just completed (within last 5 seconds)
    const oauthRecentlyCompleted = oauthJustCompleted;
    if (oauthRecentlyCompleted) {
      console.log('🔐 OAuth recently completed - will not redirect on 401');
    }
    
    // Helper function to redirect if on protected route
    const redirectIfProtectedRoute = () => {
      // Don't redirect if OAuth just completed
      if (oauthRecentlyCompleted) {
        console.log('🔐 Skipping redirect - OAuth recently completed');
        return;
      }
      
      if (typeof window !== 'undefined') {
        const protectedRoutes = ['/chat', '/dashboard', '/upload', '/analysis'];
        const currentPath = window.location.pathname;
        const isProtectedRoute = protectedRoutes.some(route => 
          currentPath === route || currentPath.startsWith(route + '/')
        );
        
        if (isProtectedRoute && currentPath !== '/auth/sign-in' && currentPath !== '/auth/sign-up') {
          console.log('🔄 Redirecting to sign-in from protected route:', currentPath);
          router.push('/auth/sign-in');
        }
      }
    };

    try {
      console.log('🔍 Checking auth...');

      // In development, cookies don't work across ports, so use Authorization header
      const headers: any = {
        'Content-Type': 'application/json',
      };
      
      // Get token from localStorage for API requests
      const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
      if (idToken) {
        console.log(`🔐 [AuthContext] Token for /me:`, {
          length: idToken.length,
          start: idToken.substring(0, 20) + '...',
          isJWT: idToken.split('.').length === 3
        });
        headers['Authorization'] = 'Bearer ' + idToken;
      } else {
        console.log('🔐 [AuthContext] No token in localStorage, relying on cookies');
      }
      
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      const response = await fetch(apiUrl + '/api/auth/me', {
        credentials: 'include', // Try cookies first
        headers,
      });

      console.log('📡 /api/auth/me response:', response.status);

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.user) {
          setIsAuthenticated(true);
          setUser(data.user);
          // Store only non-sensitive user data in localStorage for UI state
          // NOT tokens - those are in httpOnly cookies
          localStorage.setItem('isAuth', 'true');
          localStorage.setItem('user', JSON.stringify(data.user));
          console.log('✅ User authenticated via cookies:', data.user.email, 'Tier:', data.user.tier);
          
          // ✅ FIX: If we have tokens in response, restore them to localStorage
          // This ensures API calls work after page refresh
          if (data.tokens) {
            if (data.tokens.idToken) {
              localStorage.setItem('idToken', data.tokens.idToken);
              console.log('💾 Restored idToken to localStorage');
            }
            if (data.tokens.accessToken) {
              localStorage.setItem('accessToken', data.tokens.accessToken);
            }
            if (data.tokens.refreshToken) {
              localStorage.setItem('refreshToken', data.tokens.refreshToken);
            }
          } else {
            // If no tokens in response but we're authenticated, try to get them
            // This is a fallback - cookies should work, but some APIs need tokens
            console.log('⚠️ No tokens in /me response, but user is authenticated via cookies');
          }
          
          // Track user in Google Analytics
          ga.setUserId(data.user.userId);
          ga.setUserProperties({
            user_tier: data.user.tier || 'free',
            user_email_domain: data.user.email?.split('@')[1],
          });
        } else {
          console.log('⚠️ No valid token found - logging out');
          setIsAuthenticated(false);
          setUser(null);
          localStorage.removeItem('isAuth');
          localStorage.removeItem('user');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('idToken');
          redirectIfProtectedRoute();
        }
      } else if (response.status === 401) {
        // Not authenticated
        console.log('⚠️ 401 Unauthorized');
        
        // Don't clear tokens or redirect if OAuth just completed
        if (!oauthRecentlyCompleted) {
          console.log('⚠️ Logging out due to 401');
          setIsAuthenticated(false);
          setUser(null);
          localStorage.removeItem('isAuth');
          localStorage.removeItem('user');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('idToken');
          redirectIfProtectedRoute();
        } else {
          console.log('🔐 Keeping tokens - OAuth in progress or recently completed, will retry');
          // Don't change auth state - let OAuth handler or subsequent checkAuth handle it
        }
      } else {
        // Other error - treat as unauthenticated
        console.log('⚠️ Auth error:', response.status);
        
        // Don't clear tokens or redirect if OAuth just completed
        if (!oauthRecentlyCompleted) {
          setIsAuthenticated(false);
          setUser(null);
          localStorage.removeItem('isAuth');
          localStorage.removeItem('user');
          localStorage.removeItem('accessToken');
          localStorage.removeItem('idToken');
          redirectIfProtectedRoute();
        } else {
          console.log('🔐 Keeping tokens - OAuth recently completed');
        }
      }
    } catch (error) {
      console.error('❌ Auth check error:', error);
      
      // Don't clear tokens if OAuth just completed
      if (!oauthRecentlyCompleted) {
        setIsAuthenticated(false);
        setUser(null);
        localStorage.removeItem('isAuth');
        localStorage.removeItem('user');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('idToken');
        redirectIfProtectedRoute();
      } else {
        console.log('🔐 Keeping tokens - OAuth recently completed');
      }
    } finally {
      setIsLoading(false);
      checkAuthInProgress.current = false;
    }
  }, [router, processOAuthCallback]);

  const login = useCallback(async (tokens: any) => {
    console.log('🔐 AuthContext.login() called');

    // Set OAuth completion flag
    oauthJustCompleted = true;
    if (oauthCompletedTimeout) {
      clearTimeout(oauthCompletedTimeout);
    }
    oauthCompletedTimeout = setTimeout(() => {
      oauthJustCompleted = false;
      console.log('🔐 OAuth completion window closed');
    }, 5000);

    // Store tokens
    if (tokens?.idToken) {
      localStorage.setItem('idToken', tokens.idToken);
      localStorage.setItem('accessToken', tokens.accessToken);
      if (tokens.refreshToken) {
        localStorage.setItem('refreshToken', tokens.refreshToken);
      }
    }

    localStorage.setItem('isAuth', 'true');

    // Dispatch custom event for other components
    window.dispatchEvent(new CustomEvent('auth:login'));

    // Re-check auth to verify tokens work
    await checkAuth();
  }, [checkAuth]);

  const logout = useCallback(async () => {
    try {
      // Stop token refresh manager
      tokenRefreshManager.stop();

      // Call backend logout
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      await fetch(apiUrl + '/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    }

      // Clear all local auth data
      localStorage.removeItem('isAuth');
      localStorage.removeItem('user');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('idToken');
      // Note: Cannot clear httpOnly cookies from client - backend handles this
      
      setIsAuthenticated(false);
      setUser(null);

    // Dispatch custom event
    window.dispatchEvent(new CustomEvent('auth:logout'));

    // Redirect to home page (force reload to clear state)
    window.location.href = '/';
  }, []);

  // Initial auth check and token refresh manager
  useEffect(() => {
    checkAuth();
    initTokenRefresh(); // Start automatic token refresh
  }, [checkAuth]);

  // Listen for auth events
  useEffect(() => {
    const handleAuthLogin = () => checkAuth();
    const handleAuthLogout = () => {
      setIsAuthenticated(false);
      setUser(null);
    };
    const handleAuthFailure = () => {
      // Show session expired modal and logout
      console.log('🔐 Session expired, showing modal...');
      setShowSessionExpiredModal(true);
    };
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'isAuth' || e.key === null) {
        checkAuth();
      }
    };

    window.addEventListener('auth:login', handleAuthLogin);
    window.addEventListener('auth:logout', handleAuthLogout);
    window.addEventListener('auth-failure', handleAuthFailure); // ← NEW: Listen for expired tokens
    window.addEventListener('storage', handleStorage);

    return () => {
      window.removeEventListener('auth:login', handleAuthLogin);
      window.removeEventListener('auth:logout', handleAuthLogout);
      window.removeEventListener('auth-failure', handleAuthFailure); // ← NEW
      window.removeEventListener('storage', handleStorage);
    };
  }, [checkAuth, logout]);

  const handleSessionExpiredConfirm = () => {
    setShowSessionExpiredModal(false);
    logout();
  };

  const value = {
    isAuthenticated,
    user,
    isLoading,
    login,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      <SessionExpiredModal
        isOpen={showSessionExpiredModal}
        onConfirm={handleSessionExpiredConfirm}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
