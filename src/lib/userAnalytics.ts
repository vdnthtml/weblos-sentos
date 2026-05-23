import * as ga from './googleAnalytics';

export interface AnalyticsEvent {
  event: string;
  properties?: Record<string, any>;
  userId?: string;
  timestamp?: string;
}

export interface UserAnalyticsService {
  track(event: string, properties?: Record<string, any>): Promise<void>;
  identify(userId: string, traits?: Record<string, any>): Promise<void>;
  page(pageName: string, properties?: Record<string, any>): Promise<void>;
  setUserProperties(properties: Record<string, any>): void;
  flush(): Promise<void>;
}

class ProductionUserAnalytics implements UserAnalyticsService {
  private userId?: string;
  private userProperties: Record<string, any> = {};
  private sessionId: string;
  private eventQueue: AnalyticsEvent[] = [];
  private isOnline: boolean = true;

  constructor() {
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.initializeNetworkMonitoring();
    this.initializeSessionTracking();
  }

  async track(event: string, properties: Record<string, any> = {}): Promise<void> {
    const analyticsEvent: AnalyticsEvent = {
      event,
      properties: {
        ...properties,
        ...this.userProperties,
        sessionId: this.sessionId,
        timestamp: new Date().toISOString(),
        url: typeof window !== 'undefined' ? window.location.href : undefined,
        referrer: typeof window !== 'undefined' ? document.referrer : undefined,
      },
      userId: this.userId,
      timestamp: new Date().toISOString(),
    };

    // Also send to Google Analytics for dual tracking
    ga.event(event, {
      event_category: properties.category || 'General',
      event_label: properties.label || event,
      ...properties,
    });

    if (this.isOnline) {
      try {
        await this.sendEvent(analyticsEvent);
      } catch (error) {
        console.error('Failed to send analytics event:', error);
        this.queueEvent(analyticsEvent);
      }
    } else {
      this.queueEvent(analyticsEvent);
    }
  }

  async identify(userId: string, traits: Record<string, any> = {}): Promise<void> {
    this.userId = userId;
    this.userProperties = { ...this.userProperties, ...traits };

    // Set user ID in Google Analytics for cross-session tracking
    ga.setUserId(userId);
    ga.setUserProperties(traits);

    await this.track('user_identified', {
      userId,
      traits,
      isNewSession: !localStorage.getItem('lastSessionId') || 
                    localStorage.getItem('lastSessionId') !== this.sessionId
    });

    // Store session info
    localStorage.setItem('lastSessionId', this.sessionId);
    localStorage.setItem('userId', userId);
  }

  async page(pageName: string, properties: Record<string, any> = {}): Promise<void> {
    // Track in Google Analytics
    if (typeof window !== 'undefined') {
      ga.pageview(window.location.pathname);
    }

    await this.track('page_view', {
      pageName,
      ...properties,
      path: typeof window !== 'undefined' ? window.location.pathname : undefined,
      search: typeof window !== 'undefined' ? window.location.search : undefined,
    });
  }

  setUserProperties(properties: Record<string, any>): void {
    this.userProperties = { ...this.userProperties, ...properties };
  }

  async flush(): Promise<void> {
    if (this.eventQueue.length > 0) {
      const eventsToSend = [...this.eventQueue];
      this.eventQueue = [];

      try {
        await this.sendBatchEvents(eventsToSend);
      } catch (error) {
        console.error('Failed to flush analytics events:', error);
        // Re-queue failed events
        this.eventQueue.unshift(...eventsToSend);
      }
    }
  }

