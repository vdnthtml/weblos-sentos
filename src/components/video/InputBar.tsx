'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useVideoStore, useAuthStore } from '@/stores';
import { validateVideoUrl, detectPlatform } from '@/lib';
import { useVideoAnalysis } from '@/hooks/useVideoAnalysis';
import { Send, Loader2, AlertCircle } from 'lucide-react';

export function InputBar() {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const uploadVideo = useVideoStore((state) => state.uploadVideo);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Check authentication first
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
      return;
    }

    // Validate URL
    if (!url.trim()) {
      setError('Please enter a video URL');
      return;
    }

    if (!validateVideoUrl(url)) {
      setError('Please enter a valid YouTube or Instagram video URL');
      return;
    }

    // Detect platform
    const platform = detectPlatform(url);
    if (!platform) {
      setError('Unsupported platform. Please use YouTube or Instagram URLs.');
      return;
    }

    // Upload video (will trigger backend API)
    setIsSubmitting(true);
    try {
      const videoId = await uploadVideo({ url, platform });
      setUrl('');

      // Navigate to analysis page immediately after successful upload
      try {
        router.push(`/analysis/${videoId}`);
      } catch (redirectError) {
        // Handle redirect failures
        console.error('Failed to redirect to analysis page:', redirectError);
        setError('Upload successful, but failed to navigate to analysis page. Please try refreshing.');
        setIsSubmitting(false);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to upload video. Please try again.';
      setError(errorMsg);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-6">
      <form onSubmit={handleSubmit} className="relative">
        {/* Input field */}
        <div className="relative">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste YouTube or Instagram video URL..."
            disabled={isSubmitting}
            className={`w-full px-6 py-4 pr-14 text-base border-2 rounded-xl transition-all
              ${error
                ? 'border-red-300 focus:border-red-500'
                : 'border-gray-200 focus:border-brand-500'
              }
              ${isSubmitting ? 'bg-gray-50 cursor-not-allowed' : 'bg-white'}
              focus:outline-none focus:ring-0
              placeholder:text-gray-400
            `}
          />

          {/* Submit button */}
          <button
            type="submit"
            disabled={isSubmitting || !url.trim()}
            className={`absolute right-2 top-1/2 -translate-y-1/2
              p-2.5 rounded-lg transition-all
              ${isSubmitting || !url.trim()
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-brand-500 text-white hover:bg-brand-600'
              }
            `}
          >
            {isSubmitting ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Error message */}
        {error && (
          <div className="flex items-center gap-2 mt-3 text-sm text-red-600">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Helper text */}
        {!error && (
          <p className="mt-3 text-sm text-gray-500">
            {isAuthenticated
              ? 'Supported platforms: YouTube, Instagram'
              : 'Please sign in to analyze videos'
            }
          </p>
        )}
      </form>
    </div>
  );
}
