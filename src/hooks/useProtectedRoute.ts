'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface UseProtectedRouteOptions {
  redirectTo?: string;
  requireAuth?: boolean;
  onUnauthorized?: () => void;
}

export function useProtectedRoute(options: UseProtectedRouteOptions = {}) {
  const { 
    redirectTo = '/auth/sign-in', 
    requireAuth = true,
    onUnauthorized 
  } = options;
  
  const { isAuthenticated, isLoading, login } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Don't redirect while still loading
    if (isLoading) return;

    // If auth is required but user is not authenticated
    if (requireAuth && !isAuthenticated) {
      if (onUnauthorized) {
        onUnauthorized();
      } else {
        // Redirect to login page or trigger OAuth login
        if (redirectTo === '/auth/sign-in') {
          login(); // Trigger OAuth login directly
        } else {
          router.push(redirectTo);
        }
      }
    }
  }, [isAuthenticated, isLoading, requireAuth, redirectTo, onUnauthorized, router, login]);

  return {
    isAuthenticated,
    isLoading,
    canAccess: !requireAuth || isAuthenticated,
    // Helper functions
    requireAuthentication: () => {
      if (!isAuthenticated) {
        login();
        return false;
      }
      return true;
    },
    redirectToLogin: () => {
      login();
    },
    redirectTo: (path: string) => {
      router.push(path);
    }
  };
}