'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import { AnalysisLoadingState } from '@/components/video/AnalysisLoadingState';
import { SimpleBedrockDisplay } from '@/components/video/SimpleBedrockDisplay';
import { GeminiAnalysisDisplay } from '@/components/video/GeminiAnalysisDisplay';
import { VideoPlayer } from '@/components/video/VideoPlayer';
import { VideoInfo } from '@/components/video/VideoInfo';
import { VideoNotes } from '@/components/video/VideoNotes';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { apiClient } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { HelixarSidebar } from '@/components/chat/HelixarSidebar';

export default function AnalysisPage() {
    const params = useParams();
    const router = useRouter();
    const videoId = params?.videoId as string;
    const { user } = useAuth();

    const [analysisData, setAnalysisData] = useState<string | null>(null);
    const [analysisSource, setAnalysisSource] = useState<'gemini' | 'bedrock' | null>(null);
    const [videoData, setVideoData] = useState<any>(null);
    const [showResults, setShowResults] = useState(false);
    const [isCheckingStatus, setIsCheckingStatus] = useState(true);

    // Sidebar State
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [chatHistory, setChatHistory] = useState<Array<{ id: string, title: string, date: string }>>([]);
    const [hasMoreChats, setHasMoreChats] = useState(true);
    const [isLoadingMoreChats, setIsLoadingMoreChats] = useState(false);

    // Fetch video data (URL, metadata)
    const fetchVideoData = useCallback(async () => {
        try {
            const response = await apiClient.getVideoUrl(videoId);
            if (response.success && response.videoUrl) {
                setVideoData({
                    videoUrl: response.videoUrl,
                    title: 'Video Analysis',
                    duration: 0,
                    fileSize: 0,
                    format: 'mp4'
                });
            }
        } catch (error) {
            console.error('Error fetching video data:', error);
        }
    }, [videoId]);

    // Handle analysis completion from LoadingState
    const handleAnalysisComplete = useCallback((analysis: string, source: 'gemini' | 'bedrock' = 'gemini') => {
        console.log(`Analysis complete received (${source}):`, analysis.length);
        setAnalysisData(analysis);
        setAnalysisSource(source);
        setShowResults(true);
        fetchVideoData(); // Ensure we have video data
    }, [fetchVideoData]);

    // Mock data for verification
    useEffect(() => {
        if (videoId === 'test-rendering') {
            const mockAnalysis = `
# 💡 Key Insights

- The video demonstrates excellent pacing.
- **Audio quality** is high.

# 🎯 Recommendations

1. Add more b-roll.
2. Improve lighting in scene 3.

# 📊 Performance Metrics

| Metric | Value |
| :--- | :--- |
| Engagement | 85% |
| Retention | 70% |

# 🎬 Scene Breakdown

- **Scene 1**: Intro (0:00 - 0:15)
- **Scene 2**: Main Content (0:15 - 1:30)
`;
            setAnalysisData(mockAnalysis);
            setShowResults(true);
            setVideoData({
                title: 'Test Video',
                duration: 120,
                fileSize: 1024 * 1024 * 50,
                format: 'mp4'
            });
        }
    }, [videoId]);

    // Initial check - check if video is already completed
    useEffect(() => {
        const checkVideoStatus = async () => {
            if (!videoId) {
                setIsCheckingStatus(false);
                return;
            }
            
            try {
                // First check video status
                const statusResponse = await apiClient.getVideoStatus(videoId);
                
                // If video is completed, fetch analysis directly
                if (statusResponse.success && statusResponse.status === 'completed') {
                    console.log('✅ Video already completed, fetching analysis...');
                    const resultsResponse = await apiClient.getVideoResults(videoId);
                    
                    if (resultsResponse.success && resultsResponse.analysis) {
                        // Determine analysis source (prioritize Gemini)
                        const analysisContent = resultsResponse.analysis.gemini 
                            ? (typeof resultsResponse.analysis.gemini === 'string' 
                                ? resultsResponse.analysis.gemini 
                                : JSON.stringify(resultsResponse.analysis.gemini))
                            : resultsResponse.analysis.bedrock 
                                ? (typeof resultsResponse.analysis.bedrock === 'string'
                                    ? resultsResponse.analysis.bedrock
                                    : JSON.stringify(resultsResponse.analysis.bedrock))
                                : null;
                        
                        if (analysisContent) {
                            const source = resultsResponse.analysis.gemini ? 'gemini' : 'bedrock';
                            handleAnalysisComplete(analysisContent, source);
                            setIsCheckingStatus(false);
                            return;
                        }
                    }
                }
                
                // Video is still processing or no analysis found, fetch video data for display
                fetchVideoData();
            } catch (error) {
                console.error('Error checking video status:', error);
                // On error, still try to fetch video data
                fetchVideoData();
            } finally {
                setIsCheckingStatus(false);
            }
        };
        
        checkVideoStatus();
    }, [videoId, handleAnalysisComplete, fetchVideoData]);

    // Sidebar Logic
    const loadChatHistory = useCallback(async () => {
        if (!user) return;
        try {
            const response = await apiClient.getConversations(20, 0);
            if (response.success && response.conversations) {
                const chats = response.conversations.map((conv: any) => ({
                    id: conv.conversationId,
                    title: conv.title || 'New Chat',
                    date: new Date(conv.createdAt).toLocaleDateString()
                }));
                setChatHistory(chats);
                setHasMoreChats(chats.length === 20);
            }
        } catch (error) {
            console.error('❌ Failed to load chat history:', error);
        }
    }, [user]);

    const loadMoreChats = async () => {
        if (isLoadingMoreChats || !hasMoreChats) return;
        setIsLoadingMoreChats(true);
        try {
            const offset = chatHistory.length;
            const response = await apiClient.getConversations(20, offset);
            if (response.success && response.conversations && response.conversations.length > 0) {
                const newChats = response.conversations.map((conv: any) => ({
                    id: conv.conversationId,
                    title: conv.title || 'New Chat',
                    date: new Date(conv.createdAt).toLocaleDateString()
                }));
                setChatHistory(prev => [...prev, ...newChats]);
                if (newChats.length < 20) setHasMoreChats(false);
            } else {
                setHasMoreChats(false);
            }
        } catch (error) {
            console.error('Failed to load more chats:', error);
        } finally {
            setIsLoadingMoreChats(false);
        }
    };

    useEffect(() => {
        if (user) {
            loadChatHistory();
        }
    }, [user, loadChatHistory]);

    const handleNewChat = () => {
        router.push('/chat');
    };

    const loadConversation = (conversationId: string) => {
        router.push(`/chat?conversation=${conversationId}`);
    };

    if (!videoId) {
        return <div>Invalid Video ID</div>;
    }

    return (
        <ErrorBoundary>
            <div className="flex h-screen bg-black text-[#E3E3E3] overflow-hidden">
                {/* Sidebar */}
                <aside className={`
                    relative h-full transition-all duration-300 ease-in-out shrink-0 border-r border-[#1a1a1a]
                    ${isSidebarOpen ? 'w-[260px]' : 'w-[68px]'}
                `}>
                    <HelixarSidebar
                        chatHistory={chatHistory.map(c => ({ ...c, date: c.date || new Date().toLocaleDateString() }))}
                        currentId={null}
                        onSelect={loadConversation}
                        onNewChat={handleNewChat}
                        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
                        isCollapsed={!isSidebarOpen}
                        onOpenDashboard={() => router.push('/dashboard')}
                        onOpenHistory={() => router.push('/dashboard/history')}
                        tier={user?.tier || 'free'}
                    />
                </aside>

                {/* Main Content */}
                <div className="flex-1 flex flex-col text-white overflow-hidden relative" style={{ backgroundColor: '#131314' }}>
                    {/* Back button */}
                    <div className="sticky top-0 z-10 backdrop-blur-sm border-b border-[#2C2C2E] px-6 py-3" style={{ backgroundColor: 'rgba(19, 19, 20, 0.8)' }}>
                        <button
                            onClick={() => router.push('/chat')}
                            className="inline-flex items-center gap-2 text-[#C4C7C5] hover:text-[#E3E3E3] transition-colors group"
                        >
                            <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            <span className="font-medium">Back to Chat</span>
                        </button>
                    </div>

                    {!showResults && !isCheckingStatus ? (
                        <div className="flex-1 flex items-center justify-center p-8">
                            <div className="w-full max-w-2xl">
                                <AnalysisLoadingState
                                    videoId={videoId}
                                    onAnalysisComplete={handleAnalysisComplete}
                                />
                            </div>
                        </div>
                    ) : !showResults && isCheckingStatus ? (
                        <div className="flex-1 flex items-center justify-center p-8">
                            <div className="w-full max-w-2xl text-center">
                                <div className="text-xl text-[#E3E3E3] mb-4">Video processed, fetching analysis...</div>
                                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                            </div>
                        </div>
                    ) : (
                        <SplitScreenResults
                            videoId={videoId}
                            analysisData={analysisData}
                            analysisSource={analysisSource}
                            videoData={videoData}
                            router={router}
                        />
                    )}
                </div>
            </div>
        </ErrorBoundary>
    );
}