  private async sendEvent(event: AnalyticsEvent): Promise<void> {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/monitoring/analytics`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Session-ID': this.sessionId,
        'Authorization': this.getAuthToken(),
      },
      body: JSON.stringify(event),
    });

    if (!response.ok) {
      throw new Error(`Analytics event failed: ${response.status}`);
    }
  }

  private async sendBatchEvents(events: AnalyticsEvent[]): Promise<void> {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/monitoring/analytics/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Session-ID': this.sessionId,
        'Authorization': this.getAuthToken(),
      },
      body: JSON.stringify({ events }),
    });

    if (!response.ok) {
      throw new Error(`Batch analytics failed: ${response.status}`);
    }
  }

  private queueEvent(event: AnalyticsEvent): void {
    this.eventQueue.push(event);
    
    // Limit queue size
    if (this.eventQueue.length > 100) {
      this.eventQueue.shift();
    }

    // Store in localStorage for persistence
    try {
      localStorage.setItem('analyticsQueue', JSON.stringify(this.eventQueue));
    } catch (error) {
      console.error('Failed to store analytics queue:', error);
    }
  }

  private getAuthToken(): string {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken') || '';
    }
    return '';
  }

  private initializeNetworkMonitoring(): void {
    if (typeof window !== 'undefined') {
      this.isOnline = navigator.onLine;
      
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.flush(); // Send queued events when back online
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
      });
    }
  }

  private initializeSessionTracking(): void {
    if (typeof window !== 'undefined') {
      // Load queued events from localStorage
      try {
        const storedQueue = localStorage.getItem('analyticsQueue');
        if (storedQueue) {
          this.eventQueue = JSON.parse(storedQueue);
        }
      } catch (error) {
        console.error('Failed to load analytics queue:', error);
      }

      // Load user ID if available
      const storedUserId = localStorage.getItem('userId');
      if (storedUserId) {
        this.userId = storedUserId;
      }

      // Flush events periodically
      setInterval(() => {
        this.flush();
      }, 30000); // Every 30 seconds

      // Flush events before page unload
      window.addEventListener('beforeunload', () => {
        // Use sendBeacon for reliable delivery
        if (this.eventQueue.length > 0 && navigator.sendBeacon) {
          const data = JSON.stringify({ events: this.eventQueue });
          navigator.sendBeacon(
            `${process.env.NEXT_PUBLIC_API_URL}/api/monitoring/analytics/batch`,
            data
          );
        }
      });
    }
  }
}

// Development analytics (console only)
class DevelopmentUserAnalytics implements UserAnalyticsService {
  private userId?: string;
  private userProperties: Record<string, any> = {};

  async track(event: string, properties: Record<string, any> = {}): Promise<void> {
    console.log('📈 Analytics Event:', {
      event,
      properties: { ...properties, ...this.userProperties },
      userId: this.userId,
      timestamp: new Date().toISOString(),
    });
  }

  async identify(userId: string, traits: Record<string, any> = {}): Promise<void> {
    this.userId = userId;
    this.userProperties = { ...this.userProperties, ...traits };
    console.log('👤 User Identified:', { userId, traits });
  }

  async page(pageName: string, properties: Record<string, any> = {}): Promise<void> {
    console.log('📄 Page View:', { pageName, properties });
  }

  setUserProperties(properties: Record<string, any>): void {
    this.userProperties = { ...this.userProperties, ...properties };
    console.log('🏷️ User Properties Updated:', properties);
  }

  async flush(): Promise<void> {
    console.log('🚀 Analytics Flush (Development - No-op)');
  }
}

// Create the appropriate analytics service
const createUserAnalytics = (): UserAnalyticsService => {
  if (process.env.NODE_ENV === 'production') {
    return new ProductionUserAnalytics();
  }
  return new DevelopmentUserAnalytics();
};

// Singleton instance
export const userAnalytics = createUserAnalytics();

// Predefined event tracking functions
export const trackVideoUpload = (videoId: string, fileSize: number, duration: number) => {
  // Also track in Google Analytics
  ga.trackVideoUpload(videoId, { fileSize, duration });
  
  return userAnalytics.track('video_upload_started', {
    videoId,
    fileSize,
    duration,
    category: 'video',
  });
};

export const trackVideoAnalysisComplete = (videoId: string, processingTime: number, sceneCount: number) => {
  // Also track in Google Analytics
  ga.trackVideoAnalysisComplete(videoId, processingTime);
  
  return userAnalytics.track('video_analysis_complete', {
    videoId,
    processingTime,
    sceneCount,
    category: 'analysis',
  });
};

export const trackUserLogin = (method: string, isNewUser: boolean) => {
  // Also track in Google Analytics
  ga.trackUserLogin(method as 'email' | 'google', isNewUser);
  
  return userAnalytics.track('user_login', {
    method,
    isNewUser,
    category: 'auth',
  });
};

export const trackFeatureUsage = (feature: string, action: string, value?: number) => {
  return userAnalytics.track('feature_usage', {
    feature,
    action,
    value,
    category: 'engagement',
  });
};

export const trackError = (errorType: string, errorMessage: string, severity: string) => {
  return userAnalytics.track('error_occurred', {
    errorType,
    errorMessage,
    severity,
    category: 'error',
  });
};

export const trackConversionFunnel = (step: string, funnelName: string, value?: number) => {
  return userAnalytics.track('funnel_step', {
    step,
    funnelName,
    value,
    category: 'conversion',
  });
};

// React hook for analytics
export const useUserAnalytics = () => {
  return {
    track: userAnalytics.track.bind(userAnalytics),
    identify: userAnalytics.identify.bind(userAnalytics),
    page: userAnalytics.page.bind(userAnalytics),
    setUserProperties: userAnalytics.setUserProperties.bind(userAnalytics),
    trackVideoUpload,
    trackVideoAnalysisComplete,
    trackUserLogin,
    trackFeatureUsage,
    trackError,
    trackConversionFunnel,
  };
};

// Initialize analytics
export const initializeUserAnalytics = () => {
  if (typeof window !== 'undefined') {
    // Track initial page view
    userAnalytics.page(window.location.pathname);

    // Track page navigation in SPA
    let currentPath = window.location.pathname;
    const observer = new MutationObserver(() => {
      if (window.location.pathname !== currentPath) {
        currentPath = window.location.pathname;
        userAnalytics.page(currentPath);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    // Track user engagement
    let isActive = true;
    let lastActivity = Date.now();

    const trackActivity = () => {
      if (!isActive) {
        isActive = true;
        userAnalytics.track('user_became_active');
      }
      lastActivity = Date.now();
    };

    const checkInactivity = () => {
      if (Date.now() - lastActivity > 300000 && isActive) { // 5 minutes
        isActive = false;
        userAnalytics.track('user_became_inactive');
      }
    };

    // Track user activity
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'].forEach(event => {
      document.addEventListener(event, trackActivity, { passive: true });
    });

    // Check for inactivity every minute
    setInterval(checkInactivity, 60000);
  }
};