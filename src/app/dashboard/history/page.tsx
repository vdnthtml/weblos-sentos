'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useVideoStore } from '@/stores/videoStore';
import { apiClient } from '@/lib/api';
import { GeminiLayout } from '@/components/layout/GeminiLayout';
import { Video, Clock, FileVideo, Eye, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ExpandableCard } from '@/components/aceternity/expandable-card';
import { useHistoryCache } from '@/stores/historyCache';
import { useAnalysisCache } from '@/stores/analysisCache';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import { useVideoPrefetch } from '@/hooks/useVideoPrefetch';

interface VideoHistoryItem {
  videoId: string;
  title: string;
  duration: number;
  fileSize: number;
  status: string;
  createdAt: string;
  completedAt?: string;
  analysisCount: number;
  analysisTypes: string[];
}

export default function HistoryPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { fetchUserVideos } = useVideoStore();
  const { getCachedHistory, setCachedHistory, isPreloaded } = useHistoryCache();
  const { setAnalysis: cacheAnalysis, getAnalysis: getCachedAnalysis } = useAnalysisCache();
  const [history, setHistory] = useState<VideoHistoryItem[]>([]);
  const [displayedHistory, setDisplayedHistory] = useState<VideoHistoryItem[]>([]);
  const [loading, setLoading] = useState(!isPreloaded); // Don't show loading if cache exists
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const ITEMS_PER_PAGE = 10;
  // State for loading analysis data (MUST be at top level before any returns)
  const [analysisCache, setAnalysisCache] = useState<Record<string, string>>({});
  const [loadingAnalysis, setLoadingAnalysis] = useState<Record<string, boolean>>({});

  // Prefetch video URLs for instant playback
  const videoIdsToPreload = displayedHistory.map(v => v.videoId);
  const { prefetchedCount } = useVideoPrefetch({
    videoIds: videoIdsToPreload,
    enabled: !loading && displayedHistory.length > 0,
    priority: 'low', // Low priority to not interfere with page load
  });

  // Load cached analyses from global store on mount
  useEffect(() => {
    const loadCachedAnalyses = () => {
      const cached: Record<string, string> = {};
      history.forEach(video => {
        const cachedAnalysis = getCachedAnalysis(video.videoId);
        if (cachedAnalysis) {
          cached[video.videoId] = cachedAnalysis;
          console.log('⚡ Loaded cached analysis for:', video.videoId);
        }
      });
      if (Object.keys(cached).length > 0) {
        setAnalysisCache(prev => ({ ...prev, ...cached }));
        console.log('✅ Loaded', Object.keys(cached).length, 'cached analyses from store');
      }
    };

    if (history.length > 0) {
      loadCachedAnalyses();
    }
  }, [history, getCachedAnalysis]);

  // Load cached history instantly
  useEffect(() => {
    if (isPreloaded) {
      const cached = getCachedHistory();
      if (cached.length > 0) {
        console.log('⚡ Loading from cache:', cached.length, 'videos');
        setHistory(cached);
        setDisplayedHistory(cached.slice(0, ITEMS_PER_PAGE));
        setLoading(false);
      }
    }
  }, [isPreloaded, getCachedHistory]);

  // Function to fetch analysis for a video - DEFINED FIRST
  const fetchAnalysis = React.useCallback(async (videoId: string) => {
    // Check local cache first using functional update to get latest state
    setAnalysisCache(currentCache => {
      if (currentCache[videoId]) {
        console.log('✅ Analysis already in local cache:', videoId);
        return currentCache;
      }

      // Check global cache
      const cachedAnalysis = getCachedAnalysis(videoId);
      if (cachedAnalysis) {
        console.log('⚡ Found in global cache, loading instantly:', videoId);
        return { ...currentCache, [videoId]: cachedAnalysis };
      }

      return currentCache;
    });

    // Check if we need to fetch (using functional update to check latest state)
    let shouldFetch = false;
    setLoadingAnalysis(currentLoading => {
      if (currentLoading[videoId]) {
        console.log('⏳ Already loading:', videoId);
        return currentLoading;
      }
      shouldFetch = true;
      return currentLoading;
    });

    // Also check if analysis exists
    setAnalysisCache(currentCache => {
      if (currentCache[videoId]) {
        shouldFetch = false;
      }
      return currentCache;
    });

    if (!shouldFetch) {
      return;
    }

    console.log('🌐 Fetching from API:', videoId);
    setLoadingAnalysis(prev => ({ ...prev, [videoId]: true }));

    try {
      const response = await apiClient.getVideoResults(videoId);

      if (response.success && response.analysis?.bedrock) {
        const bedrockData = response.analysis.bedrock;
        let analysisText = '';

        if (typeof bedrockData === 'string') {
          analysisText = bedrockData;
        } else if (bedrockData.data?.analysis) {
          analysisText = bedrockData.data.analysis;
        } else if (bedrockData.data?.response) {
          analysisText = bedrockData.data.response;
        } else if (bedrockData.response) {
          analysisText = bedrockData.response;
        } else if (bedrockData.analysis) {
          analysisText = bedrockData.analysis;
        }

        if (analysisText) {
          // Store in local state for preview
          setAnalysisCache(prev => ({ ...prev, [videoId]: analysisText }));
          // Store in global cache for instant access on analysis page
          cacheAnalysis(videoId, analysisText);
          console.log('✅ Fetched and cached analysis:', videoId, analysisText.length, 'chars');
        } else {
          console.warn('⚠️ No analysis text found in response for:', videoId);
        }
      } else {
        console.warn('⚠️ No bedrock analysis in response for:', videoId);
      }
    } catch (error) {
      console.error('❌ Failed to fetch analysis for', videoId, ':', error);
    } finally {
      setLoadingAnalysis(prev => ({ ...prev, [videoId]: false }));
    }
  }, [cacheAnalysis, getCachedAnalysis]);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadUserHistory();
    }
  }, [isAuthenticated, user]);

  // OPTIMIZATION: Prefetch analysis data for first 3 displayed videos
  useEffect(() => {
    if (loading || displayedHistory.length === 0) return;

    const prefetchAnalysisData = async () => {
      // Prefetch analysis for first 3 videos (most likely to be clicked)
      const videosToPreload = displayedHistory.slice(0, 3);

      for (const video of videosToPreload) {
        // Prefetch in background without blocking UI
        fetchAnalysis(video.videoId);

        // Small delay between prefetches
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    };

    // Start prefetching after a short delay to not block initial render
    const timer = setTimeout(prefetchAnalysisData, 1000);
    return () => clearTimeout(timer);
  }, [displayedHistory, loading, fetchAnalysis]);

  // Lazy load more items when page changes
  useEffect(() => {
    if (history.length > 0) {
      loadMoreItems();
    }
  }, [page, history]);

  const loadUserHistory = async () => {
    try {
      // Only show loading if we don't have cached data
      if (!isPreloaded) {
        setLoading(true);
      }
      setError(null);

      const response = await apiClient.getUserHistory();

      if (response.success) {
        setHistory(response.history);
        // Load first batch immediately
        setDisplayedHistory(response.history.slice(0, ITEMS_PER_PAGE));
        setPage(0);

        // Update cache for next time
        setCachedHistory(response.history);

        await fetchUserVideos();
      } else {
        throw new Error('Failed to fetch history from backend');
      }
    } catch (error) {
      console.error('❌ Failed to load user history:', error);

      // Handle expired token error - show cached data if available
      const errorMessage = error instanceof Error ? error.message : 'Failed to load history';

      if (errorMessage.includes('EXPIRED_TOKEN') || errorMessage.includes('Authentication')) {
        // If we have cached data, use it and show a warning instead of error
        if (isPreloaded && history.length > 0) {
          console.log('⚠️ Using cached data due to authentication issue');
          setError('Session expired. Showing cached data. Please refresh the page to login again.');
        } else {
          // No cached data, redirect to login
          console.log('🔄 No cached data, redirecting to login');
          if (typeof window !== 'undefined') {
            window.location.href = '/auth/sign-in';
          }
        }
      } else {
        // Other errors - only show if we don't have cached data
        if (!isPreloaded || history.length === 0) {
          setError(errorMessage);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMoreItems = () => {
    if (loadingMore) return;

    setLoadingMore(true);
    const startIndex = 0;
    const endIndex = (page + 1) * ITEMS_PER_PAGE;
    const newItems = history.slice(startIndex, endIndex);

    // Simulate slight delay for smooth UX
    setTimeout(() => {
      setDisplayedHistory(newItems);
      setLoadingMore(false);
    }, 100);
  };

  const handleLoadMore = () => {
    if (displayedHistory.length < history.length) {
      setPage((prev) => prev + 1);
    }
  };

  if (isLoading) {
    return null;
  }

  if (!isAuthenticated || !user) {
    if (typeof window !== 'undefined') {
      window.location.href = '/auth/sign-in';
    }
    return null;
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return 'N/A';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDuration = (seconds: number): string => {
    if (seconds === 0) return 'N/A';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Parse and format analysis data
  const parseAnalysis = (rawAnalysis: string) => {
    try {
      // Try to parse as JSON first
      const parsed = JSON.parse(rawAnalysis);
      return parsed;
    } catch {
      // If not JSON, return as is
      return rawAnalysis;
    }
  };

  const formatAnalysisForDisplay = (analysis: any) => {
    if (typeof analysis === 'string') {
      return analysis;
    }

    // If it's an object, format it nicely
    if (typeof analysis === 'object' && analysis !== null) {
      let formatted = '';

      // Check for common analysis structure
      if (analysis.summary) {
        formatted += `📊 SUMMARY\n${analysis.summary}\n\n`;
      }

      if (analysis.keyInsights || analysis.insights) {
        const insights = analysis.keyInsights || analysis.insights;
        formatted += `💡 KEY INSIGHTS\n`;
        if (Array.isArray(insights)) {
          insights.forEach((insight: any, i: number) => {
            formatted += `${i + 1}. ${typeof insight === 'string' ? insight : JSON.stringify(insight)}\n`;
          });
        } else {
          formatted += `${insights}\n`;
        }
        formatted += '\n';
      }

      if (analysis.recommendations) {
        formatted += `🎯 RECOMMENDATIONS\n`;
        if (Array.isArray(analysis.recommendations)) {
          analysis.recommendations.forEach((rec: any, i: number) => {
            formatted += `${i + 1}. ${typeof rec === 'string' ? rec : JSON.stringify(rec)}\n`;
          });
        } else {
          formatted += `${analysis.recommendations}\n`;
        }
        formatted += '\n';
      }

      if (analysis.details || analysis.analysis) {
        const details = analysis.details || analysis.analysis;
        formatted += `📝 DETAILED ANALYSIS\n${typeof details === 'string' ? details : JSON.stringify(details, null, 2)}\n`;
      }

      // If no recognized structure, just stringify
      if (!formatted) {
        formatted = JSON.stringify(analysis, null, 2);
      }

      return formatted;
    }

    return String(analysis);
  };

  // Filter from displayed history for better performance
  const filteredHistory = displayedHistory.filter(video =>
    video.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Component for expandable card content - Fetches on-demand
  const CardContent = ({ video }: { video: VideoHistoryItem }) => {
    const analysis = analysisCache[video.videoId];
    const isLoading = loadingAnalysis[video.videoId];

    // Auto-fetch analysis when component mounts (card expands)
    useEffect(() => {
      if (!analysis && !isLoading) {
        console.log('🎬 CardContent mounted for:', video.videoId, 'triggering fetch');
        fetchAnalysis(video.videoId);
      }
    }, [video.videoId, analysis, isLoading]);

    // Parse and format analysis for beautiful display
    const renderAnalysis = () => {
      if (isLoading) {
        return (
          <div className="flex items-center justify-center h-full min-h-[400px] bg-gradient-to-br from-neutral-900 to-black">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-neutral-300 text-lg mb-2">📊 Loading analysis...</p>
              <p className="text-xs text-neutral-500">Fetching AI insights</p>
            </div>
          </div>
        );
      }

      if (!analysis) {
        return (
          <div className="flex items-center justify-center h-full min-h-[400px] bg-gradient-to-br from-neutral-900 to-black">
            <div className="text-center">
              <p className="text-neutral-400 text-lg mb-2">📊 Click to load analysis</p>
              <p className="text-xs text-neutral-500">Analysis will appear here</p>
            </div>
          </div>
        );
      }

      // Render as markdown for beautiful formatting - FULL SCREEN
      return (
        <div className="prose prose-invert prose-sm max-w-none p-6 bg-gradient-to-br from-neutral-900 to-black min-h-full">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ node, ...props }) => <h1 className="text-3xl font-bold text-blue-400 mb-6 mt-2" {...props} />,
              h2: ({ node, ...props }) => <h2 className="text-2xl font-bold text-blue-400 mb-4 mt-8" {...props} />,
              h3: ({ node, ...props }) => <h3 className="text-xl font-bold text-blue-300 mb-3 mt-6" {...props} />,
              h4: ({ node, ...props }) => <h4 className="text-lg font-bold text-blue-300 mb-2 mt-4" {...props} />,
              p: ({ node, ...props }) => <p className="text-neutral-300 mb-4 leading-relaxed text-base" {...props} />,
              ul: ({ node, ...props }) => <ul className="list-disc list-inside text-neutral-300 mb-4 space-y-2" {...props} />,
              ol: ({ node, ...props }) => <ol className="list-decimal list-inside text-neutral-300 mb-4 space-y-2" {...props} />,
              li: ({ node, ...props }) => <li className="text-neutral-300 text-base" {...props} />,
              table: ({ node, ...props }) => <table className="w-full border-collapse border border-neutral-700 mb-6" {...props} />,
              th: ({ node, ...props }) => <th className="border border-neutral-700 px-4 py-3 bg-neutral-800 text-left font-semibold" {...props} />,
              td: ({ node, ...props }) => <td className="border border-neutral-700 px-4 py-3" {...props} />,
              code: ({ node, inline, ...props }: any) =>
                inline
                  ? <code className="bg-neutral-800 px-2 py-1 rounded text-blue-300 text-sm" {...props} />
                  : <code className="block bg-neutral-800 p-4 rounded-lg text-sm overflow-x-auto mb-4" {...props} />,
              blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-blue-500 pl-6 italic text-neutral-400 my-4" {...props} />,
              strong: ({ node, ...props }) => <strong className="font-bold text-neutral-100" {...props} />,
              em: ({ node, ...props }) => <em className="italic text-neutral-300" {...props} />,
            }}
          >
            {analysis}
          </ReactMarkdown>
        </div>
      );
    };

    return (
      <div className="h-full w-full">
        {renderAnalysis()}
      </div>
    );
  };

  // Fetch analysis when card is clicked - with better logging
  const handleCardClick = (videoId: string) => {
    console.log('🎯 Card clicked:', videoId);
    console.log('📦 Current cache state:', {
      hasAnalysis: !!analysisCache[videoId],
      isLoading: !!loadingAnalysis[videoId],
      cacheKeys: Object.keys(analysisCache)
    });

    if (!analysisCache[videoId] && !loadingAnalysis[videoId]) {
      console.log('🔍 Fetching analysis for expanded card:', videoId);
      fetchAnalysis(videoId);
    } else if (analysisCache[videoId]) {
      console.log('✅ Analysis already cached, length:', analysisCache[videoId].length);
    }
  };

  // Convert video history to expandable card format
  const cards = filteredHistory.map((video) => ({
    id: video.videoId,
    title: video.title || 'Untitled Video',
    src: '/video-card-image.png', // Video card thumbnail
    ctaText: 'View Full Page',
    ctaLink: `/analysis/${video.videoId}`,
    content: () => <CardContent video={video} />,
    onClick: () => handleCardClick(video.videoId), // Fetch on click
  }));

  return (
    <GeminiLayout>
      <div className="flex-1 overflow-y-auto bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 p-2 md:p-10 rounded-tl-2xl border border-neutral-800 relative">
        {/* Subtle grid pattern overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none rounded-tl-2xl" />

        <div className="relative z-10 container mx-auto px-4 py-8 max-w-6xl">
          {/* Header Section with Gradient */}
          <div className="mb-12">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-5xl md:text-6xl font-bold mb-4"
            >
              <span className="bg-gradient-to-r from-amber-200 via-orange-300 to-rose-300 bg-clip-text text-transparent">
                Video History
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-xl text-amber-50/80 font-light"
            >
              View and manage all your analyzed videos
            </motion.p>
          </div>

          {/* Search Bar - Premium Style */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-10"
          >
            <div className="relative">
              <input
                type="text"
                placeholder="Search your videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10 text-white placeholder-neutral-400 focus:outline-none focus:border-amber-500/50 focus:bg-white/10 transition-all duration-300 text-lg"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
              </div>
            </div>

            {/* Prefetch Status Indicator */}
            {prefetchedCount > 0 && displayedHistory.length > 0 && (
              <div className="mt-3 flex items-center gap-2 text-xs text-green-400/70">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <span>
                  {prefetchedCount} of {displayedHistory.length} videos ready for instant playback
                </span>
              </div>
            )}
          </motion.div>

          {/* Loading State - Premium */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-amber-500"></div>
                <div className="absolute inset-0 rounded-full bg-amber-500/20 blur-xl"></div>
              </div>
              <p className="mt-6 text-amber-50/60 text-lg">Loading your videos...</p>
            </motion.div>
          )}

          {/* Error State - Premium */}
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-8 rounded-2xl bg-red-900/10 backdrop-blur-sm border border-red-500/30 mb-8"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400">
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-red-300 font-semibold text-lg mb-2">Error Loading Videos</h3>
                  <p className="text-red-400/80">{error}</p>
                  <button
                    onClick={loadUserHistory}
                    className="mt-4 px-6 py-2.5 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full hover:from-red-700 hover:to-red-800 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Expandable Cards - Vertical List */}
          {!loading && !error && (
            <>
              {cards.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-20"
                >
                  <div className="relative inline-block mb-6">
                    <FileVideo className="h-20 w-20 text-amber-500/30 mx-auto" />
                    <div className="absolute inset-0 bg-amber-500/10 blur-2xl"></div>
                  </div>
                  <h3 className="text-2xl font-semibold text-amber-50/80 mb-3">
                    {searchQuery
                      ? 'No videos found'
                      : history.length > 0
                        ? 'Videos Processing'
                        : 'No Videos Yet'}
                  </h3>
                  <p className="text-amber-50/50 text-lg mb-6 max-w-md mx-auto">
                    {searchQuery
                      ? 'Try adjusting your search terms'
                      : history.length > 0
                        ? 'Your videos are being analyzed. Check back soon!'
                        : 'Upload your first video to get started with AI analysis'}
                  </p>
                  {!searchQuery && history.length === 0 && (
                    <button
                      onClick={() => router.push('/analysis')}
                      className="group relative inline-flex items-center justify-center px-8 py-3 overflow-hidden font-bold text-white rounded-full shadow-2xl bg-gradient-to-r from-yellow-600 via-amber-600 to-yellow-700 hover:shadow-amber-500/50 transition-all duration-300"
                    >
                      <span className="absolute inset-0 w-full h-full transition duration-300 ease-out opacity-0 bg-gradient-to-br from-yellow-400 via-amber-500 to-orange-500 group-hover:opacity-100"></span>
                      <span className="relative z-10 flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                          <polyline points="17 8 12 3 7 8"></polyline>
                          <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                        Upload Your First Video
                      </span>
                    </button>
                  )}
                  {history.length > 0 && cards.length === 0 && (
                    <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                      <span className="text-blue-300 text-sm">
                        {history.filter(v => v.status !== 'completed').length} video(s) processing
                      </span>
                    </div>
                  )}
                </motion.div>
              ) : (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                  >
                    <ExpandableCard cards={cards} />
                  </motion.div>

                  {/* Load More Button - Premium Style */}
                  {!searchQuery && displayedHistory.length < history.length && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-10 text-center"
                    >
                      <button
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        className="group relative inline-flex items-center justify-center px-8 py-3 overflow-hidden font-semibold text-white rounded-full bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 hover:border-amber-500/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {loadingMore ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-amber-500 mr-3"></div>
                            <span>Loading more...</span>
                          </>
                        ) : (
                          <>
                            <span>Load More Videos</span>
                            <span className="ml-2 text-sm text-amber-300/70">
                              ({displayedHistory.length} of {history.length})
                            </span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2 group-hover:translate-y-1 transition-transform">
                              <polyline points="6 9 12 15 18 9"></polyline>
                            </svg>
                          </>
                        )}
                      </button>
                    </motion.div>
                  )}

                  {/* Loading More Indicator */}
                  {loadingMore && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-6 text-center"
                    >
                      <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-400"></div>
                        <span className="text-blue-300 text-sm">Loading more videos...</span>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </GeminiLayout>
  );
}
