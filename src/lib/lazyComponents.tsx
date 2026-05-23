
import { lazy, ComponentType, Suspense } from 'react';
import React from 'react';

// Optimized lazy loading utility with automatic suspense wrapper
export function createLazyComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>,
  fallback?: React.ComponentType
) {
  const LazyComponent = lazy(importFn);
  
  // Return simple lazy component - Suspense will be handled at usage site
  return LazyComponent;
}

// Loading fallback components
export const ComponentLoadingFallback = () => (
  <div className="flex items-center justify-center p-8">
    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
  </div>
);

export const VideoPlayerLoadingFallback = () => (
  <div className="w-full aspect-video bg-gray-900 flex items-center justify-center rounded-lg">
    <div className="text-center text-white">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
      <p>Loading video player...</p>
    </div>
  </div>
);



export const BedrockAnalysisPanelLoadingFallback = () => (
  <div className="h-full bg-white p-6">
    <div className="animate-pulse space-y-6">
      {/* AI Analysis Header */}
      <div className="border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-6 h-6 bg-purple-200 rounded"></div>
          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
        </div>
        <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
      
      {/* Metrics Section */}
      <div className="space-y-4">
        <div className="h-5 bg-gray-200 rounded w-1/4"></div>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-3 bg-gray-50 rounded-lg">
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Scenes Section */}
      <div className="space-y-4">
        <div className="h-5 bg-gray-200 rounded w-1/3"></div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4">
              <div className="h-5 bg-gray-200 rounded w-2/3 mb-3"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-4/5"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

// Optimized lazy loaded components with preloading hints
export const LazySimpleBedrockDisplay = lazy(() => 
  import('@/components/video/SimpleBedrockDisplay')
);

export const LazyBedrockAnalysisPanel = lazy(() => 
  import('@/components/video/BedrockAnalysisPanel').then(module => ({ default: module.MemoizedBedrockAnalysisPanel }))
);

export const LazySceneNavigator = lazy(() => 
  import('@/components/video/SceneNavigator').then(module => ({ default: module.SceneNavigator }))
);

export const LazyAnalyticalFlags = lazy(() => 
  import('@/components/video/AnalyticalFlags').then(module => ({ default: module.AnalyticalFlags }))
);

export const LazyRealTimeUpdater = lazy(() => 
  import('@/components/video/RealTimeUpdater').then(module => ({ default: module.RealTimeUpdater }))
);

export const LazyFileDropZone = lazy(() => 
  import('@/components/video/FileDropZone').then(module => ({ default: module.FileDropZone }))
);

// Dashboard components - these have default exports
export const LazyDashboard = lazy(() => import('@/app/dashboard/page'));

export const LazyVideoHistory = lazy(() => import('@/app/dashboard/history/page'));

export const LazySettings = lazy(() => import('@/app/dashboard/settings/page'));

// Preload critical components for better performance
export const preloadCriticalComponents = () => {
  // Preload components that are likely to be used immediately
  import('@/components/video/SimpleBedrockDisplay');
  import('@/components/video/FileDropZone');
};
