import { ErrorInfo } from 'react';

export interface ErrorReport {
  error: Error;
  errorInfo?: ErrorInfo;
  context?: {
    userId?: string;
    url?: string;
    userAgent?: string;
    timestamp: string;
    sessionId?: string;
    buildVersion?: string;
    apiEndpoint?: string;
    httpMethod?: string;
    statusCode?: number;
    line?: number;
    column?: number;
  };
  severity: 'low' | 'medium' | 'high' | 'critical';
  tags?: string[];
}

export interface ErrorReportingService {
  reportError(report: ErrorReport): Promise<void>;
  reportMessage(message: string, level: 'info' | 'warning' | 'error'): Promise<void>;
  setUser(user: { id: string; email?: string }): void;
  setContext(context: Record<string, any>): void;
}

class ConsoleErrorReporter implements ErrorReportingService {
  private user: { id: string; email?: string } | null = null;
  private context: Record<string, any> = {};

  async reportError(report: ErrorReport): Promise<void> {
    const logData = {
      message: report.error.message,
      stack: report.error.stack,
      componentStack: report.errorInfo?.componentStack,
      context: {
        ...report.context,
        user: this.user,
        customContext: this.context,
      },
      severity: report.severity,
      tags: report.tags,
    };

    console.group(`🚨 Error Report [${report.severity.toUpperCase()}]`);
    console.error('Error:', report.error);
    console.log('Context:', logData.context);
    if (report.errorInfo?.componentStack) {
      console.log('Component Stack:', report.errorInfo.componentStack);
    }
    if (report.tags?.length) {
      console.log('Tags:', report.tags);
    }
    console.groupEnd();
  }

  async reportMessage(message: string, level: 'info' | 'warning' | 'error'): Promise<void> {
    const logData = {
      message,
      level,
      timestamp: new Date().toISOString(),
      context: {
        user: this.user,
        customContext: this.context,
        url: typeof window !== 'undefined' ? window.location.href : undefined,
      },
    };

    switch (level) {
      case 'error':
        console.error('📝 Error Message:', logData);
        break;
      case 'warning':
        console.warn('⚠️ Warning Message:', logData);
        break;
      case 'info':
        console.info('ℹ️ Info Message:', logData);
        break;
    }
  }

  setUser(user: { id: string; email?: string }): void {
    this.user = user;
  }

  setContext(context: Record<string, any>): void {
    this.context = { ...this.context, ...context };
  }
}

// Production error reporter with backend integration
class ProductionErrorReporter implements ErrorReportingService {
  private user: { id: string; email?: string } | null = null;
  private context: Record<string, any> = {};
  private sessionId: string;

  constructor() {
    // Generate session ID for tracking user sessions
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async reportError(report: ErrorReport): Promise<void> {
    try {
      const payload = {
        error: {
          message: report.error.message,
          stack: report.error.stack,
          name: report.error.name,
        },
        errorInfo: report.errorInfo ? {
          componentStack: report.errorInfo.componentStack,
        } : undefined,
        context: {
          ...report.context,
          user: this.user,
          customContext: this.context,
          sessionId: this.sessionId,
          buildVersion: process.env.NEXT_PUBLIC_BUILD_VERSION,
        },
        severity: report.severity,
        tags: report.tags,
      };

      // Send to our monitoring API
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/monitoring/errors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': this.sessionId,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Error reporting failed: ${response.status}`);
      }

      const result = await response.json();
      
      // Also log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Error reported to service:', { ...payload, errorId: result.errorId });
      }
    } catch (error) {
      // Fallback to console if reporting fails
      console.error('Failed to report error to service:', error);
      console.error('Original error:', report.error);
      
      // Store in localStorage for retry later
      this.storeErrorForRetry(report);
    }
  }

  async reportMessage(message: string, level: 'info' | 'warning' | 'error'): Promise<void> {
    try {
      const payload = {
        message,
        level,
        timestamp: new Date().toISOString(),
        context: {
          user: this.user,
          customContext: this.context,
          sessionId: this.sessionId,
          url: typeof window !== 'undefined' ? window.location.href : undefined,
        },
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/monitoring/logs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-ID': this.sessionId,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Log reporting failed: ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to report message to service:', error);
    }
  }

  private storeErrorForRetry(report: ErrorReport): void {
    try {
      if (typeof window !== 'undefined') {
        const storedErrors = JSON.parse(localStorage.getItem('pendingErrorReports') || '[]');
        storedErrors.push({
          ...report,
          timestamp: new Date().toISOString(),
          retryCount: 0
        });
        
        // Keep only last 10 errors to avoid storage bloat
        if (storedErrors.length > 10) {
          storedErrors.splice(0, storedErrors.length - 10);
        }
        
        localStorage.setItem('pendingErrorReports', JSON.stringify(storedErrors));
      }
    } catch (error) {
      console.error('Failed to store error for retry:', error);
    }
  }

  // Method to retry failed error reports
  async retryPendingErrors(): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        const storedErrors = JSON.parse(localStorage.getItem('pendingErrorReports') || '[]');
        const successfulRetries: number[] = [];

        for (let i = 0; i < storedErrors.length; i++) {
          const errorReport = storedErrors[i];
          if (errorReport.retryCount < 3) {
            try {
              await this.reportError(errorReport);
              successfulRetries.push(i);
            } catch (error) {
              errorReport.retryCount++;
              console.warn('Retry failed for error report:', error);
            }
          }
        }

        // Remove successfully retried errors
        const remainingErrors = storedErrors.filter((_: any, index: number) => !successfulRetries.includes(index));
        localStorage.setItem('pendingErrorReports', JSON.stringify(remainingErrors));
      }
    } catch (error) {
      console.error('Failed to retry pending errors:', error);
    }
  }

  setUser(user: { id: string; email?: string }): void {
    this.user = user;
  }

  setContext(context: Record<string, any>): void {
    this.context = { ...this.context, ...context };
  }
}

