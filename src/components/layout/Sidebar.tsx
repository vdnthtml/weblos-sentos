'use client';

import { useEffect, useState } from 'react';
import { useVideoStore } from '@/stores';
import { formatTimestamp } from '@/lib';
import { Video, History } from 'lucide-react';

export function Sidebar() {
  const [mounted, setMounted] = useState(false);
  const videos = useVideoStore((state) => state.getVideoHistory());
  const currentVideoId = useVideoStore((state) => state.currentVideoId);
  const setCurrentVideo = useVideoStore((state) => state.setCurrentVideo);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 h-screen flex flex-col">
      {/* Logo Section */}
      <div className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <Video className="w-6 h-6 text-brand-500" />
          Helixar
        </h1>
      </div>

      {/* History Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
            <History className="w-4 h-4" />
            History
          </div>

          {!mounted ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              Loading...
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-sm">
              No videos analyzed yet
            </div>
          ) : (
            <div className="space-y-2">
              {videos.map((video) => (
                <button
                  key={video.id}
                  onClick={() => setCurrentVideo(video.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    currentVideoId === video.id
                      ? 'bg-brand-50 border border-brand-200'
                      : 'bg-white border border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {/* Thumbnail placeholder */}
                    <div className="w-12 h-12 bg-gray-200 rounded flex-shrink-0 flex items-center justify-center">
                      <Video className="w-5 h-5 text-gray-400" />
                    </div>

                    {/* Video info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {video.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {video.analyzedAt
                          ? formatTimestamp(video.analyzedAt)
                          : 'Processing...'}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
