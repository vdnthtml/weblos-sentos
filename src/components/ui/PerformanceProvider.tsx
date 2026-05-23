'use client';

import React, { useEffect, ReactNode } from 'react';
import { performanceMonitor } from '@/lib/performance';
import { addResourceHints, monitorBundleSize, useCriticalRoutePreloading } from '@/lib/routeOptimization';

interface PerformanceProviderProps {
  children: ReactNode;
}

export function PerformanceProvider({ children }: PerformanceProviderProps) {
  // Use the hook to preload critical routes
  useCriticalRoutePreloading();

  useEffect(() => {
    // Initialize performance monitoring
    performanceMonitor.startTiming('app-initialization');

    // Add resource hints
    addResourceHints();

    // Monitor bundle sizes
    const bundleMonitorCleanup = monitorBundleSize();

    // Measure Web Vitals
    performanceMonitor.measureWebVitals().then((vitals) => {
      console.log('📊 Web Vitals:', vitals);
    });

    // Report performance after app is loaded
    const reportTimeout = setTimeout(() => {
      performanceMonitor.endTiming('app-initialization');
      
      if (process.env.NODE_ENV === 'development') {
        performanceMonitor.reportPerformance();
      }
    }, 2000);

    return () => {
      clearTimeout(reportTimeout);
      bundleMonitorCleanup?.();
      performanceMonitor.cleanup();
    };
  }, []);

  return <>{children}</>;
}