// Create the appropriate reporter based on environment
const createErrorReporter = (): ErrorReportingService => {
  if (process.env.NODE_ENV === 'production') {
    return new ProductionErrorReporter();
  }
  return new ConsoleErrorReporter();
};

// Singleton instance
export const errorReporter = createErrorReporter();

// Utility functions for common error reporting scenarios
export const reportError = (
  error: Error,
  context?: Partial<ErrorReport['context']>,
  severity: ErrorReport['severity'] = 'medium',
  tags?: string[]
) => {
  const report: ErrorReport = {
    error,
    context: {
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      timestamp: new Date().toISOString(),
      buildVersion: process.env.NEXT_PUBLIC_BUILD_VERSION,
      ...context,
    },
    severity,
    tags,
  };

  return errorReporter.reportError(report);
};

export const reportComponentError = (
  error: Error,
  errorInfo: ErrorInfo,
  componentName?: string,
  severity: ErrorReport['severity'] = 'high'
) => {
  const report: ErrorReport = {
    error,
    errorInfo,
    context: {
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      timestamp: new Date().toISOString(),
      buildVersion: process.env.NEXT_PUBLIC_BUILD_VERSION,
    },
    severity,
    tags: componentName ? ['component-error', componentName] : ['component-error'],
  };

  return errorReporter.reportError(report);
};

export const reportApiError = (
  error: Error,
  endpoint: string,
  method: string,
  statusCode?: number
) => {
  const report: ErrorReport = {
    error,
    context: {
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
      timestamp: new Date().toISOString(),
      buildVersion: process.env.NEXT_PUBLIC_BUILD_VERSION,
      apiEndpoint: endpoint,
      httpMethod: method,
      statusCode,
    },
    severity: statusCode && statusCode >= 500 ? 'high' : 'medium',
    tags: ['api-error', method.toLowerCase()],
  };

  return errorReporter.reportError(report);
};

export const reportUserAction = (
  action: string,
  success: boolean,
  details?: Record<string, any>
) => {
  const level = success ? 'info' : 'warning';
  const message = `User action: ${action} - ${success ? 'Success' : 'Failed'}`;
  
  errorReporter.setContext({
    action,
    success,
    details,
  });

  return errorReporter.reportMessage(message, level);
};

// Initialize error reporting with global error handlers
export const initializeErrorReporting = () => {
  // Global unhandled error handler
  if (typeof window !== 'undefined') {
    window.addEventListener('error', (event) => {
      reportError(
        new Error(event.message),
        {
          url: event.filename,
          line: event.lineno,
          column: event.colno,
        },
        'high',
        ['unhandled-error']
      );
    });

    // Global unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (event) => {
      const error = event.reason instanceof Error 
        ? event.reason 
        : new Error(String(event.reason));
      
      reportError(
        error,
        undefined,
        'high',
        ['unhandled-promise-rejection']
      );
    });
  }
};

// Hook for React components to easily report errors
export const useErrorReporting = () => {
  return {
    reportError,
    reportComponentError,
    reportApiError,
    reportUserAction,
    setUser: errorReporter.setUser.bind(errorReporter),
    setContext: errorReporter.setContext.bind(errorReporter),
  };
};