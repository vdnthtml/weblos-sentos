
'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useSimpleVideoUrl } from '@/hooks/useSimpleVideoUrl';

export default function SimplifiedAnalysisPage() {
  const params = useParams();
  const router = useRouter();
  const videoId = params.videoId as string;
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Use simplified video URL hook
  const { videoUrl, isLoading: videoLoading, error: videoError } = useSimpleVideoUrl(videoId);

  useEffect(() => {
    // Wait for authentication to be resolved
    if (authLoading) return;
    
    // Require authentication for real videos (allow test video without auth)
    if (!isAuthenticated && videoId !== 'test-video') {
      router.push('/');
      return;
    }

    // Fetch analysis data (single API call)
    const fetchAnalysisData = async () => {
      try {
        console.log(`🔍 Fetching analysis data for: ${videoId}`);
        
        // Single API call to get all video data
        const response = await apiClient.getVideoResults(videoId);
        
        if (response.success) {
          setAnalysisData(response);
          console.log(`✅ Analysis data loaded for: ${videoId}`);
        } else {
          throw new Error('Failed to load analysis data');
        }
      } catch (err) {
        console.error(`❌ Error loading analysis data:`, err);
        setError(err instanceof Error ? err.message : 'Failed to load analysis data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalysisData();
  }, [videoId, isAuthenticated, authLoading, router]);

  // Show loading state
  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Analysis</h2>
          <p className="text-gray-600">Fetching data for {videoId}</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error || videoError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-lg">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Video</h2>
          <p className="text-gray-600 mb-6">{error || videoError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show video player and analysis
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Video Analysis
          </h1>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Video Player */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">Video Player</h2>
              
              {videoLoading ? (
                <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-600">Loading video...</p>
                  </div>
                </div>
              ) : videoUrl ? (
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <video
                    controls
                    className="w-full h-full"
                    src={videoUrl}
                    onError={(e) => {
                      console.error('Video playback error:', e);
                    }}
                    onLoadStart={() => console.log('Video load started')}
                    onLoadedData={() => console.log('Video data loaded')}
                    onCanPlay={() => console.log('Video can play')}
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
              ) : (
                <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                  <p className="text-gray-600">Video not available</p>
                </div>
              )}
            </div>
            
            {/* Analysis Panel */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4">AI Analysis</h2>
              
              {analysisData?.analysis?.bedrock ? (
                <div className="prose max-w-none">
                  <pre className="whitespace-pre-wrap text-sm">
                    {typeof analysisData.analysis.bedrock === 'string' 
                      ? analysisData.analysis.bedrock 
                      : JSON.stringify(analysisData.analysis.bedrock, null, 2)}
                  </pre>
                </div>
              ) : (
                <p className="text-gray-600">No analysis data available</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
