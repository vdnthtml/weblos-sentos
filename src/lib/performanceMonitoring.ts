export interface PerformanceMetric {
  metric: string;
  value: number;
  unit: string;
  tags?: string[];
  context?: Record<string, any>;
}

export interface PerformanceMonitoringService {
  recordMetric(metric: PerformanceMetric): Promise<void>;
  startTimer(name: string): PerformanceTimer;
  recordPageLoad(pageName: string, loadTime: number): Promise<void>;
  recordApiCall(endpoint: string, method: string, duration: number, status: number): Promise<void>;
  recordUserInteraction(action: string, duration?: number): Promise<void>;
}

export class PerformanceTimer {
  private startTime: number;
  private name: string;
  private tags: string[];
  private context: Record<string, any>;

  constructor(name: string, tags: string[] = [], context: Record<string, any> = {}) {
    this.name = name;
    this.tags = tags;
    this.context = context;
    this.startTime = performance.now();
  }

  stop(): number {
    const duration = performance.now() - this.startTime;
    
    // Automatically record the metric
    performanceMonitor.recordMetric({
      metric: this.name,
      value: duration,
      unit: 'ms',
      tags: this.tags,
      context: this.context
    });

    return duration;
  }

  addTag(tag: string): void {
    this.tags.push(tag);
  }

  addContext(key: string, value: any): void {
    this.context[key] = value;
  }
}

class ProductionPerformanceMonitor implements PerformanceMonitoringService {
  private sessionId: string;
  private userId?: string;

  constructor() {
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.initializeWebVitals();
  }

  setUserId(userId: string): void {
    this.userId = userId;
  }

