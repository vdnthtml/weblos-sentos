/**
 * Bundle Optimization Utilities
 * Helps identify and remove unused code for better performance
 */

// Tree-shakeable utility exports
export const optimizedUtils = {
  // Only export what's actually used
  parseBedrockAnalysis: () => import('@/lib/bedrockMarkdownParser').then(m => m.parseBedrockAnalysis),
  isAnalysisError: () => import('@/lib/bedrockMarkdownParser').then(m => m.isAnalysisError),
  
  // Performance utilities
  memoize: () => import('@/lib/performanceOptimizations').then(m => m.memoize),
  debounce: () => import('@/lib/performanceOptimizations').then(m => m.debounce),
  throttle: () => import('@/lib/performanceOptimizations').then(m => m.throttle),
};

// Dynamic imports for code splitting
export const dynamicImports = {
  // Core components
  BedrockAnalysisPanel: () => import('@/components/video/BedrockAnalysisPanel'),
  EnhancedVideoPlayer: () => import('@/components/video/EnhancedVideoPlayer'),
  SceneNavigator: () => import('@/components/video/SceneNavigator'),
  AnalyticalFlags: () => import('@/components/video/AnalyticalFlags'),
  
  // Dashboard components
  Dashboard: () => import('@/app/dashboard/page'),
  VideoHistory: () => import('@/app/dashboard/history/page'),
  Settings: () => import('@/app/dashboard/settings/page'),
};

// Preload critical components for better UX
export const preloadStrategies = {
  // Preload on user interaction
  onUserInteraction: () => {
    const preloadComponents = [
      dynamicImports.BedrockAnalysisPanel,
      dynamicImports.EnhancedVideoPlayer,
    ];
    
    preloadComponents.forEach(importFn => {
      importFn().catch(err => console.warn('Preload failed:', err));
    });
  },
  
  // Preload on route change
  onRouteChange: (route: string) => {
    const routePreloads: Record<string, (() => Promise<any>)[]> = {
      '/analysis': [
        dynamicImports.BedrockAnalysisPanel,
        dynamicImports.EnhancedVideoPlayer,
        dynamicImports.SceneNavigator,
        dynamicImports.AnalyticalFlags,
      ],
      '/dashboard': [
        dynamicImports.Dashboard,
      ],
      '/dashboard/history': [
        dynamicImports.VideoHistory,
      ],
      '/dashboard/settings': [
        dynamicImports.Settings,
      ],
    };
    
    const preloads = routePreloads[route] || [];
    preloads.forEach(importFn => {
      importFn().catch(err => console.warn('Route preload failed:', err));
    });
  },
  
  // Preload on idle
  onIdle: () => {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => {
        // Preload non-critical components during idle time
        dynamicImports.Settings().catch(() => {});
        dynamicImports.VideoHistory().catch(() => {});
      });
    }
  },
};

// Bundle size monitoring
export const bundleMonitoring = {
  // Log component sizes in development
  logComponentSize: (componentName: string, startTime: number) => {
    if (process.env.NODE_ENV === 'development') {
      const loadTime = performance.now() - startTime;
      console.log(`Component ${componentName} loaded in ${loadTime.toFixed(2)}ms`);
    }
  },
  
  // Monitor bundle chunks
  monitorChunks: () => {
    if (process.env.NODE_ENV === 'development' && 'performance' in window) {
      const observer = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry) => {
          if (entry.name.includes('chunk')) {
            console.log(`Chunk loaded: ${entry.name} (${entry.duration.toFixed(2)}ms)`);
          }
        });
      });
      
      observer.observe({ entryTypes: ['navigation', 'resource'] });
    }
  },
};

// Unused code detection helpers
export const unusedCodeDetection = {
  // Mark functions as used (for tree-shaking analysis)
  markAsUsed: (functionName: string) => {
    if (process.env.NODE_ENV === 'development') {
      (window as any).__USED_FUNCTIONS__ = (window as any).__USED_FUNCTIONS__ || new Set();
      (window as any).__USED_FUNCTIONS__.add(functionName);
    }
  },
  
  // Get unused functions report
  getUnusedReport: () => {
    if (process.env.NODE_ENV === 'development') {
      const used = (window as any).__USED_FUNCTIONS__ || new Set();
      console.log('Used functions:', Array.from(used));
    }
  },
};