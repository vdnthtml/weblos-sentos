import { initializeErrorReporting, errorReporter } from './errorReporting';
import { initializePerformanceMonitoring, performanceMonitor } from './performanceMonitoring';
import { initializeUserAnalytics, userAnalytics } from './userAnalytics';

export interface MonitoringConfig {
  enableErrorTracking: boolean;
  enablePerformanceMonitoring: boolean;
  enableUserAnalytics: boolean;
  environment: 'development' | 'production';
  apiUrl?: string;
  userId?: string;
}

class MonitoringService {
  private config: MonitoringConfig;
  private initialized = false;

  constructor(config: MonitoringConfig) {
    this.config = config;
  }

  initialize(): void {
    if (this.initialized) {
      console.warn('Monitoring service already initialized');
      return;
    }

    console.log('🔧 Initializing monitoring services...', {
      errorTracking: this.config.enableErrorTracking,
      performance: this.config.enablePerformanceMonitoring,
      analytics: this.config.enableUserAnalytics,
      environment: this.config.environment,
    });

    try {
      // Initialize error reporting
      if (this.config.enableErrorTracking) {
        initializeErrorReporting();
        console.log('✅ Error tracking initialized');
      }

      // Initialize performance monitoring
      if (this.config.enablePerformanceMonitoring) {
        initializePerformanceMonitoring();
        console.log('✅ Performance monitoring initialized');
      }

      // Initialize user analytics
      if (this.config.enableUserAnalytics) {
        initializeUserAnalytics();
        console.log('✅ User analytics initialized');
      }

      // Set up global error handlers for unhandled errors
      this.setupGlobalErrorHandlers();

      // Set up performance observers
      this.setupPerformanceObservers();

      // Set up user session tracking
      this.setupSessionTracking();

      this.initialized = true;
      console.log('🚀 Monitoring services initialized successfully');

      // Report successful initialization
      if (this.config.enableUserAnalytics) {
        userAnalytics.track('monitoring_initialized', {
          services: {
            errorTracking: this.config.enableErrorTracking,
            performance: this.config.enablePerformanceMonitoring,
            analytics: this.config.enableUserAnalytics,
          },
          environment: this.config.environment,
        });
      }
    } catch (error) {
      console.error('❌ Failed to initialize monitoring services:', error);
      
      // Try to report the initialization error
      if (this.config.enableErrorTracking) {
        errorReporter.reportError({
          error: error instanceof Error ? error : new Error(String(error)),
          severity: 'critical',
          tags: ['monitoring-initialization'],
          context: {
            timestamp: new Date().toISOString(),
          },
        });
      }
    }
  }

  setUser(userId: string, userProperties?: Record<string, any>): void {
    if (!this.initialized) {
      console.warn('Monitoring service not initialized. Call initialize() first.');
      return;
    }

    try {
      // Set user for error reporting
      if (this.config.enableErrorTracking) {
        errorReporter.setUser({ id: userId, ...userProperties });
      }

      // Set user for performance monitoring
      if (this.config.enablePerformanceMonitoring && 'setUserId' in performanceMonitor) {
        (performanceMonitor as any).setUserId(userId);
      }

      // Identify user for analytics
      if (this.config.enableUserAnalytics) {
        userAnalytics.identify(userId, userProperties);
      }

      console.log('👤 User identified for monitoring:', userId);
    } catch (error) {
      console.error('Failed to set user for monitoring:', error);
    }
  }

  updateConfig(newConfig: Partial<MonitoringConfig>): void {
    this.config = { ...this.config, ...newConfig };
    
    if (this.initialized) {
      console.log('🔄 Monitoring configuration updated:', newConfig);
      
      // Re-initialize if needed
      if (newConfig.enableErrorTracking !== undefined ||
          newConfig.enablePerformanceMonitoring !== undefined ||
          newConfig.enableUserAnalytics !== undefined) {
        this.initialized = false;
        this.initialize();
      }
    }
  }

  getStatus(): { initialized: boolean; config: MonitoringConfig } {
    return {
      initialized: this.initialized,
      config: this.config,
    };
  }