// Video Notes Wrapper
function VideoNotesWrapper({ videoId, notes }: { videoId: string; notes?: string }) {
    return <VideoNotes videoId={videoId} initialNotes={notes || ''} />;
}

// Split-screen results component
function SplitScreenResults({
    videoId,
    analysisData,
    analysisSource,
    router,
    videoData
}: {
    videoId: string;
    analysisData: any;
    analysisSource: 'gemini' | 'bedrock' | null;
    router: any;
    videoData?: {
        videoUrl?: string;
        title?: string;
        duration?: number;
        fileSize?: number;
        format?: string;
        notes?: string;
    };
}) {
    const [videoHeight, setVideoHeight] = useState(60); // Default 60vh
    const [isDragging, setIsDragging] = useState(false);
    const MIN_HEIGHT = 30; // Minimum 30vh
    const MAX_HEIGHT = 85; // Maximum 85vh

    const handleMouseDown = (e: React.MouseEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging) return;

            const viewportHeight = window.innerHeight;
            const newHeight = (e.clientY / viewportHeight) * 100;

            // Clamp between min and max
            const clampedHeight = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, newHeight));
            setVideoHeight(clampedHeight);
        };

        const handleMouseUp = () => {
            setIsDragging(false);
        };

        if (isDragging) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'ns-resize';
            document.body.style.userSelect = 'none';
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isDragging]);

    return (
        <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">
            {/* Left Side: Video Player + Metadata + Notes (40%) - Fully Scrollable */}
            <div className="w-full lg:w-2/5 flex flex-col border-r border-[#2C2C2E] overflow-y-auto custom-scrollbar" style={{ backgroundColor: '#131314' }}>
                {/* Video Player - Resizable vertically */}
                <div className="relative flex-shrink-0" style={{ backgroundColor: '#131314' }}>
                    <div className="p-4" style={{ height: `${videoHeight}vh` }}>
                        <VideoPlayer
                            videoUrl={videoData?.videoUrl || null}
                            title={videoData?.title}
                            onError={(error) => console.error('Video player error:', error)}
                            className="w-full h-full"
                        />
                    </div>

                    {/* Resize Handle */}
                    <div
                        onMouseDown={handleMouseDown}
                        className={`absolute bottom-0 left-0 right-0 h-2 cursor-ns-resize group hover:bg-blue-500/20 transition-colors ${isDragging ? 'bg-blue-500/30' : ''
                            }`}
                    >
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-1 bg-[#444746] rounded-full group-hover:bg-blue-500 transition-colors" />
                    </div>
                </div>

                {/* Video Info - Below video, compact */}
                <div className="px-4 pb-3 flex-shrink-0">
                    {videoData && (
                        <VideoInfo
                            title={videoData.title || 'Untitled Video'}
                            duration={videoData.duration || 0}
                            fileSize={videoData.fileSize || 0}
                            format={videoData.format || 'mp4'}
                            status="completed"
                        />
                    )}
                </div>

                {/* Video Notes - Below metadata, scrollable */}
                <div className="px-4 pb-6 flex-shrink-0">
                    <VideoNotesWrapper videoId={videoId} notes={videoData?.notes} />
                </div>
            </div>

            {/* Right Side: Analysis (60%) */}
            <div className="w-full lg:w-3/5 flex flex-col overflow-hidden" style={{ backgroundColor: '#131314' }}>
                {analysisData ? (
                    <div className="flex-1 overflow-y-auto" style={{ backgroundColor: '#131314' }}>
                        {analysisSource === 'gemini' ? (
                            <GeminiAnalysisDisplay
                                analysisContent={analysisData}
                                videoId={videoId}
                                isLoading={false}
                                error={null}
                                processingStatus="completed"
                            />
                        ) : (
                            <SimpleBedrockDisplay
                                analysisContent={analysisData}
                                videoId={videoId}
                                isLoading={false}
                                error={null}
                                processingStatus="completed"
                            />
                        )}
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center p-8" style={{ backgroundColor: '#131314' }}>
                        <div className="bg-[#1E1F20] backdrop-blur-sm border border-[#2C2C2E] rounded-lg p-8 max-w-md text-center">
                            <div className="text-6xl mb-4">📊</div>
                            <h2 className="text-xl font-semibold text-[#E3E3E3] mb-2">
                                No Analysis Available
                            </h2>
                            <p className="text-[#C4C7C5] mb-6">
                                Analysis data not found for this video.
                            </p>
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => window.location.reload()}
                                    className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                >
                                    Retry
                                </button>
                                <button
                                    onClick={() => router.push(`/chat?videoId=${videoId}`)}
                                    className="bg-[#2C2C2E] text-white px-6 py-2 rounded-lg font-medium hover:bg-[#3C3C3E] transition-colors"
                                >
                                    Back to Chat
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
