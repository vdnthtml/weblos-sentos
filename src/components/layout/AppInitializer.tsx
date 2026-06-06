'use client';

import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, usePathname } from 'next/navigation';

// ============================================
// 🚀 UNIFIED AUTH FLOW - Single source of truth for redirects
// Prevents race conditions by having ONE component handle all auth routing
// ============================================

export function AppInitializer({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isInitialized, setIsInitialized] = useState(false);
  const hasChecked = useRef(false);
  const lastPathname = useRef(pathname);
  const publicRoutes = ['/', '/pricing', '/about', '/terms', '/privacy', '/how-it-works', '/use-cases', '/book'];
  const isPublicRoute = publicRoutes.includes(pathname || '');
  const isAuthRoute = pathname?.startsWith('/auth');

  // Helper: Check cached onboarding status
  const getCachedOnboardingStatus = (): 'complete' | 'skipped' | null => {
    if (typeof window === 'undefined') return null;
    
    const lastCheck = sessionStorage.getItem('onboarding_last_check');
    const onboardingComplete = sessionStorage.getItem('onboarding_complete');
    const justSkipped = sessionStorage.getItem('onboarding_skipped');
    const skipTimestamp = sessionStorage.getItem('onboarding_skipped_timestamp');

    // Check if skipped recently (5 min)
    if (justSkipped === 'true' && skipTimestamp) {
      const timeSinceSkip = Date.now() - parseInt(skipTimestamp);
      if (timeSinceSkip < 5 * 60 * 1000) {
        return 'skipped';
      }
    }

    // Check cached complete status (1 min)
    if (lastCheck && onboardingComplete === 'true') {
      const timeSinceCheck = Date.now() - parseInt(lastCheck);
      if (timeSinceCheck < 60 * 1000) {
        return 'complete';
      }
    }

    return null;
  };

  // Helper: Fetch onboarding status from API
  const checkOnboardingStatus = async (): Promise<string | null> => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      const headers: Record<string, string> = {};
      const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
      if (idToken) {
        headers['Authorization'] = 'Bearer ' + idToken;
      }

      const response = await fetch(`${API_URL}/api/personalization/onboarding-status`, {
        credentials: 'include',
        headers,
        cache: 'no-store'
      });

      if (response.ok) {
        const { status } = await response.json();
        // Cache the result
        sessionStorage.setItem('onboarding_last_check', Date.now().toString());
        sessionStorage.setItem('onboarding_complete', (status === 'completed' || status === 'skipped').toString());
        return status;
      }
    } catch (error) {
      console.error('Failed to check onboarding:', error);
    }
    return null;
  };

  // Reset check when pathname changes to allow re-evaluation
  useEffect(() => {
    if (lastPathname.current !== pathname) {
      lastPathname.current = pathname;
      hasChecked.current = false;
      setIsInitialized(false);
    }
  }, [pathname]);

  useEffect(() => {
    const initializeApp = async () => {
      // Prevent multiple runs for same pathname
      if (hasChecked.current) return;
      hasChecked.current = true;

      // 🚀 FAST PATH: Public routes (not auth) - render immediately
      if (isPublicRoute) {
        setIsInitialized(true);
        return;
      }

      // Wait for auth to finish loading only on non-public routes
      if (authLoading) {
        hasChecked.current = false;
        return;
      }

      // 🚀 FAST PATH: Already on onboarding - render immediately
      if (pathname?.startsWith('/onboarding')) {
        sessionStorage.removeItem('intentional_onboarding');
        setIsInitialized(true);
        return;
      }

      // Auth routes need special handling
      if (isAuthRoute) {
        // If authenticated on sign-in/sign-up, redirect to proper destination
        if (isAuthenticated && user && (pathname === '/auth/sign-in' || pathname === '/auth/sign-up')) {
          const cachedStatus = getCachedOnboardingStatus();
          if (cachedStatus === 'complete' || cachedStatus === 'skipped') {
            router.replace('/chat');
            return;
          }
          
          const onboardingStatus = await checkOnboardingStatus();
          const destination = (onboardingStatus === 'completed' || onboardingStatus === 'skipped') ? '/chat' : '/onboarding';
          console.log(`🔄 AppInitializer: Redirecting ${pathname} → ${destination}`);
          router.replace(destination);
          return;
        }
        // Not authenticated on auth route - render the auth page
        setIsInitialized(true);
        return;
      }

      // Protected routes - need authentication
      if (!isAuthenticated || !user) {
        console.log(`🔄 AppInitializer: Not authenticated, redirecting to sign-in`);
        router.replace('/auth/sign-in');
        return;
      }

      // Authenticated on protected route - check onboarding
      const intentionalOnboarding = sessionStorage.getItem('intentional_onboarding');
      if (intentionalOnboarding === 'true') {
        sessionStorage.removeItem('intentional_onboarding');
        setIsInitialized(true);
        return;
      }

      // Fast path: check cache first
      const cachedStatus = getCachedOnboardingStatus();
      if (cachedStatus === 'complete' || cachedStatus === 'skipped') {
        setIsInitialized(true);
        return;
      }

      // Slow path: fetch from API
      const onboardingStatus = await checkOnboardingStatus();
      if (onboardingStatus !== 'completed' && onboardingStatus !== 'skipped') {
        console.log(`🔄 AppInitializer: Onboarding not complete, redirecting`);
        router.replace('/onboarding');
        return;
      }

      // All checks passed
      setIsInitialized(true);
    };

    initializeApp();
  }, [authLoading, pathname, router, isAuthenticated, user, isPublicRoute, isAuthRoute]);

  // Show loading while determining destination
  if (!isInitialized || (authLoading && !isPublicRoute)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
}