  private setupGlobalErrorHandlers(): void {
    if (typeof window === 'undefined') return;

    // Enhanced global error handler
    window.addEventListener('error', (event) => {
      if (this.config.enableErrorTracking) {
        errorReporter.reportError({
          error: new Error(event.message),
          severity: 'high',
          tags: ['global-error', 'javascript'],
          context: {
            url: event.filename,
            line: event.lineno,
            column: event.colno,
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (this.config.enableUserAnalytics) {
        userAnalytics.track('javascript_error', {
          message: event.message,
          filename: event.filename,
          line: event.lineno,
          column: event.colno,
        });
      }
    });

    // Enhanced unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      const error = event.reason instanceof Error 
        ? event.reason 
        : new Error(String(event.reason));

      if (this.config.enableErrorTracking) {
        errorReporter.reportError({
          error,
          severity: 'high',
          tags: ['global-error', 'promise-rejection'],
          context: {
            timestamp: new Date().toISOString(),
          },
        });
      }

      if (this.config.enableUserAnalytics) {
        userAnalytics.track('promise_rejection', {
          reason: String(event.reason),
        });
      }
    });
  }

  private setupPerformanceObservers(): void {
    if (typeof window === 'undefined' || !this.config.enablePerformanceMonitoring) return;

    // Monitor navigation timing
    if (window.performance && window.performance.timing) {
      window.addEventListener('load', () => {
        const timing = window.performance.timing;
        const navigationStart = timing.navigationStart;

        const metrics = {
          domContentLoaded: timing.domContentLoadedEventEnd - navigationStart,
          loadComplete: timing.loadEventEnd - navigationStart,
          domInteractive: timing.domInteractive - navigationStart,
          firstPaint: timing.responseEnd - navigationStart,
        };

        Object.entries(metrics).forEach(([metric, value]) => {
          performanceMonitor.recordMetric({
            metric: `navigation_${metric}`,
            value,
            unit: 'ms',
            tags: ['navigation', 'page-load'],
          });
        });
      });
    }

    // Monitor resource loading performance
    if ('PerformanceObserver' in window) {
      try {
        const resourceObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            const resource = entry as PerformanceResourceTiming;
            
            // Only track significant resources
            if (resource.duration > 100) { // Only resources taking more than 100ms
              performanceMonitor.recordMetric({
                metric: 'slow_resource_load',
                value: resource.duration,
                unit: 'ms',
                tags: ['resource-performance', this.getResourceType(resource.name)],
                context: {
                  url: resource.name,
                  size: resource.transferSize,
                  cached: resource.transferSize === 0 && resource.decodedBodySize > 0,
                },
              });
            }
          });
        });

        resourceObserver.observe({ entryTypes: ['resource'] });
      } catch (error) {
        console.warn('Resource performance observer not supported:', error);
      }
    }
  }

  private setupSessionTracking(): void {
    if (typeof window === 'undefined' || !this.config.enableUserAnalytics) return;

    // Track session start
    userAnalytics.track('session_start', {
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      screenResolution: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });

    // Track page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        userAnalytics.track('page_hidden');
      } else {
        userAnalytics.track('page_visible');
      }
    });

    // Track session end on page unload
    window.addEventListener('beforeunload', () => {
      userAnalytics.track('session_end', {
        sessionDuration: Date.now() - performance.timing.navigationStart,
      });
    });
  }

  private getResourceType(url: string): string {
    if (url.includes('.js')) return 'javascript';
    if (url.includes('.css')) return 'stylesheet';
    if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/)) return 'image';
    if (url.match(/\.(mp4|webm|ogg)$/)) return 'video';
    if (url.includes('/api/')) return 'api';
    return 'other';
  }
}

// Default configuration
const defaultConfig: MonitoringConfig = {
  enableErrorTracking: true,
  enablePerformanceMonitoring: true,
  enableUserAnalytics: true,
  environment: process.env.NODE_ENV === 'production' ? 'production' : 'development',
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
};

// Singleton instance
export const monitoringService = new MonitoringService(defaultConfig);

// Convenience functions
export const initializeMonitoring = (config?: Partial<MonitoringConfig>) => {
  if (config) {
    monitoringService.updateConfig(config);
  }
  monitoringService.initialize();
};

export const setMonitoringUser = (userId: string, userProperties?: Record<string, any>) => {
  monitoringService.setUser(userId, userProperties);
};

export const getMonitoringStatus = () => {
  return monitoringService.getStatus();
};

// Export individual services for direct access
export { errorReporter, performanceMonitor, userAnalytics };
export * from './errorReporting';
export * from './performanceMonitoring';
export * from './userAnalytics';