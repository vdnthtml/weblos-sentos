import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import React from 'react';

// Route preloading utility
export function useRoutePreloading() {
  const router = useRouter();

  const preloadRoute = (href: string) => {
    if (typeof window !== 'undefined') {
      router.prefetch(href);
    }
  };

  const preloadRoutes = (hrefs: string[]) => {
    hrefs.forEach(preloadRoute);
  };

  return { preloadRoute, preloadRoutes };
}

// Critical routes that should be preloaded
export const CRITICAL_ROUTES = [
  '/dashboard',
  '/dashboard/history',
  '/dashboard/settings',
];

// Hook to preload critical routes on app initialization
export function useCriticalRoutePreloading() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      CRITICAL_ROUTES.forEach(route => {
        router.prefetch(route);
      });
    }
  }, [router]);
}

// Hook to preload routes on hover
export function useHoverPreload() {
  const { preloadRoute } = useRoutePreloading();

  const handleMouseEnter = (href: string) => {
    preloadRoute(href);
  };

  return { handleMouseEnter };
}

// Component wrapper for hover preloading
export function withHoverPreload<P extends { href?: string }>(
  Component: React.ComponentType<P>
) {
  return function HoverPreloadComponent(props: P) {
    const { handleMouseEnter } = useHoverPreload();

    const enhancedProps = {
      ...props,
      onMouseEnter: props.href ? () => handleMouseEnter(props.href!) : undefined,
    };

    return <Component {...enhancedProps} />;
  };
}

// Resource hints for performance
export function addResourceHints() {
  if (typeof document === 'undefined') return;

  // DNS prefetch for external domains
  const externalDomains = [
    'fonts.googleapis.com',
    'fonts.gstatic.com',
  ];

  externalDomains.forEach(domain => {
    const link = document.createElement('link');
    link.rel = 'dns-prefetch';
    link.href = `//${domain}`;
    document.head.appendChild(link);
  });

  // Preconnect to API
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (apiUrl) {
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = apiUrl;
    document.head.appendChild(link);
  }
}

// Bundle size monitoring
export function monitorBundleSize() {
  if (typeof window === 'undefined') return;

  // Monitor resource loading
  const observer = new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType === 'resource') {
        const resource = entry as PerformanceResourceTiming;
        
        // Log large JavaScript bundles
        if (resource.name.includes('.js') && resource.transferSize > 100000) {
          console.warn(`Large JS bundle detected: ${resource.name}`, {
            size: `${(resource.transferSize / 1024).toFixed(2)}KB`,
            loadTime: `${resource.duration.toFixed(2)}ms`
          });
        }
      }
    }
  });

  try {
    observer.observe({ entryTypes: ['resource'] });
  } catch (e) {
    console.warn('Resource timing not supported');
  }

  return () => observer.disconnect();
}

// Lazy loading utility for non-critical resources
export function lazyLoadResource(src: string, type: 'script' | 'style'): Promise<void> {
  return new Promise((resolve, reject) => {
    const element = type === 'script' 
      ? document.createElement('script')
      : document.createElement('link');

    element.onload = () => resolve();
    element.onerror = reject;

    if (type === 'script') {
      (element as HTMLScriptElement).src = src;
      (element as HTMLScriptElement).async = true;
    } else {
      (element as HTMLLinkElement).rel = 'stylesheet';
      (element as HTMLLinkElement).href = src;
    }

    document.head.appendChild(element);
  });
}

// Service Worker registration for caching
export function registerServiceWorker() {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('SW registered: ', registration);
    } catch (registrationError) {
      console.log('SW registration failed: ', registrationError);
    }
  });
}