  async recordMetric(metric: PerformanceMetric): Promise<void> {
    try {
      const payload = {
        metric: metric.metric,
        value: metric.value,
        unit: metric.unit,
        tags: metric.tags || [],
        context: {
          ...metric.context,
          sessionId: this.sessionId,
          userId: this.userId,
          url: typeof window !== 'undefined' ? window.location.href : undefined,
          userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
        }
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/monitoring/performance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': this.sessionId,
          'Authorization': this.getAuthToken(),
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Performance metric recording failed: ${response.status}`);
      }

      // Log in development
      if (process.env.NODE_ENV === 'development') {
        console.log('Performance metric recorded:', payload);
      }
    } catch (error) {
      console.error('Failed to record performance metric:', error);
      
      // Store for retry
      this.storeMetricForRetry(metric);
    }
  }

  startTimer(name: string, tags: string[] = [], context: Record<string, any> = {}): PerformanceTimer {
    return new PerformanceTimer(name, tags, context);
  }

  async recordPageLoad(pageName: string, loadTime: number): Promise<void> {
    await this.recordMetric({
      metric: 'page_load_time',
      value: loadTime,
      unit: 'ms',
      tags: ['page-load', pageName],
      context: {
        pageName,
        navigationTiming: this.getNavigationTiming()
      }
    });
  }

  async recordApiCall(endpoint: string, method: string, duration: number, status: number): Promise<void> {
    await this.recordMetric({
      metric: 'api_call_duration',
      value: duration,
      unit: 'ms',
      tags: ['api-call', method.toLowerCase(), `status-${Math.floor(status / 100)}xx`],
      context: {
        endpoint,
        method,
        status,
        success: status >= 200 && status < 300
      }
    });
  }

  async recordUserInteraction(action: string, duration?: number): Promise<void> {
    const metric: PerformanceMetric = {
      metric: 'user_interaction',
      value: duration || 1,
      unit: duration ? 'ms' : 'count',
      tags: ['user-interaction', action],
      context: {
        action,
        timestamp: new Date().toISOString()
      }
    };

    await this.recordMetric(metric);
  }

  private getAuthToken(): string {
    // Get auth token from localStorage or cookies
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken') || '';
    }
    return '';
  }

  private getNavigationTiming(): Record<string, number> | undefined {
    if (typeof window !== 'undefined' && window.performance && window.performance.timing) {
      const timing = window.performance.timing;
      return {
        domContentLoaded: timing.domContentLoadedEventEnd - timing.navigationStart,
        loadComplete: timing.loadEventEnd - timing.navigationStart,
        domInteractive: timing.domInteractive - timing.navigationStart,
        firstPaint: timing.responseEnd - timing.navigationStart,
      };
    }
    return undefined;
  }

  private storeMetricForRetry(metric: PerformanceMetric): void {
    try {
      if (typeof window !== 'undefined') {
        const storedMetrics = JSON.parse(localStorage.getItem('pendingPerformanceMetrics') || '[]');
        storedMetrics.push({
          ...metric,
          timestamp: new Date().toISOString(),
          retryCount: 0
        });
        
        // Keep only last 20 metrics
        if (storedMetrics.length > 20) {
          storedMetrics.splice(0, storedMetrics.length - 20);
        }
        
        localStorage.setItem('pendingPerformanceMetrics', JSON.stringify(storedMetrics));
      }
    } catch (error) {
      console.error('Failed to store metric for retry:', error);
    }
  }

  private initializeWebVitals(): void {
    // Initialize Web Vitals monitoring if available
    if (typeof window !== 'undefined') {
      // Monitor Core Web Vitals
      this.observeWebVitals();
      
      // Monitor resource loading
      this.observeResourceTiming();
      
      // Monitor long tasks
      this.observeLongTasks();
    }
  }

  private observeWebVitals(): void {
    // Largest Contentful Paint (LCP)
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          
          this.recordMetric({
            metric: 'largest_contentful_paint',
            value: lastEntry.startTime,
            unit: 'ms',
            tags: ['web-vitals', 'lcp'],
            context: {
              element: (lastEntry as any).element?.tagName,
              url: (lastEntry as any).url
            }
          });
        });
        
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
      } catch (error) {
        console.warn('LCP observer not supported:', error);
      }

      // First Input Delay (FID)
      try {
        const fidObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            this.recordMetric({
              metric: 'first_input_delay',
              value: (entry as any).processingStart - entry.startTime,
              unit: 'ms',
              tags: ['web-vitals', 'fid'],
              context: {
                eventType: (entry as any).name
              }
            });
          });
        });
        
        fidObserver.observe({ entryTypes: ['first-input'] });
      } catch (error) {
        console.warn('FID observer not supported:', error);
      }

      // Cumulative Layout Shift (CLS)
      try {
        let clsValue = 0;
        const clsObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            if (!(entry as any).hadRecentInput) {
              clsValue += (entry as any).value;
            }
          });
          
          this.recordMetric({
            metric: 'cumulative_layout_shift',
            value: clsValue,
            unit: 'score',
            tags: ['web-vitals', 'cls']
          });
        });
        
        clsObserver.observe({ entryTypes: ['layout-shift'] });
      } catch (error) {
        console.warn('CLS observer not supported:', error);
      }
    }
  }

  private observeResourceTiming(): void {
    if ('PerformanceObserver' in window) {
      try {
        const resourceObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            const resource = entry as PerformanceResourceTiming;
            
            this.recordMetric({
              metric: 'resource_load_time',
              value: resource.responseEnd - resource.startTime,
              unit: 'ms',
              tags: ['resource-timing', this.getResourceType(resource.name)],
              context: {
                url: resource.name,
                size: resource.transferSize,
                cached: resource.transferSize === 0 && resource.decodedBodySize > 0
              }
            });
          });
        });
        
        resourceObserver.observe({ entryTypes: ['resource'] });
      } catch (error) {
        console.warn('Resource timing observer not supported:', error);
      }
    }
  }

  private observeLongTasks(): void {
    if ('PerformanceObserver' in window) {
      try {
        const longTaskObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          entries.forEach((entry) => {
            this.recordMetric({
              metric: 'long_task_duration',
              value: entry.duration,
              unit: 'ms',
              tags: ['long-task', 'performance-issue'],
              context: {
                startTime: entry.startTime,
                attribution: (entry as any).attribution
              }
            });
          });
        });
        
        longTaskObserver.observe({ entryTypes: ['longtask'] });
      } catch (error) {
        console.warn('Long task observer not supported:', error);
      }
    }
  }

  private getResourceType(url: string): string {
    if (url.includes('.js')) return 'javascript';
    if (url.includes('.css')) return 'stylesheet';
    if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/)) return 'image';
    if (url.match(/\.(mp4|webm|ogg)$/)) return 'video';
    if (url.includes('/api/')) return 'api';
    return 'other';
  }

  // Method to retry failed metrics
  async retryPendingMetrics(): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        const storedMetrics = JSON.parse(localStorage.getItem('pendingPerformanceMetrics') || '[]');
        const successfulRetries: number[] = [];

        for (let i = 0; i < storedMetrics.length; i++) {
          const metric = storedMetrics[i];
          if (metric.retryCount < 3) {
            try {
              await this.recordMetric(metric);
              successfulRetries.push(i);
            } catch (error) {
              metric.retryCount++;
              console.warn('Retry failed for performance metric:', error);
            }
          }
        }

        // Remove successfully retried metrics
        const remainingMetrics = storedMetrics.filter((_: any, index: number) => !successfulRetries.includes(index));
        localStorage.setItem('pendingPerformanceMetrics', JSON.stringify(remainingMetrics));
      }
    } catch (error) {
      console.error('Failed to retry pending metrics:', error);
    }
  }
}

// Development performance monitor (console only)
class DevelopmentPerformanceMonitor implements PerformanceMonitoringService {
  async recordMetric(metric: PerformanceMetric): Promise<void> {
    console.log('📊 Performance Metric:', {
      metric: metric.metric,
      value: `${metric.value}${metric.unit}`,
      tags: metric.tags,
      context: metric.context
    });
  }

  startTimer(name: string, tags: string[] = [], context: Record<string, any> = {}): PerformanceTimer {
    return new PerformanceTimer(name, tags, context);
  }

  async recordPageLoad(pageName: string, loadTime: number): Promise<void> {
    console.log(`📄 Page Load: ${pageName} - ${loadTime}ms`);
  }

  async recordApiCall(endpoint: string, method: string, duration: number, status: number): Promise<void> {
    console.log(`🌐 API Call: ${method} ${endpoint} - ${duration}ms (${status})`);
  }

  async recordUserInteraction(action: string, duration?: number): Promise<void> {
    console.log(`👆 User Interaction: ${action}${duration ? ` - ${duration}ms` : ''}`);
  }
}

// Create the appropriate monitor based on environment
const createPerformanceMonitor = (): PerformanceMonitoringService => {
  if (process.env.NODE_ENV === 'production') {
    return new ProductionPerformanceMonitor();
  }
  return new DevelopmentPerformanceMonitor();
};

// Singleton instance
export const performanceMonitor = createPerformanceMonitor();

// Utility functions for common performance monitoring scenarios
export const measurePageLoad = (pageName: string) => {
  if (typeof window !== 'undefined' && window.performance) {
    const loadTime = window.performance.timing.loadEventEnd - window.performance.timing.navigationStart;
    performanceMonitor.recordPageLoad(pageName, loadTime);
  }
};

export const measureApiCall = async <T>(
  endpoint: string,
  method: string,
  apiCall: () => Promise<T>
): Promise<T> => {
  const timer = performanceMonitor.startTimer('api_call');
  
  try {
    const result = await apiCall();
    const duration = timer.stop();
    
    await performanceMonitor.recordApiCall(endpoint, method, duration, 200);
    return result;
  } catch (error: any) {
    const duration = timer.stop();
    const status = error.status || 500;
    
    await performanceMonitor.recordApiCall(endpoint, method, duration, status);
    throw error;
  }
};

export const measureUserInteraction = (action: string, callback: () => void | Promise<void>) => {
  const timer = performanceMonitor.startTimer('user_interaction');
  
  const result = callback();
  
  if (result instanceof Promise) {
    return result.finally(() => {
      timer.stop();
    });
  } else {
    timer.stop();
    return result;
  }
};

// Hook for React components
export const usePerformanceMonitoring = () => {
  return {
    recordMetric: performanceMonitor.recordMetric.bind(performanceMonitor),
    startTimer: performanceMonitor.startTimer.bind(performanceMonitor),
    recordPageLoad: performanceMonitor.recordPageLoad.bind(performanceMonitor),
    recordApiCall: performanceMonitor.recordApiCall.bind(performanceMonitor),
    recordUserInteraction: performanceMonitor.recordUserInteraction.bind(performanceMonitor),
    measureApiCall,
    measureUserInteraction,
  };
};

// Initialize performance monitoring
export const initializePerformanceMonitoring = () => {
  if (typeof window !== 'undefined') {
    // Measure initial page load
    window.addEventListener('load', () => {
      measurePageLoad(window.location.pathname);
    });

    // Set up periodic retry of failed metrics
    setInterval(() => {
      if (performanceMonitor instanceof ProductionPerformanceMonitor) {
        performanceMonitor.retryPendingMetrics();
      }
    }, 60000); // Retry every minute
  }
};