'use client';

import { useEffect, useState } from 'react';
import { CheckCircle, Loader2, Play } from 'lucide-react';

export interface UploadSuccessLoadingStateProps {
  videoId: string;
  videoTitle?: string;
  onStartWatching?: () => void;
}

export function UploadSuccessLoadingState({
  videoId,
  videoTitle,
  onStartWatching
}: UploadSuccessLoadingStateProps) {
  const [showSuccess, setShowSuccess] = useState(true);

  useEffect(() => {
    // Show success message for 2 seconds, then transition to analysis loading
    const timer = setTimeout(() => {
      setShowSuccess(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (showSuccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white rounded-lg border border-gray-200">
        {/* Success Icon */}
        <div className="mb-6">
          <div className="relative">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <div className="absolute inset-0 w-16 h-16 bg-green-100 rounded-full animate-ping opacity-20" />
          </div>
        </div>

        {/* Success Message */}
        <h2 className="text-xl font-semibold text-gray-900 mb-2 text-center">
          Upload Successful!
        </h2>

        <p className="text-gray-600 text-center mb-6 max-w-md">
          {videoTitle ? `"${videoTitle}"` : 'Your video'} has been uploaded successfully. 
          Starting AI analysis now...
        </p>

        {/* Video Info */}
        <div className="bg-gray-50 rounded-lg p-4 w-full max-w-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">Video ID</p>
              <p className="text-xs text-gray-500 font-mono">{videoId}</p>
            </div>
            {onStartWatching && (
              <button
                onClick={onStartWatching}
                className="flex items-center space-x-2 px-3 py-2 bg-brand-500 text-white text-sm rounded-lg hover:bg-brand-600 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Watch</span>
              </button>
            )}
          </div>
        </div>

        {/* Loading indicator */}
        <div className="mt-6 flex items-center space-x-2 text-sm text-gray-500">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Preparing analysis...</span>
        </div>
      </div>
    );
  }

  // After success message, show the main analysis loading state
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white rounded-lg border border-gray-200">
      {/* Analysis Starting */}
      <div className="mb-6">
        <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
      </div>

      <h2 className="text-xl font-semibold text-gray-900 mb-2 text-center">
        Starting AI Analysis
      </h2>

      <p className="text-gray-600 text-center mb-6 max-w-md">
        Your video is now being processed by our AI. You can watch your video on the left 
        while the analysis is being generated.
      </p>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md text-center">
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Status</p>
          <p className="text-sm font-medium text-gray-900">Initializing</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Est. Time</p>
          <p className="text-sm font-medium text-gray-900">2-3 minutes</p>
        </div>
      </div>

      <div className="mt-6 text-xs text-gray-400 text-center">
        Video ID: {videoId}
      </div>
    </div>
  );
}