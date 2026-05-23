'use client';

import { useEffect, useState } from 'react';
import { useVideoStore } from '@/stores';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

export function ProcessingIndicator() {
  const [mounted, setMounted] = useState(false);
  const videos = useVideoStore((state) => state.videos);
  const processingVideo = videos.find((v) => v.status === 'analyzing');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !processingVideo) return null;

  return (
    <div className="fixed bottom-6 right-6 bg-white border-2 border-gray-200 rounded-xl shadow-lg p-4 max-w-sm animate-slide-in">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0">
          {processingVideo.status === 'analyzing' && (
            <Loader2 className="w-5 h-5 text-brand-500 animate-spin" />
          )}
          {processingVideo.status === 'completed' && (
            <CheckCircle className="w-5 h-5 text-green-500" />
          )}
          {processingVideo.status === 'failed' && (
            <XCircle className="w-5 h-5 text-red-500" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900">
            {processingVideo.status === 'analyzing' && 'Analyzing video...'}
            {processingVideo.status === 'completed' && 'Analysis complete!'}
            {processingVideo.status === 'failed' && 'Analysis failed'}
          </p>
          <p className="text-xs text-gray-500 mt-1 truncate">
            {processingVideo.title}
          </p>

          {/* Progress bar */}
          {processingVideo.status === 'analyzing' && (
            <div className="mt-3">
              <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                <span>Progress</span>
                <span>{processingVideo.progress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-brand-500 h-full transition-all duration-300 ease-out"
                  style={{ width: `${processingVideo.progress}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
