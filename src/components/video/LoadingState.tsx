'use client';

import { useEffect, useState } from 'react';
import { Loader2, AlertCircle, Upload, Sparkles } from 'lucide-react';

export type LoadingStatus = 'uploading' | 'processing' | 'failed';

export interface LoadingStateProps {
  status: LoadingStatus;
  progress?: number;
  estimatedTime?: number;
  videoId: string;
  onRetry?: () => void;
  errorMessage?: string;
}

export function LoadingState({
  status,
  progress = 0,
  videoId,
  onRetry,
  errorMessage
}: LoadingStateProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0);

  // Animate progress changes smoothly
  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedProgress(progress);
    }, 100);
    return () => clearTimeout(timer);
  }, [progress]);

  const getStatusText = () => {
    switch (status) {
      case 'uploading':
        return 'Uploading your video...';
      case 'processing':
        return 'Analyzing content...';
      case 'failed':
        return 'Analysis failed';
      default:
        return 'Processing...';
    }
  };

  const getIcon = () => {
    if (status === 'failed') {
      return <AlertCircle className="w-10 h-10 text-red-500" />;
    }
    if (status === 'uploading') {
      return <Upload className="w-10 h-10 text-blue-400 animate-bounce" />;
    }
    return <Sparkles className="w-10 h-10 text-purple-400 animate-pulse" />;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full bg-[#131314] text-white">
      {/* Icon Container with Glow */}
      <div className="relative mb-8 group">
        <div className={`absolute inset-0 blur-2xl rounded-full opacity-20 transition-all duration-1000
          ${status === 'failed' ? 'bg-red-500' : 'bg-blue-500 group-hover:bg-purple-500'}`}
        />
        <div className="relative z-10 p-4 bg-[#1E1F20] rounded-2xl border border-[#2C2C2E] shadow-2xl">
          {getIcon()}
        </div>
      </div>

      {/* Status Text */}
      <h2 className="text-2xl font-light tracking-wide text-[#E3E3E3] mb-2">
        {getStatusText()}
      </h2>

      {/* Error Message */}
      {status === 'failed' && (
        <p className="text-red-400 text-sm mt-2 max-w-md text-center px-4">
          {errorMessage || 'Something went wrong. Please try again.'}
        </p>
      )}

      {/* Progress Bar Container */}
      {status !== 'failed' && (
        <div className="w-full max-w-xs mt-8">
          <div className="flex justify-between text-xs text-[#8E918F] mb-2 font-mono">
            <span>PROGRESS</span>
            <span>{Math.round(animatedProgress)}%</span>
          </div>

          <div className="h-1.5 w-full bg-[#2C2C2E] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 transition-all duration-700 ease-out"
              style={{ width: `${animatedProgress}%` }}
            />
          </div>

          {/* Subtle Video ID */}
          <p className="text-[10px] text-[#444746] text-center mt-6 font-mono tracking-wider uppercase">
            ID: {videoId.slice(0, 8)}...
          </p>
        </div>
      )}

      {/* Retry Button */}
      {status === 'failed' && onRetry && (
        <button
          onClick={onRetry}
          className="mt-8 px-8 py-2.5 bg-[#2C2C2E] hover:bg-[#3C3C3E] text-[#E3E3E3] rounded-full 
            transition-all duration-300 text-sm font-medium border border-[#444746] hover:border-[#5E5E60]"
        >
          Try Again
        </button>
      )}
    </div>
  );
}