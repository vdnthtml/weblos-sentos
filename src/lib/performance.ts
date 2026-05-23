// Performance monitoring utilities
import React from 'react';

export interface PerformanceMetrics {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: Map<string, PerformanceMetrics> = new Map();
  private observers: PerformanceObserver[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      this.initializeObservers();
    }
  }

  private initializeObservers() {
    // Observe navigation timing
    if ('PerformanceObserver' in window) {
      const navObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            this.recordMetric('page-load', {
              name: 'page-load',
              startTime: navEntry.startTime,
              endTime: navEntry.loadEventEnd,
              duration: navEntry.loadEventEnd - navEntry.startTime,
              metadata: {
                domContentLoaded: navEntry.domContentLoadedEventEnd - navEntry.startTime,
                firstPaint: navEntry.responseStart - navEntry.startTime,
                type: navEntry.type
              }
            });
          }
        }
      });

      try {
        navObserver.observe({ entryTypes: ['navigation'] });
        this.observers.push(navObserver);
      } catch (e) {
        console.warn('Navigation timing observer not supported');
      }

      // Observe resource timing
      const resourceObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'resource') {
            const resourceEntry = entry as PerformanceResourceTiming;
            // Only track significant resources
            if (resourceEntry.transferSize > 10000) { // > 10KB
              this.recordMetric(`resource-${entry.name}`, {
                name: `resource-${entry.name}`,
                startTime: resourceEntry.startTime,
                endTime: resourceEntry.responseEnd,
                duration: resourceEntry.responseEnd - resourceEntry.startTime,
                metadata: {
                  size: resourceEntry.transferSize,
                  type: resourceEntry.initiatorType
                }
              });
            }
          }
        }
      });

      try {
        resourceObserver.observe({ entryTypes: ['resource'] });
        this.observers.push(resourceObserver);
      } catch (e) {
        console.warn('Resource timing observer not supported');
      }
    }
  }

  startTiming(name: string, metadata?: Record<string, any>): void {
    const startTime = performance.now();
    this.metrics.set(name, {
      name,
      startTime,
      metadata
    });
  }

  endTiming(name: string): PerformanceMetrics | null {
    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`No timing started for: ${name}`);
      return null;
    }

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    const completedMetric: PerformanceMetrics = {
      ...metric,
      endTime,
      duration
    };

    this.metrics.set(name, completedMetric);
    return completedMetric;
  }

  recordMetric(name: string, metric: PerformanceMetrics): void {
    this.metrics.set(name, metric);
  }

  getMetric(name: string): PerformanceMetrics | undefined {
    return this.metrics.get(name);
  }

  getAllMetrics(): PerformanceMetrics[] {
    return Array.from(this.metrics.values());
  }

  getMetricsByType(type: string): PerformanceMetrics[] {
    return this.getAllMetrics().filter(metric => 
      metric.name.startsWith(type)
    );
  }

  clearMetrics(): void {
    this.metrics.clear();
  }

  // Web Vitals measurement
  measureWebVitals(): Promise<{
    fcp?: number;
    lcp?: number;
    fid?: number;
    cls?: number;
  }> {
    return new Promise((resolve) => {
      const vitals: any = {};

      // First Contentful Paint
      if ('PerformanceObserver' in window) {
        const fcpObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              vitals.fcp = entry.startTime;
            }
          }
        });

        try {
          fcpObserver.observe({ entryTypes: ['paint'] });
        } catch (e) {
          console.warn('Paint timing not supported');
        }

        // Largest Contentful Paint
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          vitals.lcp = lastEntry.startTime;
        });

        try {
          lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {
          console.warn('LCP timing not supported');
        }

        // Cumulative Layout Shift
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          }
          vitals.cls = clsValue;
        });

        try {
          clsObserver.observe({ entryTypes: ['layout-shift'] });
        } catch (e) {
          console.warn('Layout shift timing not supported');
        }

        // Return vitals after a delay to collect data
        setTimeout(() => {
          resolve(vitals);
        }, 3000);
      } else {
        resolve(vitals);
      }
    });
  }

  // Memory usage (if available)
  getMemoryUsage(): any {
    if ('memory' in performance) {
      return {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
      };
    }
    return null;
  }

  // Report performance data
  reportPerformance(): void {
    const metrics = this.getAllMetrics();
    const memory = this.getMemoryUsage();
    
    console.group('🚀 Performance Report');
    console.table(metrics.map(m => ({
      name: m.name,
      duration: m.duration ? `${m.duration.toFixed(2)}ms` : 'N/A',
      metadata: JSON.stringify(m.metadata || {})
    })));
    
    if (memory) {
      console.log('💾 Memory Usage:', {
        used: `${(memory.usedJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
        total: `${(memory.totalJSHeapSize / 1024 / 1024).toFixed(2)}MB`,
        limit: `${(memory.jsHeapSizeLimit / 1024 / 1024).toFixed(2)}MB`
      });
    }
    console.groupEnd();
  }

  cleanup(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers = [];
    this.clearMetrics();
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor();

// React hook for performance monitoring
export function usePerformanceMonitor() {
  const startTiming = (name: string, metadata?: Record<string, any>) => {
    performanceMonitor.startTiming(name, metadata);
  };

  const endTiming = (name: string) => {
    return performanceMonitor.endTiming(name);
  };

  const getMetrics = () => {
    return performanceMonitor.getAllMetrics();
  };

  const reportPerformance = () => {
    performanceMonitor.reportPerformance();
  };

  return {
    startTiming,
    endTiming,
    getMetrics,
    reportPerformance
  };
}

// Performance timing decorator for functions
export function withPerformanceTiming<T extends (...args: any[]) => any>(
  fn: T,
  name: string
): T {
  return ((...args: any[]) => {
    performanceMonitor.startTiming(name);
    const result = fn(...args);
    
    if (result instanceof Promise) {
      return result.finally(() => {
        performanceMonitor.endTiming(name);
      });
    } else {
      performanceMonitor.endTiming(name);
      return result;
    }
  }) as T;
}

// Component performance wrapper
export function withPerformanceMonitoring<P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) {
  return function PerformanceMonitoredComponent(props: P) {
    React.useEffect(() => {
      performanceMonitor.startTiming(`component-${componentName}-mount`);
      return () => {
        performanceMonitor.endTiming(`component-${componentName}-mount`);
      };
    }, []);

    return React.createElement(Component, props);
  };
}