'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Sidebar, TopBar } from '@/components/layout';

// ============================================
// 🚀 SIMPLIFIED: Auth routing is handled by AppInitializer
// This component only handles layout switching
// ============================================

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const hasLoggedRef = useRef(false);

  // Public routes and routes with their own layout
  const publicRoutes = ['/', '/auth', '/auth/sign-in', '/auth/sign-up', '/auth/callback', '/pricing', '/terms', '/privacy', '/how-it-works', '/use-cases', '/book'];
  const customLayoutRoutes = ['/upload', '/dashboard', '/dashboard/history', '/dashboard/settings', '/analysis', '/chat', '/monitoring', '/test-logs', '/onboarding', '/projects', '/demo'];
  const isPublicRoute = publicRoutes.includes(pathname) || pathname.startsWith('/auth/');
  const hasCustomLayout = customLayoutRoutes.some(route => pathname === route || pathname.startsWith(route));

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('accessToken');
      const authCookie = document.cookie.includes('auth_token=');
      setIsAuthenticated(!!(token || authCookie));
      setIsLoading(false);
    };

    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  // Don't show loading - AppInitializer already handles this
  // Just render children immediately for pages with custom layouts
  if (isPublicRoute || hasCustomLayout) {
    return <>{children}</>;
  }

  // Brief check for auth state
  if (isLoading) {
    return <>{children}</>;
  }

  // Not authenticated - let AppInitializer handle redirect
  if (!isAuthenticated) {
    return <>{children}</>;
  }

  // Authenticated on protected route without custom layout - show full layout
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar />
        <main id="main-content" className="flex-1 overflow-y-auto" role="main">
          {children}
        </main>
      </div>
    </div>
  );
}


