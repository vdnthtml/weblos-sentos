"use client";
import React, { useState, useRef, useCallback, Suspense } from "react";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { IconLoader2 } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { useVideoStore } from "@/stores";
import { useHistoryCache } from "@/stores/historyCache";
import { apiClient } from "@/lib/api";
import { getWebSocketClient, initializeWebSocket } from "@/lib/websocket";
import { AccessibleModal } from "@/components/ui/AccessibleModal";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/useIsMobile";

// Import new Chat Page components
import { GeminiSidebar } from "@/components/chat/GeminiSidebar";
import { HelixarSidebar } from '@/components/chat/HelixarSidebar';
import { HelixarChatMessage } from '@/components/chat/HelixarChatMessage';
import { HelixarChatInput } from '@/components/chat/HelixarChatInput';
import { UploadOptions } from '@/components/chat/UploadOptions';
import { SettingsModal, SettingsSection } from '@/components/chat/SettingsModal';
import { ThinkingIndicator } from '@/components/chat/ThinkingIndicator';
import { MobileChatLayout } from '@/components/chat/MobileChatLayout';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  videoId?: string;
}

function ChatPageContent() {
  const { user, login, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { uploadVideo } = useVideoStore();
  const { setCachedHistory, isPreloaded } = useHistoryCache();
  const isMobile = useIsMobile();

  // State management
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('appearance');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<Array<{ id: string, title: string, date: string }>>([]);
  const [uploadedVideoIds, setUploadedVideoIds] = useState<string[]>([]);
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false); // True when first chunk arrives
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);
  const [isLoadingMoreChats, setIsLoadingMoreChats] = useState(false);
  const [hasMoreChats, setHasMoreChats] = useState(true);
  const [includeVideoContext, setIncludeVideoContext] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadFiles, setUploadFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [limitError, setLimitError] = useState<{ current: number; limit: number } | null>(null);
  const [pendingMessageFromHomepage, setPendingMessageFromHomepage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatListRef = useRef<HTMLDivElement>(null);
  const hasSavedCompletionRef = useRef(false);
  const setInputValueRef = useRef<((value: string) => void) | null>(null);

  // Initialize WebSocket - Deferred for faster initial load
  React.useEffect(() => {
    if (!user?.userId) return;

    // ✅ FIX: Track cleanup function for proper unmount handling
    let wsCleanup: (() => void) | null = null;

    // Defer WebSocket initialization until after page is interactive
    // This allows the page to render faster
    const initWebSocket = () => {
      const userId = user.userId;
      console.log('🔌 Initializing WebSocket for user:', userId);
      const wsClient = initializeWebSocket(userId);

      wsClient.on('video:complete', (data: any) => {
        console.log('🎉 Video analysis complete:', data);
        const notificationMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `🎉 ${data.message || 'Analysis complete!'} The video is ready for our conversation.`,
          timestamp: new Date(),
          videoId: data.videoId,
        };
        setMessages(prev => [...prev, notificationMessage]);
      });

      wsClient.on('video:error', (data: any) => {
        console.error('❌ Video processing error:', data);
        const errorMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `❌ ${data.message || 'Video processing failed. Please try again.'}`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMessage]);
      });

      // ✅ FIX: Store cleanup function to be called on unmount
      wsCleanup = () => {
        wsClient.off('video:complete');
        wsClient.off('video:error');
      };
    };

    // Wait for page to be interactive, then initialize WebSocket
    // Use requestIdleCallback if available, otherwise fallback to setTimeout
    const initTimer = 'requestIdleCallback' in window
      ? (window as any).requestIdleCallback(() => initWebSocket(), { timeout: 2000 })
      : setTimeout(initWebSocket, 2000);

    return () => {
      // ✅ FIX: Clear timer
      if (typeof initTimer === 'number') {
        clearTimeout(initTimer);
      } else {
        (window as any).cancelIdleCallback?.(initTimer);
      }
      
      // ✅ FIX: Clean up WebSocket listeners if they were initialized
      if (wsCleanup) {
        wsCleanup();
      }
    };
  }, [user]);

  // Preload history - Deferred for faster initial load
  React.useEffect(() => {
    if (!user || isPreloaded) return;

    const preloadHistory = async () => {
      try {
        console.log('📦 Preloading history in background...');
        const response = await apiClient.getUserHistory();
        if (response.success && response.history) {
          setCachedHistory(response.history);
          console.log('✅ History preloaded:', response.history.length, 'videos');
        }
      } catch (error) {
        console.error('❌ Failed to preload history:', error);
      }
    };

    // Defer history preload to 3 seconds (was 1 second)
    // This allows the page to render and become interactive first
    const timer = setTimeout(preloadHistory, 3000);
    return () => clearTimeout(timer);
  }, [user, isPreloaded, setCachedHistory]);

  // Handle OAuth callback
  React.useEffect(() => {
    const handleOAuthCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const authSuccess = urlParams.get('auth');
      const tokensParam = urlParams.get('tokens');

      if (authSuccess === 'success' && tokensParam) {
        try {
          console.log('🔐 Processing OAuth tokens...');
          
          // Note: OAuth callback already set new httpOnly cookies in the redirect
          // Don't call logout here as it would clear those new cookies
          
          const decodedString = atob(decodeURIComponent(tokensParam));
          const tokenData = JSON.parse(decodedString);

          if (tokenData.accessToken) {
            // Debug: Log token info
            console.log('🔑 [OAuth] Storing tokens:', {
              idTokenLength: tokenData.idToken?.length,
              idTokenStart: tokenData.idToken?.substring(0, 30) + '...',
              isJWT: tokenData.idToken?.split('.').length === 3
            });
            localStorage.setItem('accessToken', tokenData.accessToken);
            localStorage.setItem('idToken', tokenData.idToken);
            localStorage.setItem('refreshToken', tokenData.refreshToken);
          }
          if (tokenData.user) {
            localStorage.setItem('user', JSON.stringify(tokenData.user));
            localStorage.setItem('isAuth', 'true');
          }

          console.log('✅ OAuth login complete');
          
          if (tokenData.accessToken) {
            login({
              accessToken: tokenData.accessToken,
              idToken: tokenData.idToken,
              refreshToken: tokenData.refreshToken
            });
            
            // ✅ NEW: Check onboarding status and redirect accordingly
            // Wait a bit for login to complete and tokens to be available
            setTimeout(async () => {
              try {
                const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
                const headers: any = { 'Content-Type': 'application/json' };
                const idToken = localStorage.getItem('idToken');
                if (idToken) {
                  headers['Authorization'] = 'Bearer ' + idToken;
                }
                
                const response = await fetch(`${API_URL}/api/personalization/onboarding-status`, {
                  credentials: 'include',
                  headers,
                  cache: 'no-store'
                });
                
                if (response.ok) {
                  const { status } = await response.json();
                  
                  // Clear URL params
                  window.history.replaceState({}, document.title, status === 'completed' || status === 'skipped' ? '/chat' : '/onboarding');
                  
                  // If onboarding not complete, redirect to onboarding
                  if (status !== 'completed' && status !== 'skipped') {
                    console.log('🔄 Onboarding not complete - redirecting to onboarding');
                    router.replace('/onboarding');
                  } else {
                    console.log('✅ Onboarding complete - staying on chat');
                    // Already on /chat, no need to redirect
                  }
                } else {
                  // On error, default to chat
                  window.history.replaceState({}, document.title, '/chat');
                }
              } catch (error) {
                console.error('Failed to check onboarding status:', error);
                // On error, default to chat
                window.history.replaceState({}, document.title, '/chat');
              }
            }, 500); // Small delay to ensure tokens are available
          } else {
            // No tokens, just clear URL params
            window.history.replaceState({}, document.title, '/chat');
          }
        } catch (error) {
          console.error('❌ Error processing OAuth tokens:', error);
        }
      }
    };
    handleOAuthCallback();
  }, [login, router]);

  // Handle pending chat data from homepage
  React.useEffect(() => {
    const processPendingChatData = async () => {
      const pendingDataStr = sessionStorage.getItem('pendingChatData');
      const pendingVideoBase64 = sessionStorage.getItem('pendingVideoFile');
      const pendingVideoFileName = sessionStorage.getItem('pendingVideoFileName');
      const pendingVideoFileType = sessionStorage.getItem('pendingVideoFileType');

      if (!pendingDataStr) return;

      try {
        const pendingData = JSON.parse(pendingDataStr);

        if (pendingData.message) {
          setPendingMessageFromHomepage(pendingData.message);
          const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: pendingData.message,
            timestamp: new Date(),
          };
          setMessages([userMessage]);
        }

        if (pendingVideoBase64 && pendingVideoFileName && pendingVideoFileType) {
          try {
            const base64Data = pendingVideoBase64.split(',')[1];
            const byteCharacters = atob(base64Data);
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
              byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);
            const blob = new Blob([byteArray], { type: pendingVideoFileType });
            const videoFile = new File([blob], pendingVideoFileName, { type: pendingVideoFileType });

            const videoId = await uploadVideo({
              file: videoFile,
              platform: 'upload'
            });

            if (videoId) {
              setUploadedVideoIds([videoId]);
              setCurrentVideoId(videoId);
              console.log('✅ Video uploaded from homepage:', videoId);
            }
          } catch (videoError) {
            console.error('❌ Failed to upload video from homepage:', videoError);
          }
        }

        sessionStorage.removeItem('pendingChatData');
        sessionStorage.removeItem('pendingVideoFile');
        sessionStorage.removeItem('pendingVideoFileName');
        sessionStorage.removeItem('pendingVideoFileType');
      } catch (error) {
        console.error('❌ Failed to process pending chat data:', error);
        sessionStorage.removeItem('pendingChatData');
        sessionStorage.removeItem('pendingVideoFile');
        sessionStorage.removeItem('pendingVideoFileName');
        sessionStorage.removeItem('pendingVideoFileType');
      }
    };
    processPendingChatData();
  }, [uploadVideo]);

  // Extract video IDs from progress message content
  const extractVideoIdsFromProgressMessage = (content: string): string[] => {
    const videoIdRegex = /\/analysis\/([a-zA-Z0-9_-]+)/g;
    const matches = content.matchAll(videoIdRegex);
    const videoIds: string[] = [];
    for (const match of matches) {
      if (match[1]) videoIds.push(match[1]);
    }
    return videoIds;
  };

  // Refresh progress messages with current video status
  const refreshProgressMessages = async (messages: Message[], videoIds: string[]): Promise<Message[]> => {
    if (videoIds.length === 0) return messages;

    const progressMap = new Map<string, number>();
    const completedSet = new Set<string>();

    // Check status for all videos
    await Promise.all(videoIds.map(async (videoId) => {
      try {
        const [progressResponse, statusResponse] = await Promise.all([
          apiClient.getVideoProgress(videoId).catch(() => ({ success: false })),
          apiClient.getVideoStatus(videoId).catch(() => ({ success: false }))
        ]);

        let progress = 0;
        let isCompleted = false;

        if (statusResponse.success && statusResponse.status === 'completed') {
          progress = 100;
          isCompleted = true;
          completedSet.add(videoId);
        } else if (progressResponse.success && progressResponse.progress !== undefined) {
          progress = progressResponse.progress;
          if (progress >= 100 || progressResponse.stage === 'complete') {
            isCompleted = true;
            completedSet.add(videoId);
          }
        }

        // Check if analysis results exist
        if (!isCompleted) {
          try {
            const resultsResponse = await apiClient.getVideoResults(videoId);
            if (resultsResponse.success && (resultsResponse.analysis?.gemini || resultsResponse.analysis?.bedrock)) {
              progress = 100;
              isCompleted = true;
              completedSet.add(videoId);
            }
          } catch (err) {
            // Ignore errors
          }
        }

        if (isCompleted) {
          progressMap.set(videoId, 100);
        } else if (progress > 0) {
          progressMap.set(videoId, progress);
        }
      } catch (error) {
        console.warn(`Failed to check status for ${videoId}:`, error);
      }
    }));

    // Update progress messages
    return messages.map(msg => {
      // Check if this is a progress message (contains "Processing" or video links)
      if (msg.role === 'assistant' && (msg.content.includes('Processing') || msg.content.includes('/analysis/'))) {
        const messageVideoIds = extractVideoIdsFromProgressMessage(msg.content);
        if (messageVideoIds.length > 0 && messageVideoIds.some(id => videoIds.includes(id))) {
          // This is a progress message, update it
          const uploadedVideos = messageVideoIds.map(videoId => ({
            videoId,
            filename: `Video ${videoId.substring(videoId.length - 8)}`,
            jobId: ''
          }));

          // Try to extract better filenames from content
          const filenameMap = new Map<string, string>();
          const filenameMatches = msg.content.matchAll(/\*\*\[([^\]]+)\]\(\/analysis\/([^\)]+)\)\*\*/g);
          for (const match of filenameMatches) {
            if (match[1] && match[2]) {
              filenameMap.set(match[2], match[1]);
            }
          }

          uploadedVideos.forEach(v => {
            if (filenameMap.has(v.videoId)) {
              v.filename = filenameMap.get(v.videoId)!;
            }
          });

          const updatedContent = generateProgressContent(uploadedVideos, progressMap, completedSet);
          return { ...msg, content: updatedContent };
        }
      }
      return msg;
    });
  };

  // Set up WebSocket tracking for progress messages when conversation is loaded
  const setupProgressTracking = (messages: Message[], conversationId: string, videoIds: string[]) => {
    // Find progress messages
    const progressMessages = messages.filter(msg =>
      msg.role === 'assistant' &&
      (msg.content.includes('Processing') || msg.content.includes('/analysis/'))
    );

    if (progressMessages.length === 0) return;

    const wsClient = getWebSocketClient();
    const progressMap = new Map<string, number>();
    const completedSet = new Set<string>();

    // Extract video info from progress messages
    const videoInfoMap = new Map<string, { filename: string }>();

    progressMessages.forEach(msg => {
      const messageVideoIds = extractVideoIdsFromProgressMessage(msg.content);
      messageVideoIds.forEach(videoId => {
        // Extract filename from message content
        const filenameMatch = msg.content.match(new RegExp(`\\*\\*\\[([^\\]]+)\\]\\(/analysis/${videoId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\)\\*\\*`));
        const filename = filenameMatch ? filenameMatch[1] : `Video ${videoId.substring(videoId.length - 8)}`;
        videoInfoMap.set(videoId, { filename });
        progressMap.set(videoId, 0); // Initialize
      });
    });

    // Check initial status and subscribe to WebSocket for videos still processing
    videoIds.forEach(async (videoId) => {
      try {
        const [progressResponse, statusResponse] = await Promise.all([
          apiClient.getVideoProgress(videoId).catch(() => ({ success: false })),
          apiClient.getVideoStatus(videoId).catch(() => ({ success: false }))
        ]);

        if (statusResponse.success && statusResponse.status === 'completed') {
          progressMap.set(videoId, 100);
          completedSet.add(videoId);
          return; // Skip WebSocket subscription for completed videos
        } else if (progressResponse.success && progressResponse.progress !== undefined) {
          progressMap.set(videoId, progressResponse.progress);
          if (progressResponse.progress >= 100) {
            completedSet.add(videoId);
            return; // Skip WebSocket subscription for completed videos
          }
        }

        // Subscribe to WebSocket updates for videos that are still processing
        wsClient.subscribeToVideo(videoId);
      } catch (error) {
        console.warn(`Failed to check status for ${videoId}:`, error);
      }
    });

    // Create progress handler that updates all progress messages
    const progressHandler = async (data: any) => {
      if (!data.videoId || !videoInfoMap.has(data.videoId)) return;

      if (data.progress !== undefined) {
        progressMap.set(data.videoId, data.progress);

        if (data.progress >= 100 || data.stage === 'complete') {
          completedSet.add(data.videoId);
          progressMap.set(data.videoId, 100);
        }

        // Update all progress messages that contain this video
        setMessages(prev => prev.map(msg => {
          if (msg.role === 'assistant' && (msg.content.includes('Processing') || msg.content.includes('/analysis/'))) {
            const messageVideoIds = extractVideoIdsFromProgressMessage(msg.content);
            if (messageVideoIds.includes(data.videoId)) {
              // Reconstruct video list from message
              const uploadedVideos = messageVideoIds.map(vid => ({
                videoId: vid,
                filename: videoInfoMap.get(vid)?.filename || `Video ${vid.substring(vid.length - 8)}`,
                jobId: ''
              }));

              const updatedContent = generateProgressContent(uploadedVideos, progressMap, completedSet);
              return { ...msg, content: updatedContent };
            }
          }
          return msg;
        }));
      }
    };

    const completionHandler = async (data: any) => {
      if (!data.videoId || !videoInfoMap.has(data.videoId)) return;

      progressMap.set(data.videoId, 100);
      completedSet.add(data.videoId);

      // Update all progress messages
      setMessages(prev => prev.map(msg => {
        if (msg.role === 'assistant' && (msg.content.includes('Processing') || msg.content.includes('/analysis/'))) {
          const messageVideoIds = extractVideoIdsFromProgressMessage(msg.content);
          if (messageVideoIds.includes(data.videoId)) {
            const uploadedVideos = messageVideoIds.map(vid => ({
              videoId: vid,
              filename: videoInfoMap.get(vid)?.filename || `Video ${vid.substring(vid.length - 8)}`,
              jobId: ''
            }));

            const updatedContent = generateProgressContent(uploadedVideos, progressMap, completedSet);
            return { ...msg, content: updatedContent };
          }
        }
        return msg;
      }));
    };

    // Register handlers
    wsClient.on('video:progress', progressHandler);
    wsClient.on('analysis:complete', completionHandler);
  };

  // Load conversation messages
  const loadConversation = async (conversationIdToLoad: string) => {
    if (isLoadingConversation) return;
    setIsLoadingConversation(true);
    console.log('📥 Loading conversation:', conversationIdToLoad);

    try {
      const response = await apiClient.getConversationMessages(conversationIdToLoad);

      if (response.success && response.messages) {
        const loadedMessages: Message[] = response.messages.map((msg: any) => ({
          id: msg.messageId || msg.id || Date.now().toString(),
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.timestamp || msg.createdAt || Date.now())
        }));

        const videoIds = response.conversation?.videoIds || [];

        // Refresh progress messages with current status
        const refreshedMessages = await refreshProgressMessages(loadedMessages, videoIds);

        setMessages(refreshedMessages);
        setConversationId(conversationIdToLoad);

        if (videoIds.length > 0) {
          setUploadedVideoIds(videoIds);
          setCurrentVideoId(videoIds[0]);

          // Set up WebSocket tracking for progress messages
          setupProgressTracking(refreshedMessages, conversationIdToLoad, videoIds);
        } else {
          setUploadedVideoIds([]);
          setCurrentVideoId(null);
        }

        console.log('✅ Loaded', refreshedMessages.length, 'messages');
      }
    } catch (error) {
      console.error('❌ Failed to load conversation:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `❌ Error loading conversation: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      };
      setMessages([errorMessage]);
    } finally {
      setIsLoadingConversation(false);
    }
  };

  // Load more chats (lazy loading)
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
        console.log('✅ Loaded', newChats.length, 'more chats');

        if (newChats.length < 20) {
          setHasMoreChats(false);
        }
      } else {
        setHasMoreChats(false);
      }
    } catch (error) {
      console.error('Failed to load more chats:', error);
    } finally {
      setIsLoadingMoreChats(false);
    }
  };

  // Load chat history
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
        console.log('✅ Loaded chat history:', chats.length, 'conversations');
      }
    } catch (error) {
      console.error('❌ Failed to load chat history:', error);
    }
  }, [user]);

  React.useEffect(() => {
    if (user) {
      loadChatHistory();
    }
  }, [user, loadChatHistory]);

  // Persist conversationId
  React.useEffect(() => {
    if (conversationId) {
      sessionStorage.setItem('currentConversationId', conversationId);
    }
  }, [conversationId]);

  // Handle loading conversation from URL or sessionStorage
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const conversationIdFromUrl = urlParams.get('conversation');
    const savedConversationId = sessionStorage.getItem('currentConversationId');

    if (conversationIdFromUrl && !isLoadingConversation) {
      loadConversation(conversationIdFromUrl);
      window.history.replaceState({}, '', '/chat');
    } else if (savedConversationId && messages.length === 0 && !isLoadingConversation) {
      console.log('🔄 Reloading conversation after navigation:', savedConversationId);
      loadConversation(savedConversationId);
    }
  }, []);

  // Extract videoId from URL
  React.useEffect(() => {
    const videoIdFromUrl = searchParams.get('videoId');
    if (videoIdFromUrl) {
      console.log('📹 Setting video context from URL:', videoIdFromUrl);
      setUploadedVideoIds([videoIdFromUrl]);
      setCurrentVideoId(videoIdFromUrl);
      setIncludeVideoContext(true);
      window.history.replaceState({}, '', '/chat');
    }
  }, [searchParams]);

  // Auto-send pending message
  const autoSendPendingMessage = useCallback(async () => {
    if (pendingMessageFromHomepage && uploadedVideoIds.length > 0 && !isLoading) {
      const messageToSend = pendingMessageFromHomepage;
      setPendingMessageFromHomepage(null);

      setTimeout(async () => {
        if (!messageToSend.trim()) return;

        const userMessage: Message = {
          id: Date.now().toString(),
          role: 'user',
          content: messageToSend.trim(),
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        const assistantMessageId = (Date.now() + 1).toString();
        const assistantMessage: Message = {
          id: assistantMessageId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, assistantMessage]);

        let currentConversationId = conversationId;
        if (!currentConversationId) {
          try {
            const createResponse = await apiClient.createConversation('New Conversation');
            if (createResponse.success && createResponse.conversation) {
              currentConversationId = createResponse.conversation.conversationId;
              setConversationId(currentConversationId);
            }
          } catch (error) {
            console.error('Failed to create conversation:', error);
            setIsLoading(false);
            return;
          }
        }

        try {
          await apiClient.streamChatMessage(
            {
              conversationId: currentConversationId || undefined,
              message: userMessage.content,
              videoIds: uploadedVideoIds,
              useVideoContext: includeVideoContext,
            },
            {
              onChunk: (chunk: string) => {
                setMessages(prev =>
                  prev.map(msg =>
                    msg.id === assistantMessageId
                      ? { ...msg, content: msg.content + chunk }
                      : msg
                  )
                );
              },
              onComplete: async (metadata: any) => {
                setIsLoading(false);
                if (metadata.conversationId && !conversationId) {
                  setConversationId(metadata.conversationId);
                }
                await loadChatHistory();
              },
              onError: (error: Error) => {
                console.error('Stream error:', error);
                setIsLoading(false);
              },
            }
          );
        } catch (error) {
          console.error('Chat error:', error);
          setIsLoading(false);
        }
      }, 1000);
    }
  }, [pendingMessageFromHomepage, uploadedVideoIds, isLoading, conversationId, includeVideoContext, loadChatHistory]);

  React.useEffect(() => {
    autoSendPendingMessage();
  }, [autoSendPendingMessage]);

  // Handle file upload
  const handleFileUpload = (files: File[]) => {
    setUploadFiles(files);
  };

  // Helper function to generate progress message content
  const generateProgressContent = (uploadedVideos: { videoId: string; filename: string; jobId: string }[], progressMap: Map<string, number>, completedSet: Set<string>) => {
    const videoList = uploadedVideos.map(v => {
      const progress = progressMap.get(v.videoId) || 0;
      const isComplete = completedSet.has(v.videoId);
      const statusIcon = isComplete ? '✅' : '⏳';
      const displayProgress = isComplete ? 100 : Math.min(Math.round(progress), 99);
      const statusText = isComplete ? 'Complete' : `${displayProgress}%`;
      return `- **[${v.filename}](/analysis/${v.videoId})**\n  ${statusIcon} ${statusText}`;
    }).join('\n\n');

    const allComplete = uploadedVideos.every(v => completedSet.has(v.videoId));
    const header = allComplete
      ? `🎉 **All Videos Analyzed!**\n\nAll ${uploadedVideos.length} video${uploadedVideos.length > 1 ? 's have' : ' has'} been processed.`
      : `⏳ **Processing ${uploadedVideos.length} Video${uploadedVideos.length > 1 ? 's' : ''}...**`;

    return `${header}\n\n${videoList}`;
  };

  // Handle video upload (files or URL)
  const processVideoUpload = async (
    uploadPromise: Promise<any>,
    userMessageContent: string,
    videoSource: 'file' | 'url',
    filenames: string[] = []
  ) => {
    setIsUploading(true);
    setShowUpload(false);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userMessageContent,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    // Create optimistic progress state (will be updated once upload completes)
    const optimisticVideoIds: string[] = [];
    const progressMap = new Map<string, number>();
    const completedSet = new Set<string>();

    // Create temporary progress message (will be updated with real video IDs)
    const tempConfirmMessageId = `progress-temp-${Date.now()}`;

    // Start animated progress from 0% to 10% over 10 seconds
    let uploadProgress = 0;
    const uploadStartTime = Date.now();
    const uploadDuration = 10000; // 10 seconds

    const updateUploadProgress = () => {
      const elapsed = Date.now() - uploadStartTime;
      uploadProgress = Math.min((elapsed / uploadDuration) * 10, 10); // 0% to 10% over 10 seconds

      // Update temp message with animated progress
      const tempProgressContent = `⏳ **Uploading video${filenames.length > 1 ? 's' : ''}...**\n\n${filenames.map(f => `- **${f}**\n  ⏳ ${Math.round(uploadProgress)}%`).join('\n\n')}`;
      setMessages(prev => prev.map(msg =>
        msg.id === tempConfirmMessageId
          ? { ...msg, content: tempProgressContent }
          : msg
      ));
    };

    // Initial temp message
    const tempProgressMessage: Message = {
      id: tempConfirmMessageId,
      role: 'assistant',
      content: `⏳ **Uploading video${filenames.length > 1 ? 's' : ''}...**\n\n${filenames.map(f => `- **${f}**\n  ⏳ 0%`).join('\n\n')}`,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, tempProgressMessage]);

    // Start progress animation (update every 100ms for smooth animation)
    const progressInterval = setInterval(updateUploadProgress, 100);

    // Cleanup function to clear interval
    let intervalCleared = false;
    const clearProgressInterval = () => {
      if (!intervalCleared) {
        clearInterval(progressInterval);
        intervalCleared = true;
      }
    };

    try {
      const uploadResponse = await uploadPromise;

      // Clear progress animation when upload completes
      clearProgressInterval();

      if (!uploadResponse.success) {
        throw new Error(uploadResponse.message || 'Upload failed');
      }

      console.log(`✅ Upload response:`, uploadResponse);

      // Handle both file uploads (results array) and URL uploads (single object)
      let uploadedVideos: { videoId: string; filename: string; jobId: string }[] = [];

      if (uploadResponse.results && Array.isArray(uploadResponse.results)) {
        // File upload: multiple results
        uploadedVideos = uploadResponse.results.filter((r: any) => r.videoId).map((r: any, index: number) => ({
          videoId: r.videoId,
          filename: filenames[index] || `Video ${r.videoId.substring(r.videoId.length - 8)}`,
          jobId: r.jobId || ''
        }));
      } else if (uploadResponse.videoId) {
        // URL upload: single video
        uploadedVideos = [{
          videoId: uploadResponse.videoId,
          filename: filenames[0] || `Video ${uploadResponse.videoId.substring(uploadResponse.videoId.length - 8)}`,
          jobId: uploadResponse.jobId || ''
        }];
      }

      uploadedVideos.forEach((v: any) => {
        setUploadedVideoIds(prev => [...prev, v.videoId]);
        optimisticVideoIds.push(v.videoId);
        progressMap.set(v.videoId, 10); // Upload complete, set to 10%
      });

      if (uploadedVideos.length > 0) {
        setCurrentVideoId(uploadedVideos[0].videoId);
      }

      let currentConversationId = conversationId;
      if (!currentConversationId) {
        try {
          const title = uploadedVideos.length === 1 ? `Video: ${uploadedVideos[0].filename}` : `Multi-Video Chat (${uploadedVideos.length} videos)`;
          const createResponse = await apiClient.createConversation(title, userMessageContent, uploadedVideos.map((v: any) => v.videoId));

          if (createResponse.success && createResponse.conversation) {
            currentConversationId = createResponse.conversation.conversationId;
            setConversationId(currentConversationId);
            await loadChatHistory();
          }
        } catch (error) {
          console.error('Failed to create conversation:', error);
        }
      }

      // Remove temp message and replace with real progress message (10% - upload complete)
      clearProgressInterval(); // Stop the animation
      const confirmMessageId = currentConversationId
        ? `progress-${currentConversationId}-${uploadedVideos.map((v: any) => v.videoId).join('-')}`
        : `progress-${Date.now()}`;

      // Update progress to 10% (upload complete)
      const confirmMessage: Message = {
        id: confirmMessageId,
        role: 'assistant',
        content: generateProgressContent(uploadedVideos, progressMap, completedSet),
        timestamp: new Date(),
      };

      // Remove temp message and add real one
      setMessages(prev => {
        const filtered = prev.filter(msg => msg.id !== tempConfirmMessageId);
        return [...filtered, confirmMessage];
      });

      // ✅ Persist the initial processing message so it doesn't vanish on refresh
      if (currentConversationId) {
        apiClient.saveMessage({
          conversationId: currentConversationId,
          role: 'assistant',
          content: generateProgressContent(uploadedVideos, progressMap, completedSet),
          videoIds: uploadedVideos.map((v: any) => v.videoId)
        }).catch(err => console.error('Failed to save initial processing message:', err));
      }

      const wsClient = getWebSocketClient();

      const handleAnalysisCompletion = async () => {
        if (hasSavedCompletionRef.current) return;

        const allComplete = uploadedVideos.every((v: any) => completedSet.has(v.videoId));
        if (!allComplete) return;

        hasSavedCompletionRef.current = true;
        setIsUploading(false);

        console.log('🏁 Analysis complete (via handler). Saving message...', { currentConversationId });

        const finalContent = generateProgressContent(uploadedVideos, progressMap, completedSet);

        // Update UI one last time
        setMessages(prev => prev.map(msg =>
          msg.id === confirmMessageId ? { ...msg, content: finalContent } : msg
        ));

        // Persist the completion message
        if (currentConversationId) {
          try {
            const res = await apiClient.saveMessage({
              conversationId: currentConversationId,
              role: 'assistant',
              content: finalContent,
              videoIds: uploadedVideos.map((v: any) => v.videoId)
            });
            console.log('✅ Message saved:', res);
            loadChatHistory();
          } catch (err) {
            console.error('❌ Save failed:', err);
            hasSavedCompletion.current = false; // Allow retry on error?
          }
        } else {
          console.warn('⚠️ No conversation ID, cannot save completion message');
          loadChatHistory();
        }

        wsClient.off('video:progress', progressHandler);
        wsClient.off('analysis:complete', completionHandler);
      };

      const progressHandler = async (data: any) => {
        if (data.videoId && progressMap.has(data.videoId) && data.progress !== undefined) {
          progressMap.set(data.videoId, data.progress);

          if (data.progress >= 100 || data.stage === 'complete') {
            completedSet.add(data.videoId);
            progressMap.set(data.videoId, 100); // Ensure 100%
          }

          setMessages(prev => prev.map(msg =>
            msg.id === confirmMessageId ? { ...msg, content: generateProgressContent(uploadedVideos, progressMap, completedSet) } : msg
          ));

          if (data.progress >= 100 || data.stage === 'complete') {
            await handleAnalysisCompletion();
          }
        }
      };

      const completionHandler = async (data: any) => {
        const videoId = data.videoId;
        if (videoId && progressMap.has(videoId)) {
          progressMap.set(videoId, 100);
          completedSet.add(videoId);
          await handleAnalysisCompletion();
        }
      };

      wsClient.on('video:progress', progressHandler);
      wsClient.on('analysis:complete', completionHandler);

      uploadedVideos.forEach(async (v: { videoId: string; filename: string; jobId: string }) => {
        wsClient.subscribeToVideo(v.videoId);
        try {
          // Check both progress and status to handle completed videos
          const [progressResponse, statusResponse] = await Promise.all([
            apiClient.getVideoProgress(v.videoId),
            apiClient.getVideoStatus(v.videoId).catch(() => ({ success: false }))
          ]);

          let progress = 0;
          let isCompleted = false;

          // If status is completed, mark as complete immediately
          if (statusResponse.success && statusResponse.status === 'completed') {
            progress = 100;
            isCompleted = true;
            completedSet.add(v.videoId);
          } else if (progressResponse.success && progressResponse.progress !== undefined) {
            progress = progressResponse.progress;
            // Also check if progress is 100% or status indicates completion
            if (progress >= 100 || progressResponse.stage === 'complete') {
              isCompleted = true;
              completedSet.add(v.videoId);
            }
          }

          // Check if analysis results exist (video might be completed even if status says processing)
          if (!isCompleted) {
            try {
              const resultsResponse = await apiClient.getVideoResults(v.videoId);
              if (resultsResponse.success && (resultsResponse.analysis?.gemini || resultsResponse.analysis?.bedrock)) {
                progress = 100;
                isCompleted = true;
                completedSet.add(v.videoId);
              }
            } catch (err) {
              // Ignore errors checking results
            }
          }

          if (progress > 0 || isCompleted) {
            progressMap.set(v.videoId, progress);
            setMessages(prev => prev.map(msg =>
              msg.id === confirmMessageId ? { ...msg, content: generateProgressContent(uploadedVideos, progressMap, completedSet) } : msg
            ));

            // If completed, trigger completion handler
            if (isCompleted) {
              await handleAnalysisCompletion();
            }
          }
        } catch (error) {
          console.warn(`Failed to fetch initial progress for ${v.videoId}:`, error);
        }
      });

      setUploadFiles([]);
    } catch (error: any) {
      console.error("Upload failed", error);

      // Clear progress animation and remove temp progress message on error
      clearProgressInterval();
      setMessages(prev => prev.filter(msg => msg.id !== tempConfirmMessageId));

      if (error?.code === 'VIDEO_LIMIT_EXCEEDED' || error?.message?.includes('video upload limit')) {
        const current = error?.current || 99;
        const limit = error?.limit || 10;
        setLimitError({ current, limit });
        setShowLimitModal(true);
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `❌ Sorry, the upload failed: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleStartUpload = async () => {
    if (uploadFiles.length === 0 || isUploading) return;
    const uploadMessageContent = `📎 Uploading ${uploadFiles.length} video${uploadFiles.length > 1 ? 's' : ''}: ${uploadFiles.map(f => f.name).join(', ')}`;
    const filenames = uploadFiles.map(f => f.name);
    await processVideoUpload(apiClient.uploadMultipleVideoFiles(uploadFiles), uploadMessageContent, 'file', filenames);
  };

  // Extract YouTube video ID from URL for better filename
  const extractYouTubeVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }
    return null;
  };

  const handleUrlUpload = async (urls: string[]) => {
    if (!urls || urls.length === 0 || isUploading) return;

    // Extract better filenames for YouTube URLs
    const filenames = urls.map(url => {
      const youtubeVideoId = extractYouTubeVideoId(url);
      if (youtubeVideoId) {
        return `YouTube Video (${youtubeVideoId.substring(0, 8)}...)`;
      } else {
        return url.split('/').pop()?.split('?')[0] || 'video_from_url';
      }
    });

    const uploadMessageContent = urls.length > 1
      ? `🔗 Uploading ${urls.length} videos from URLs:\n${urls.map((url, idx) => `${idx + 1}. ${url}`).join('\n')}`
      : `🔗 Uploading video from URL: ${urls[0]}`;

    // Create a promise that uploads all URLs in parallel and combines results
    const uploadAllUrls = async () => {
      const uploadPromises = urls.map(url => apiClient.uploadVideo(url));
      const responses = await Promise.allSettled(uploadPromises);

      // Separate successful and failed uploads
      const successful: any[] = [];
      const failed: any[] = [];

      responses.forEach((result, idx) => {
        if (result.status === 'fulfilled' && result.value.success && result.value.videoId) {
          successful.push({
            videoId: result.value.videoId,
            jobId: result.value.jobId || '',
            filename: filenames[idx] || `video_${idx + 1}`
          });
        } else {
          // Capture error details from failed uploads
          const error = result.status === 'fulfilled' ? result.value : result.reason;
          failed.push({
            error: error?.error || error?.code || 'Upload failed',
            message: error?.message || error?.error || 'Upload failed',
            code: error?.code || error?.error,
            current: error?.current,
            limit: error?.limit,
            upgradeRequired: error?.upgradeRequired
          });
        }
      });

      // If any upload failed with VIDEO_LIMIT_EXCEEDED, throw it so it can be caught by error handler
      const limitError = failed.find(f => f.code === 'VIDEO_LIMIT_EXCEEDED' || f.error === 'VIDEO_LIMIT_EXCEEDED');
      if (limitError && successful.length === 0) {
        throw {
          code: 'VIDEO_LIMIT_EXCEEDED',
          message: limitError.message,
          current: limitError.current,
          limit: limitError.limit,
          upgradeRequired: limitError.upgradeRequired
        };
      }

      return {
        success: successful.length > 0,
        results: successful,
        message: successful.length === urls.length
          ? 'All uploads successful'
          : `Only ${successful.length} of ${urls.length} uploads succeeded${failed.length > 0 ? `. ${failed[0].message || 'Some uploads failed'}` : ''}`,
        totalFiles: urls.length,
        successfulUploads: successful.length,
        failedUploads: failed.length,
        errors: failed
      };
    };

    await processVideoUpload(uploadAllUrls(), uploadMessageContent, 'url', filenames);
  };

  // Handle send message
  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setIsStreaming(false); // Reset streaming state

    const assistantMessageId = (Date.now() + 1).toString();

    let currentConversationId = conversationId;
    if (!currentConversationId) {
      try {
        const createResponse = await apiClient.createConversation('New Conversation');
        if (createResponse.success && createResponse.conversation) {
          currentConversationId = createResponse.conversation.conversationId;
          setConversationId(currentConversationId);
        }
      } catch (error) {
        console.error('Failed to create conversation:', error);
        setIsLoading(false);
        return;
      }
    }

    try {
      let videoIdsToSend: string[] | undefined = undefined;
      if (uploadedVideoIds.length > 0) {
        videoIdsToSend = uploadedVideoIds;
      }

      await apiClient.streamChatMessage(
        {
          conversationId: currentConversationId || undefined,
          message: userMessage.content,
          videoIds: videoIdsToSend,
          useVideoContext: includeVideoContext,
        },
        {
          onChunk: (chunk: string) => {
            // On first chunk, create assistant message and start streaming
            setMessages(prev => {
              const existingMessage = prev.find(msg => msg.id === assistantMessageId);
              if (!existingMessage) {
                // First chunk - create the message
                setIsStreaming(true);
                return [...prev, {
                  id: assistantMessageId,
                  role: 'assistant' as const,
                  content: chunk,
                  timestamp: new Date(),
                }];
              }
              // Subsequent chunks - append to existing message
              return prev.map(msg =>
                msg.id === assistantMessageId
                  ? { ...msg, content: msg.content + chunk }
                  : msg
              );
            });
          },
          onComplete: async (metadata: any) => {
            setIsLoading(false);
            setIsStreaming(false);
            if (metadata.conversationId && !conversationId) {
              setConversationId(metadata.conversationId);
            }
            await loadChatHistory();
          },
          onError: (error: Error) => {
            console.error('Stream error:', error);
            setMessages(prev => {
              const existingMessage = prev.find(msg => msg.id === assistantMessageId);
              if (!existingMessage) {
                return [...prev, {
                  id: assistantMessageId,
                  role: 'assistant' as const,
                  content: 'Sorry, something went wrong. Please try again.',
                  timestamp: new Date(),
                }];
              }
              return prev.map(msg =>
                msg.id === assistantMessageId
                  ? { ...msg, content: 'Sorry, something went wrong. Please try again.' }
                  : msg
              );
            });
            setIsLoading(false);
            setIsStreaming(false);
          },
        }
      );
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev =>
        prev.map(msg =>
          msg.id === assistantMessageId
            ? { ...msg, content: `Sorry, something went wrong. Please try again.` }
            : msg
        )
      );
      setIsLoading(false);
    }
  };

  // Handle suggestion click - only set input value, don't send
  const handleSuggestionClick = (prompt: string) => {
    if (setInputValueRef.current) {
      setInputValueRef.current(prompt);
    }
  };

  // Handle new chat
  const handleNewChat = () => {
    setMessages([]);
    setConversationId(null);
    setUploadedVideoIds([]);
    setCurrentVideoId(null);
    sessionStorage.removeItem('currentConversationId');
    window.history.replaceState({}, '', '/chat');
  };

  // Force dark background
  React.useEffect(() => {
    document.body.style.backgroundColor = '#000000';
    document.documentElement.style.backgroundColor = '#000000';
    return () => {
      document.body.style.backgroundColor = '';
      document.documentElement.style.backgroundColor = '';
    };
  }, []);

  // Mobile Layout
  if (isMobile) {
    return (
      <>
        <MobileChatLayout
          messages={messages}
          isLoading={isLoading}
          isStreaming={isStreaming}
          chatHistory={chatHistory.map(c => ({ ...c, date: c.date || new Date().toLocaleDateString() }))}
          conversationId={conversationId}
          user={user}
          tier={user?.tier}
          onSendMessage={handleSend}
          onNewChat={handleNewChat}
          onSelectConversation={loadConversation}
          onDeleteConversation={(id) => console.log('Delete', id)}
          onRenameConversation={(id, title) => console.log('Rename', id, title)}
          onLogout={logout}
          onOpenSettings={(section) => {
            setSettingsSection(section || 'appearance');
            setIsSettingsOpen(true);
          }}
          messagesEndRef={messagesEndRef as React.RefObject<HTMLDivElement>}
        />
        
        {/* Settings Modal for Mobile */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          initialSection={settingsSection}
        />
      </>
    );
  }

  // Desktop Layout
  return (
    <div className="flex h-screen bg-black text-[#E3E3E3] overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        relative h-full transition-all duration-300 ease-in-out shrink-0 border-r border-[#1a1a1a]
        ${isSidebarOpen ? 'w-[260px]' : 'w-[68px]'}
      `}>
        <HelixarSidebar
          chatHistory={chatHistory.map(c => ({ ...c, date: c.date || new Date().toLocaleDateString() }))}
          currentId={conversationId}
          onSelect={loadConversation}
          onNewChat={handleNewChat}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isCollapsed={!isSidebarOpen}
          onDelete={(id) => console.log('Delete', id)} // Placeholder
          onRename={(id, title) => console.log('Rename', id, title)} // Placeholder
          onOpenDashboard={() => router.push('/dashboard')}
          onOpenProjects={() => router.push('/projects')}
          onOpenHistory={() => router.push('/dashboard/history')}
          onOpenSettings={(section: any) => {
            setSettingsSection(section || 'appearance');
            setIsSettingsOpen(true);
          }}
          onOpenVoice={() => console.log('Voice feature coming soon')}
          onLogout={logout}
          tier={user?.tier}
          onUpgrade={() => router.push('/pricing')}
          userName={user?.name}
          userEmail={user?.email}
        />
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative h-full bg-black">
        {/* Top Header */}
        <header className="absolute top-0 left-0 right-0 z-20 flex h-14 items-center justify-between px-6 bg-transparent pointer-events-none">
          {/* Left spacer for now */}
          <div className="flex items-center pointer-events-auto">
            {!isSidebarOpen && <div className="w-4" />}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={handleNewChat}
              className="px-3 py-1.5 rounded-lg bg-[#1A1A1A] hover:bg-[#2A2A2D] text-white border border-[#333] font-medium text-[13px] transition-colors flex items-center gap-2"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              New Chat
            </button>
            <button className="p-2 text-[#555] hover:text-white transition-colors"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg></button>
            <button 
              className="px-3 py-1.5 rounded-lg text-[#555] text-[13px] cursor-not-allowed flex items-center gap-2 hover:bg-white/5 transition-colors"
              title="Coming soon"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
              Share
              <span className="text-[9px] text-[#555] bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                Soon
              </span>
            </button>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-black">
          {isLoadingConversation ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-4">
                <IconLoader2 className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
                <p className="text-neutral-400">Loading conversation...</p>
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full px-4 text-center max-w-2xl w-full animate-scale-in pb-20 mx-auto">
              <div className="mb-6">
                <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Helixar</h1>
                <p className="text-gray-500 text-lg">Your creative intelligence engine.</p>
              </div>
              <HelixarChatInput
                onSend={handleSend}
                disabled={isLoading}
                centered
                onOpenUpload={() => setShowUpload(true)}
              />
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6 md:py-8 space-y-4 sm:space-y-6">
              {messages.map((message) => (
                <HelixarChatMessage key={message.id} message={message} />
              ))}
              {isLoading && !isStreaming && <ThinkingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area - Always show */}
        {/* Input Area - Only show when there are messages */}
        {messages.length > 0 && (
          <div className="p-4 bg-black">
            <HelixarChatInput
              onSend={handleSend}
              disabled={isLoading}
              centered={false}
              onOpenUpload={() => setShowUpload(true)}
            />
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6"
          onClick={() => setShowUpload(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-neutral-900 rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 max-w-2xl w-full border border-neutral-800 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Attach Video</h2>
              <button
                onClick={() => {
                  setShowUpload(false);
                  setUploadFiles([]);
                }}
                className="text-neutral-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="max-w-4xl mx-auto w-full">
              <UploadOptions
                onFileSelect={handleFileUpload}
                onUrlSubmit={handleUrlUpload}
              />
            </div>

            {uploadFiles.length > 0 && (
              <button
                onClick={handleStartUpload}
                disabled={isUploading}
                className={cn(
                  "w-full px-8 py-3 rounded-lg font-medium text-white shadow-lg transition-all flex items-center justify-center gap-2",
                  isUploading
                    ? "bg-neutral-800 cursor-not-allowed"
                    : "bg-gradient-to-r from-blue-600 to-violet-600 hover:shadow-blue-500/25"
                )}
              >
                {isUploading ? (
                  <>
                    <IconLoader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Start Analysis'
                )}
              </button>
            )}
          </motion.div>
        </motion.div>
      )}

      {/* Upload Limit Modal */}
      <AccessibleModal
        isOpen={showLimitModal}
        onClose={() => {
          setShowLimitModal(false);
          setLimitError(null);
        }}
        title="Upload Limit Reached"
        description="You have reached your video upload limit"
        size="md"
      >
        <div className="space-y-4">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
              <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <p className="text-lg font-medium text-gray-900 mb-2">
              You've reached your video upload limit
            </p>
            <p className="text-sm text-gray-600 mb-4">
              You have uploaded <span className="font-semibold text-gray-900">{limitError?.current || 0}</span> out of <span className="font-semibold text-gray-900">{limitError?.limit || 10}</span> videos allowed on the free plan.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm font-semibold text-blue-900 mb-2">Upgrade to Pro to get:</p>
            <ul className="space-y-1 text-sm text-blue-800">
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Unlimited video uploads
              </li>
              <li className="flex items-center gap-2">
                <svg className="h-4 w-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Priority processing
              </li>
            </ul>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setShowLimitModal(false);
                setLimitError(null);
              }}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Maybe Later
            </button>
            <button
              onClick={() => {
                router.push('/pricing');
                setShowLimitModal(false);
                setLimitError(null);
              }}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-lg hover:shadow-lg transition-all font-medium"
            >
              Upgrade to Pro
            </button>
          </div>
        </div>
      </AccessibleModal>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        initialSection={settingsSection}
        user={user}
        onSavePreferences={async (prefs) => {
          console.log('Saving preferences:', prefs);
          // TODO: Implement API call to save preferences
          await new Promise(resolve => setTimeout(resolve, 1000));
          setIsSettingsOpen(false);
        }}
      />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div className='flex h-screen items-center justify-center bg-black text-white'><IconLoader2 className='w-8 h-8 animate-spin' /></div>}>
      <ChatPageContent />
    </Suspense>
  );
}
