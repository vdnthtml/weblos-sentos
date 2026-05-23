'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Loader2, CheckCircle2 } from 'lucide-react';
import { SocialConnection } from '@/app/onboarding/page';

interface ChatOnboardingProps {
  connections: SocialConnection[];
  onConnect: (platform: 'twitter' | 'linkedin' | 'youtube', data: any) => void;
  onContinue: (dna?: any) => void;
  existingDna?: any; // Pass existing DNA to avoid regeneration
}

interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: Date;
}

  // Helper: Get headers for API requests (cookies handle auth)
  const getAuthHeaders = () => {
    return { 'Content-Type': 'application/json' };
  };

export function ChatOnboarding({ connections, onConnect, onContinue, existingDna }: ChatOnboardingProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState<'twitter' | 'linkedin' | 'youtube' | 'complete' | null>(null);
  const [showingDnaFor, setShowingDnaFor] = useState<string | null>(null);
  const [currentPlatformDna, setCurrentPlatformDna] = useState<any>(null);
  const [isEditingDna, setIsEditingDna] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState<{visible: boolean; progress: number; message: string}>({
    visible: false,
    progress: 0,
    message: ''
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const messageIdCounter = useRef(0);
  const progressPollInterval = useRef<any>(null);

  // Helper to generate unique message IDs
  const getUniqueMessageId = () => {
    messageIdCounter.current += 1;
    return `msg-${Date.now()}-${messageIdCounter.current}`;
  };

  const isTwitterConnected = connections.find(c => c.platform === 'twitter')?.connected;
  const isLinkedinConnected = connections.find(c => c.platform === 'linkedin')?.connected;
  const isYoutubeConnected = connections.find(c => c.platform === 'youtube')?.connected;

  // ✅ MOVED: Helper to format DNA - must be defined before useEffect
  const formatDnaMessage = (dna: any): string => {
    if (!dna) return '🧬 No Creative DNA found. Please try again.';
    
    let message = `🧬 **Your Creative DNA**\n\n`;
    
    // Handle per-platform DNA structure
    if (dna.platforms) {
      // Add overall summary if available and not undefined
      if (dna.overallSummary && dna.overallSummary !== 'undefined' && dna.overallSummary.trim()) {
        message += `${dna.overallSummary}\n\n`;
        message += `---\n\n`;
      }
      
      // Format each platform separately
      Object.entries(dna.platforms).forEach(([platformName, platformData]: [string, any]) => {
        if (!platformData) return;
        
        const emoji = platformName === 'twitter' ? '🐦' : platformName === 'youtube' ? '📺' : '💼';
        const username = platformData.username || platformName;
        message += `${emoji} **${platformName.toUpperCase()}: ${username}**\n\n`;
        
        // Writing Style
        if (platformData.writingStyle) {
          message += `📝 **Writing Style**\n${platformData.writingStyle}\n\n`;
        }
        
        // Content Themes - handle various formats
        if (platformData.contentThemes) {
          message += `🎯 **Content Themes**\n`;
          if (Array.isArray(platformData.contentThemes) && platformData.contentThemes.length > 0) {
            platformData.contentThemes.slice(0, 5).forEach((theme: any, i: number) => {
              const themeName = typeof theme === 'string' ? theme : (theme.theme || theme.name || 'Theme');
              const percentage = typeof theme === 'object' ? (theme.percentage || 0) : 0;
              message += `${i + 1}. ${themeName}${percentage ? ` (${percentage}%)` : ''}\n`;
            });
            message += `\n`;
          } else if (typeof platformData.contentThemes === 'object') {
            Object.entries(platformData.contentThemes).slice(0, 5).forEach(([theme, data]: [string, any], i) => {
              const percentage = typeof data === 'object' ? (data.percentage || 0) : 0;
              message += `${i + 1}. ${theme}${percentage ? ` (${percentage}%)` : ''}\n`;
            });
            message += `\n`;
          }
        }
        
        // Voice/Tone - only show if we have actual content
        if (platformData.voice?.description && platformData.voice.description !== 'undefined' && platformData.voice.description.trim()) {
          message += `🎭 **Voice & Tone**\n${platformData.voice.description}\n\n`;
        }
        
        // Signature Moves
        if (platformData.signatureMoves && Array.isArray(platformData.signatureMoves) && platformData.signatureMoves.length > 0) {
          message += `✨ **Signature Moves**\n`;
          platformData.signatureMoves.slice(0, 3).forEach((move: any) => {
            const pattern = typeof move === 'string' ? move : (move.pattern || move.name || '');
            if (pattern) {
              message += `• ${pattern}\n`;
            }
          });
          message += `\n`;
        }
        
        message += `---\n\n`;
      });
    } else {
      // Fallback for old/flat format
      if (dna.writingStyle) {
        message += `📝 **Your Writing Style**\n${dna.writingStyle}\n\n`;
      }
      
      if (dna.contentThemes) {
        message += `🎯 **Your Content Themes**\n`;
        const themes = Array.isArray(dna.contentThemes) ? dna.contentThemes : [];
        themes.slice(0, 5).forEach((theme: any, i: number) => {
          const themeName = typeof theme === 'string' ? theme : (theme.theme || theme.name || 'Theme');
          const percentage = typeof theme === 'object' ? (theme.percentage || 0) : 0;
          message += `${i + 1}. ${themeName}${percentage ? ` (${percentage}%)` : ''}\n`;
        });
        message += `\n`;
      }
      
      if (dna.voice?.description) {
        message += `🎭 **Voice & Tone**\n${dna.voice.description}\n\n`;
      }
    }
    
    message += `💬 This becomes my foundation for coaching you. When you upload videos, I'll analyze them through the lens of YOUR voice, YOUR audience, YOUR goals.`;
    return message;
  };

  // Initialize conversation - check existing connections first
  useEffect(() => {
    // Only initialize if we haven't already (messages.length === 0)
    if (messages.length > 0) return;
    
    // Debug: Log connection state
    console.log('🔍 ChatOnboarding initializing with connections:', {
      youtube: isYoutubeConnected,
      twitter: isTwitterConnected,
      linkedin: isLinkedinConnected,
      rawConnections: connections.map(c => ({ platform: c.platform, connected: c.connected })),
      existingDna: !!existingDna
    });
    
    // ✅ FAST PATH: If DNA already exists, show it immediately
    if (existingDna && (isTwitterConnected || isYoutubeConnected)) {
      console.log('✅ DNA already exists! Showing directly without regeneration.');
      setCurrentStep('complete');
      
      const welcomeMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "Welcome back! I found your existing Creative DNA. Here it is:",
        timestamp: new Date()
      };
      
      const dnaMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: formatDnaMessage(existingDna),
        timestamp: new Date()
      };
      
      const continueMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "✅ Your Creative DNA is ready! Taking you to your dashboard...",
        timestamp: new Date()
      };
      
      setMessages([welcomeMessage, dnaMessage, continueMessage]);
      
      // Navigate to next step after a brief delay
      setTimeout(() => {
        onContinue(existingDna);
      }, 3000);
      return;
    }
    
    // Check which platforms are already connected
    if (isTwitterConnected && isYoutubeConnected) {
      // Both connected, go straight to completion
      setCurrentStep('complete');
      const welcomeMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "Great! I see you've already connected your accounts. Let me analyze your creative DNA...",
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
      setTimeout(() => {
        completeOnboarding();
      }, 1000);
    } else if (isTwitterConnected && !isYoutubeConnected) {
      // Twitter done, ask for YouTube
      setCurrentStep('youtube');
      const welcomeMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "Great! I see you've connected Twitter. Now, what's your YouTube channel ID or @handle?",
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    } else if (isYoutubeConnected && !isTwitterConnected) {
      // YouTube done, ask for Twitter
      setCurrentStep('twitter');
      const welcomeMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "Great! I see you've connected YouTube. Now, what's your X/Twitter username?",
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    } else {
      // Nothing connected, START WITH YOUTUBE for optimal parallel processing
      // While Step Functions analyze YouTube videos, user connects other platforms
      const welcomeMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "Hey! I'm Helixar. I'll create your Creative DNA by analyzing your social media.\n\nLet's start with YouTube - I'll analyze your videos while you connect your other accounts.\n\n📺 What's your YouTube channel ID or @handle?",
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
      setCurrentStep('youtube'); // Start with YouTube for parallel analysis
    }
    
    // Focus input after a moment
    setTimeout(() => {
      inputRef.current?.focus();
    }, 500);
  }, [isTwitterConnected, isYoutubeConnected, connections]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Start polling DNA status after YouTube connection
  const startDnaStatusPolling = () => {
    // Clear any existing interval
    if (progressPollInterval.current) {
      clearInterval(progressPollInterval.current);
    }

    // Show progress indicator
    setAnalysisProgress({ visible: true, progress: 0, message: 'Starting analysis...' });

    // Poll every 2 seconds
    progressPollInterval.current = setInterval(async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
        const response = await fetch(`${API_URL}/api/personalization/dna-status`, {
          credentials: 'include',
          headers: getAuthHeaders()
        });

        if (response.ok) {
          const data = await response.json();
          setAnalysisProgress({
            visible: true,
            progress: data.progress || 0,
            message: data.message || 'Analyzing...'
          });

          // If DNA is ready, stop polling and generate final DNA
          if (data.ready) {
            clearInterval(progressPollInterval.current);
            progressPollInterval.current = null;
            setAnalysisProgress({ visible: false, progress: 100, message: '' });
            
            // Add completion message
            const completeMessage: Message = {
              id: getUniqueMessageId(),
              role: 'assistant',
              content: '✅ Video analysis complete! Your Creative DNA is ready.',
              timestamp: new Date()
            };
            setMessages(prev => [...prev, completeMessage]);
          }
        }
      } catch (error) {
        console.error('Failed to check DNA status:', error);
      }
    }, 2000);
  };

  // Stop polling when component unmounts
  useEffect(() => {
    return () => {
      if (progressPollInterval.current) {
        clearInterval(progressPollInterval.current);
      }
    };
  }, []);

  // Generate DNA for a single platform and show it
  const generatePlatformDna = async (platform: string) => {
    setIsLoading(true);
    
    // Add analyzing message
    const analyzingMessage: Message = {
      id: getUniqueMessageId(),
      role: 'assistant',
      content: `Analyzing your ${platform} content...`,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, analyzingMessage]);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      
      // Get the connection data for this platform
      const platformConnection = connections.find(c => c.platform === platform);
      if (!platformConnection) {
        throw new Error('Platform connection not found');
      }

      // Generate DNA for just this platform (skip Step Function wait for fast response)
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
      
      let response: Response;
      try {
        response = await fetch(`${API_URL}/api/personalization/generate-dna`, {
          signal: controller.signal,
          method: 'POST',
          headers: getAuthHeaders(),
          credentials: 'include',
          body: JSON.stringify({ 
            connections: [platformConnection],
            skipStepFunctionWait: true // ✅ Skip waiting for Step Functions - per-platform DNA should be fast
          })
        });
        clearTimeout(timeoutId);
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        if (fetchError.name === 'AbortError') {
          throw new Error('DNA generation timed out. Please try again.');
        }
        throw fetchError;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Failed to generate DNA' }));
        throw new Error(errorData.message || 'Failed to generate DNA');
      }

      const data = await response.json();
      const platformDna = data.dna?.platforms?.[platform];

      if (!platformDna) {
        throw new Error('No DNA generated for this platform');
      }

      // Store the DNA
      setCurrentPlatformDna(platformDna);
      setShowingDnaFor(platform);

      // Show success message with DNA preview
      const dnaMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: platform === 'youtube' 
          ? "Here's an initial look at your YouTube channel. I'll add deep video analysis to your final DNA!"
          : `Here's what I learned about your ${platform} presence:`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, dnaMessage]);

    } catch (error: any) {
      console.error('DNA generation error:', error);
      // If DNA generation fails, just move to next step
      const errorMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: `I'll analyze your ${platform} content later. Let's continue!`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setTimeout(() => moveToNextStep(platform as any), 1000);
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinueAfterDna = () => {
    if (showingDnaFor) {
      const platform = showingDnaFor as 'twitter' | 'linkedin' | 'youtube';
      
      // Save edited DNA if user made changes
      if (currentPlatformDna && isEditingDna) {
        // Update the connection data with edited DNA
        const platformConnection = connections.find(c => c.platform === platform);
        if (platformConnection) {
          // Store edited DNA in connection data for final DNA generation
          onConnect(platform, {
            ...platformConnection,
            editedDna: currentPlatformDna
          });
        }
      }
      
      // Clear DNA display state
      setShowingDnaFor(null);
      setCurrentPlatformDna(null);
      setIsEditingDna(false);
      
      // Move to next step WITHOUT screen switching - just update the chat
      moveToNextStep(platform);
    }
  };

  const handleEditDna = () => {
    setIsEditingDna(true);
  };

  const handleSaveDnaEdit = () => {
    setIsEditingDna(false);
    // DNA is already updated in currentPlatformDna state
    // Store edited DNA in connection data for final DNA generation
    if (showingDnaFor && currentPlatformDna) {
      const platformConnection = connections.find(c => c.platform === showingDnaFor);
      if (platformConnection) {
        onConnect(showingDnaFor as any, {
          ...platformConnection,
          editedDna: currentPlatformDna
        });
      }
    }
  };

  const handleConnect = async (platform: 'twitter' | 'linkedin' | 'youtube', value: string) => {
    if (!value.trim() || value.toLowerCase() === 'skip') {
      // User skipped this platform - mark as skipped in connections
      onConnect(platform, { skipped: true });
      
      // Add user message
      const skipMessage: Message = {
        id: getUniqueMessageId(),
        role: 'user',
        content: 'skip',
        timestamp: new Date()
      };
      setMessages(prev => {
        // Check if this message already exists to prevent duplicates
        if (prev.find(m => m.id === skipMessage.id)) return prev;
        return [...prev, skipMessage];
      });

      // Add skip confirmation message
      const skipConfirmMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: `Got it! Skipping ${platform === 'twitter' ? 'X/Twitter' : platform === 'linkedin' ? 'LinkedIn' : 'YouTube'}.`,
        timestamp: new Date()
      };
      setMessages(prev => {
        // Check if this message already exists to prevent duplicates
        if (prev.find(m => m.id === skipConfirmMessage.id)) return prev;
        return [...prev, skipConfirmMessage];
      });

      // Move to next step
      setTimeout(() => {
        moveToNextStep(platform);
      }, 500);
      return;
    }

    setIsLoading(true);
    
    // Add user message
    const userMessage: Message = {
      id: getUniqueMessageId(),
      role: 'user',
      content: value.trim(),
      timestamp: new Date()
    };
    setMessages(prev => {
      // Check if this message already exists to prevent duplicates
      if (prev.find(m => m.id === userMessage.id)) return prev;
      return [...prev, userMessage];
    });

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      let endpoint = '';
      let body: any = {};

      if (platform === 'twitter') {
        endpoint = `${API_URL}/api/personalization/connect-twitter`;
        body = { username: value.trim().replace('@', '') };
      } else if (platform === 'linkedin') {
        endpoint = `${API_URL}/api/personalization/connect-linkedin`;
        body = { profileUrl: value.trim() };
      } else if (platform === 'youtube') {
        endpoint = `${API_URL}/api/personalization/connect-youtube`;
        body = { channelId: value.trim() };
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        // Try to parse JSON error, fallback to text if it fails
        let error;
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          try {
            error = await response.json();
          } catch (e) {
            // If JSON parse fails, get text instead
            const text = await response.text();
            throw new Error(text || `Failed to connect ${platform} (${response.status}). Please try again or skip.`);
          }
        } else {
          // Non-JSON response (HTML error page, plain text, etc.)
          const text = await response.text();
          throw new Error(text || `Failed to connect ${platform} (${response.status}). Please try again or skip.`);
        }
        throw new Error(error.message || error.error || `Failed to connect ${platform}. Please try again or skip.`);
      }

      const data = await response.json();
      
      // Store the FULL connection data returned from backend
      // This includes all the fetched social data, not just metadata
      if (data.connection) {
        onConnect(platform, data.connection);
      } else {
        // Fallback for old response format
        onConnect(platform, { ...body, ...data.data, connected: true });
      }

      // Add success message
      const successMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: `✅ Great! I've connected your ${platform === 'twitter' ? 'X/Twitter' : platform === 'linkedin' ? 'LinkedIn' : 'YouTube'} account.${platform === 'youtube' ? ' Deep analysis starting in background...' : ''}`,
        timestamp: new Date()
      };
      setMessages(prev => {
        // Check if this message already exists to prevent duplicates
        if (prev.find(m => m.id === successMessage.id)) return prev;
        return [...prev, successMessage];
      });

      // For YouTube, show that background processing is happening
      if (platform === 'youtube') {
        const analysisStartMsg: Message = {
          id: getUniqueMessageId(),
          role: 'assistant',
          content: "🎬 Analyzing your top video in depth (transcript, scenes, moments). This happens in parallel while you connect other accounts!",
          timestamp: new Date()
        };
        setMessages(prev => {
          if (prev.find(m => m.id === analysisStartMsg.id)) return prev;
          return [...prev, analysisStartMsg];
        });
      }

      // IMMEDIATELY move to next step - NO WAITING
      // All processing (YouTube analysis, DNA generation) happens in background
      setTimeout(() => {
        moveToNextStep(platform);
      }, 500);

    } catch (error: any) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ ${error.message || 'Failed to connect. Please try again or click "Skip" below.'}`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setInputValue('');
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const moveToNextStep = (currentPlatform: 'twitter' | 'linkedin' | 'youtube') => {
    // Use a small delay to ensure state has updated
    setTimeout(() => {
      // Re-check connections - use current connections prop (will be updated via onConnect)
      const twitterDone = isTwitterConnected || connections.find(c => c.platform === 'twitter')?.skipped;
      const linkedinDone = isLinkedinConnected || connections.find(c => c.platform === 'linkedin')?.skipped;
      const youtubeDone = isYoutubeConnected || connections.find(c => c.platform === 'youtube')?.skipped;

      console.log('🔍 moveToNextStep - Connection status:', { twitterDone, linkedinDone, youtubeDone, currentPlatform });

      // NEW ORDER: YouTube → Twitter → LinkedIn → Complete
      // This allows YouTube Step Functions to analyze in parallel while user connects other accounts
      if (currentPlatform === 'youtube') {
        if (!twitterDone) {
          setCurrentStep('twitter');
          const nextMessage: Message = {
            id: getUniqueMessageId(),
            role: 'assistant',
            content: "Perfect! While I analyze your YouTube videos, what's your X/Twitter username?",
            timestamp: new Date()
          };
          setMessages(prev => {
            if (prev.find(m => m.id === nextMessage.id)) return prev;
            return [...prev, nextMessage];
          });
        } else if (!linkedinDone) {
          setCurrentStep('linkedin');
          const nextMessage: Message = {
            id: getUniqueMessageId(),
            role: 'assistant',
            content: "Great! Now, what's your LinkedIn profile URL? (e.g., linkedin.com/in/yourname)",
            timestamp: new Date()
          };
          setMessages(prev => {
            if (prev.find(m => m.id === nextMessage.id)) return prev;
            return [...prev, nextMessage];
          });
        } else {
          completeOnboarding();
        }
      } else if (currentPlatform === 'twitter') {
        if (!linkedinDone) {
          setCurrentStep('linkedin');
          const nextMessage: Message = {
            id: getUniqueMessageId(),
            role: 'assistant',
            content: "Perfect! Finally, what's your LinkedIn profile URL? (e.g., linkedin.com/in/yourname)",
            timestamp: new Date()
          };
          setMessages(prev => {
            if (prev.find(m => m.id === nextMessage.id)) return prev;
            return [...prev, nextMessage];
          });
        } else {
          completeOnboarding();
        }
      } else if (currentPlatform === 'linkedin') {
        // LinkedIn is last, always complete
        completeOnboarding();
      }
    }, 100);
  };

  // Helper function to poll backend until connections are confirmed in DB
  const waitForConnections = async (maxRetries: number = 5, retryDelay: number = 1000): Promise<boolean> => {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
        const response = await fetch(`${API_URL}/api/personalization/connections`, {
          credentials: 'include',
          headers: getAuthHeaders(),
          cache: 'no-store'
        });
        
        if (response.ok) {
          const { connections: dbConnections } = await response.json();
          const connectedCount = dbConnections?.filter((c: any) => c.platform).length || 0;
          
          console.log(`🔍 Poll attempt ${attempt}/${maxRetries}: Found ${connectedCount} connections in DB`);
          
          if (connectedCount > 0) {
            console.log(`✅ Connections confirmed in DB after ${attempt} attempt(s)`);
            return true;
          }
        }
        
        // If not the last attempt, wait before retrying
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      } catch (error) {
        console.warn(`⚠️ Poll attempt ${attempt} failed:`, error);
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, retryDelay));
        }
      }
    }
    
    console.warn(`⚠️ Connections not confirmed in DB after ${maxRetries} attempts`);
    return false;
  };

  const completeOnboarding = async () => {
    // Check if any accounts are connected
    const hasConnection = connections.some(c => c.connected);
    
    setCurrentStep('complete');
    
    // If no connections, just complete without DNA generation
    if (!hasConnection) {
      const completeMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "Got it! You've skipped all accounts. You can always connect them later from your dashboard. Let's continue!",
        timestamp: new Date()
      };
      setMessages(prev => {
        if (prev.find(m => m.id === completeMessage.id)) return prev;
        return [...prev, completeMessage];
      });
      
      setTimeout(() => {
        onContinue();
      }, 1500);
      return;
    }
    
    // Check if YouTube was connected - if so, we need to wait for Step Function analysis
    const youtubeConnected = connections.find(c => c.platform === 'youtube' && c.connected);
    
    const completeMessage: Message = {
      id: getUniqueMessageId(),
      role: 'assistant',
      content: youtubeConnected 
        ? "Perfect! I've got all your accounts. Now let me finish analyzing your YouTube videos..."
        : "Perfect! I've got everything I need. Let me analyze your creative DNA...",
      timestamp: new Date()
    };
    setMessages(prev => {
      if (prev.find(m => m.id === completeMessage.id)) return prev;
      return [...prev, completeMessage];
    });
    
    // If YouTube was connected, poll for Step Function completion
    if (youtubeConnected) {
      console.log('🎬 YouTube connected - polling for Step Function analysis completion...');
      
      const waitMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: "⏳ Analyzing your video in depth (transcript, key moments, AI insights)...",
        timestamp: new Date()
      };
      setMessages(prev => {
        if (prev.find(m => m.id === waitMessage.id)) return prev;
        return [...prev, waitMessage];
      });
      
      // Poll for completion (max 2 minutes)
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      const maxPolls = 24; // 24 * 5s = 2 minutes
      let analysisComplete = false;
      
      for (let i = 0; i < maxPolls; i++) {
        try {
          const statusRes = await fetch(`${API_URL}/api/personalization/dna-status`, {
            credentials: 'include',
            headers: getAuthHeaders()
          });
          
          if (statusRes.ok) {
            const statusData = await statusRes.json();
            console.log(`📊 Analysis poll ${i + 1}/${maxPolls}: ${statusData.progress}% - ${statusData.message}`);
            
            // Update wait message with progress
            if (statusData.message) {
              setMessages(prev => prev.map(m => 
                m.id === waitMessage.id 
                  ? { ...m, content: `⏳ ${statusData.message}` }
                  : m
              ));
            }
            
            if (statusData.ready && statusData.progress >= 90) {
              analysisComplete = true;
              console.log('✅ Step Function analysis complete!');
              break;
            }
          }
        } catch (error) {
          console.warn('Failed to poll DNA status:', error);
        }
        
        // Wait 5 seconds before next poll
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
      
      setMessages(prev => prev.filter(m => m.id !== waitMessage.id));
      
      if (analysisComplete) {
        const analysisCompleteMsg: Message = {
          id: getUniqueMessageId(),
          role: 'assistant',
          content: "✅ Deep video analysis complete! Now generating your Creative DNA...",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, analysisCompleteMsg]);
      } else {
        const timeoutMsg: Message = {
          id: getUniqueMessageId(),
          role: 'assistant',
          content: "⚠️ Analysis is taking longer than expected. I'll use the data I have so far...",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, timeoutMsg]);
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Collect all connected platforms with their full data
    const connectedPlatforms = connections
      .filter(conn => conn && !conn.skipped && conn.connected && conn.data)
      .map(conn => ({ ...conn }));
    
    console.log(`🔍 Sending ${connectedPlatforms.length} connections to DNA generation:`, 
      connectedPlatforms.map(c => c.platform));
    
    // Validate we have connections
    if (connectedPlatforms.length === 0) {
      console.error('❌ No connected platforms to generate DNA from!');
      const errorMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: '❌ No connected platforms found. Please connect at least one account.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setTimeout(() => onContinue(), 2000);
      return;
    }
    
    console.log('✅ About to start DNA generation with', connectedPlatforms.length, 'platforms');
    
    // Show progress messages during DNA generation
    const progressMessages = [
      "🔍 Analyzing your content patterns, writing style, and audience engagement...",
      "📊 Extracting content themes and topics...",
      "🎭 Analyzing your tone and voice...",
      "🎯 Identifying your expertise areas...",
      "🧬 Generating your Creative DNA..."
    ];
    
    let currentMessageIndex = 0;
    const currentMessageId = getUniqueMessageId();
    
    // Show first message immediately
    const firstMessage: Message = {
      id: currentMessageId,
      role: 'assistant',
      content: progressMessages[0],
      timestamp: new Date()
    };
    setMessages(prev => [...prev, firstMessage]);
    console.log('✅ Progress message added to UI');
    
    // Update message every 3 seconds with next progress step
    const progressInterval = setInterval(() => {
      currentMessageIndex++;
      if (currentMessageIndex < progressMessages.length) {
        setMessages(prev => 
          prev.map(m => 
            m.id === currentMessageId 
              ? { ...m, content: progressMessages[currentMessageIndex] }
              : m
          )
        );
        console.log(`📊 Progress message updated to: ${progressMessages[currentMessageIndex]}`);
      }
    }, 3000);
    
    // Generate DNA using the connection data directly
    console.log('🚀 About to enter try block for DNA generation...');
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      console.log('🧬 Starting DNA generation request...');
      console.log(`🌐 API URL: ${API_URL}`);
      console.log(`📊 Sending ${connectedPlatforms.length} platforms:`, connectedPlatforms.map(c => c.platform));
      console.log(`📦 Connection data:`, JSON.stringify(connectedPlatforms.map(c => ({ platform: c.platform, hasData: !!c.data })), null, 2));
      
      const response = await fetch(`${API_URL}/api/personalization/generate-dna`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          // Send the actual connection data with all the social content
          connections: connectedPlatforms,
          // ✅ Skip Step Function wait - backend will check S3 first anyway
          skipStepFunctionWait: false // Final DNA - backend checks S3 first, then waits if needed
        })
      });
      
      // Clear progress interval once response received
      clearInterval(progressInterval);
      
      console.log('📡 DNA generation response received:', response.status);

      if (response.ok) {
        console.log('✅ DNA generation successful, parsing response...');
        const { dna, dnaChatMessage } = await response.json();
        console.log('📊 DNA received:', {
          hasDna: !!dna,
          hasChatMessage: !!dnaChatMessage,
          platforms: dna?.platforms ? Object.keys(dna.platforms) : 'legacy format'
        });
        
        // Remove analyzing message and show DNA
        setMessages(prev => prev.filter(m => m.id !== currentMessageId));
        console.log('✅ Showing DNA to user...');
        
        const dnaMessage: Message = {
          id: getUniqueMessageId(),
          role: 'assistant',
          content: dnaChatMessage || formatDnaMessage(dna),
          timestamp: new Date()
        };
        setMessages(prev => {
          if (prev.find(m => m.id === dnaMessage.id)) return prev;
          return [...prev, dnaMessage];
        });
        
        // Add completion message
        const completionMessage: Message = {
          id: getUniqueMessageId(),
          role: 'assistant',
          content: `✅ Perfect! Your Creative DNA is saved. You're all set! Taking you to your dashboard...`,
          timestamp: new Date()
        };
        
        setTimeout(() => {
          setMessages(prev => {
            if (prev.find(m => m.id === completionMessage.id)) return prev;
            return [...prev, completionMessage];
          });
        }, 2500);
        
        // Continue to next step after showing DNA (pass DNA so it's not regenerated)
        setTimeout(() => {
          onContinue(dna);
        }, 4000);
      } else {
        console.error('❌ DNA generation failed with status:', response.status);
        const errorText = await response.text().catch(() => 'Failed to read error');
        console.error('❌ Error response:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { message: errorText || 'Unknown error' };
        }
        console.error('DNA generation failed:', errorData);
        throw new Error(errorData.message || 'Failed to generate DNA');
      }
    } catch (error: any) {
      console.error('❌ DNA generation error:', error);
      console.error('❌ Error stack:', error.stack);
      clearInterval(progressInterval);
      setMessages(prev => prev.filter(m => m.id !== currentMessageId));
      
      const errorMessage: Message = {
        id: getUniqueMessageId(),
        role: 'assistant',
        content: `❌ Hmm, I had trouble analyzing your content: ${error.message || 'Unknown error'}. Let's continue anyway - you can set this up later!`,
        timestamp: new Date()
      };
      setMessages(prev => {
        if (prev.find(m => m.id === errorMessage.id)) return prev;
        return [...prev, errorMessage];
      });
      
      // Still continue even if DNA generation failed
      setTimeout(() => {
        onContinue();
      }, 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading || currentStep === 'complete') return;

    if (currentStep === 'twitter') {
      handleConnect('twitter', inputValue);
    } else if (currentStep === 'linkedin') {
      handleConnect('linkedin', inputValue);
    } else if (currentStep === 'youtube') {
      handleConnect('youtube', inputValue);
    }
  };

  const hasAnyConnection = connections.some(c => c.connected);

  // Debug: Log message count when rendering
  console.log(`📋 Rendering ChatOnboarding with ${messages.length} messages, currentStep: ${currentStep}`);

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-4xl mx-auto">
      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 custom-scrollbar">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 py-8">Loading your Creative DNA...</div>
        )}
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                message.role === 'user'
                  ? 'bg-[#1A1A1A] text-white border border-[#333]'
                  : 'bg-[#1A1A1A] text-[#E3E3E3] border border-[#333]'
              }`}
            >
              <div className="whitespace-pre-wrap leading-relaxed text-sm">
                {message.content.split('\n').map((line: string, i: number) => {
                  const trimmed = line.trim();
                  
                  // Skip horizontal rules (---, ===, etc.)
                  if (trimmed === '---' || trimmed === '===' || trimmed.match(/^[-=]{3,}$/)) {
                    return <hr key={i} className="my-3 border-[#333]/50" />;
                  }
                  
                  // Format markdown-style text
                  if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
                    const text = line.replace(/\*\*/g, '');
                    return <p key={i} className="mb-2"><strong className="text-white font-semibold">{text}</strong></p>;
                  }
                  if (trimmed.startsWith('*') && trimmed.endsWith('*') && !trimmed.startsWith('**')) {
                    const text = line.replace(/^\*|\*$/g, '');
                    return <p key={i} className="mb-1 text-gray-400 italic">{text}</p>;
                  }
                  
                  // Bullet points - but only if there's actual content after the bullet
                  if ((trimmed.startsWith('•') || trimmed.startsWith('-')) && trimmed.length > 1) {
                    const content = trimmed.substring(1).trim();
                    if (content && content !== '-') {
                      return <p key={i} className="mb-1 ml-2">• {content}</p>;
                    }
                    // If it's just a lone bullet with no content, skip it
                    return null;
                  }
                  
                  if (trimmed.match(/^\d+\./)) {
                    return <p key={i} className="mb-1 ml-2">{trimmed}</p>;
                  }
                  return <p key={i} className="mb-1">{line || '\u00A0'}</p>;
                })}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#1A1A1A] border border-[#333] rounded-2xl px-4 py-3">
              <Loader2 className="w-5 h-5 animate-spin text-[#E3E3E3]" />
            </div>
          </div>
        )}

        {/* Show DNA Preview Card - Simple Paragraph Format */}
        {showingDnaFor && currentPlatformDna && (
          <div className="mx-4 mb-4 bg-[#1A1A1A] border border-[#333] rounded-xl p-5">
            <h3 className="text-base font-medium text-white/90 mb-3 pb-2 border-b border-[#333]">
              {showingDnaFor.charAt(0).toUpperCase() + showingDnaFor.slice(1)} Creative DNA
            </h3>
            
            <div className="space-y-3 text-sm text-gray-300 leading-relaxed">
              {/* Content Style - Simple Paragraph */}
              {currentPlatformDna.writingStyle && (
                <p className="text-sm leading-relaxed">
                  {currentPlatformDna.writingStyle}
                </p>
              )}

              {/* Content Themes - Simple List */}
              {(() => {
                const themes = Array.isArray(currentPlatformDna.contentThemes) 
                  ? currentPlatformDna.contentThemes 
                  : currentPlatformDna.contentThemes && typeof currentPlatformDna.contentThemes === 'object'
                    ? Object.entries(currentPlatformDna.contentThemes).map(([theme, data]: [string, any]) => ({
                        theme: theme,
                        percentage: typeof data === 'object' ? (data.percentage || 0) : 0
                      }))
                    : [];
                
                if (themes.length === 0) return null;
                
                return (
                  <p className="text-sm leading-relaxed">
                    <span className="text-white/70 font-medium">What you create: </span>
                    {themes.slice(0, 3).map((theme: any, i: number) => (
                      <span key={i}>
                        {theme.theme} ({theme.percentage}%)
                        {i < themes.length - 1 && i < 2 ? ', ' : ''}
                      </span>
                    ))}
                  </p>
                );
              })()}

              {/* Voice & Tone */}
              {currentPlatformDna.voice && currentPlatformDna.voice.description && (
                <p className="text-sm leading-relaxed">
                  {currentPlatformDna.voice.description}
                </p>
              )}

              {/* Video Structure Summary (YouTube only) */}
              {showingDnaFor === 'youtube' && currentPlatformDna.videoStructure && (
                <div className="mt-3 pt-3 border-t border-[#333]/50">
                  <p className="text-sm leading-relaxed">
                    <span className="text-white/70 font-medium">Video style: </span>
                    {currentPlatformDna.videoStructure.editingStyle || currentPlatformDna.videoStructure.pacing}
                  </p>
                </div>
              )}
            </div>

            {/* Single Continue Button */}
            <div className="mt-4 pt-4 border-t border-[#333]/50">
              <button
                onClick={handleContinueAfterDna}
                className="w-full px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-lg transition-all text-sm font-medium"
              >
                Continue →
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      {currentStep !== 'complete' && !showingDnaFor && (
        <div className="px-4 pb-6">
          <form onSubmit={handleSubmit} className="mb-3">
            <div className="flex items-center gap-3 bg-[#1A1A1A] border border-[#333] rounded-xl px-4 py-3">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={
                  currentStep === 'twitter'
                    ? "Enter your Twitter username..."
                    : currentStep === 'linkedin'
                    ? "Enter your LinkedIn profile URL..."
                    : "Enter your YouTube channel ID..."
                }
                disabled={isLoading}
                className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e);
                  }
                }}
              />
              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="p-2 rounded-lg bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white transition-colors"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </form>
          
          {/* Skip Button - show for platform connection steps */}
          <button
            onClick={() => {
              if (currentStep === 'twitter') {
                handleConnect('twitter', 'skip');
              } else if (currentStep === 'linkedin') {
                handleConnect('linkedin', 'skip');
              } else if (currentStep === 'youtube') {
                handleConnect('youtube', 'skip');
              }
            }}
            disabled={isLoading}
            className="w-full py-2 px-4 text-sm text-gray-400 hover:text-gray-300 border border-[#333] rounded-lg hover:border-[#444] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Skip {currentStep === 'twitter' ? 'X/Twitter' : currentStep === 'linkedin' ? 'LinkedIn' : 'YouTube'}
          </button>
        </div>
      )}

      {/* Video Analysis Progress Indicator */}
      {analysisProgress.visible && (
        <div className="px-4 pb-4">
          <div className="bg-purple-900/30 border border-purple-500/30 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-sm text-purple-300 font-medium">{analysisProgress.message}</p>
            </div>
            <div className="w-full bg-black/30 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${analysisProgress.progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {Math.round(analysisProgress.progress)}% complete
            </p>
          </div>
        </div>
      )}

      {/* Show helper text when viewing DNA */}
      {showingDnaFor && (
        <div className="px-4 pb-4">
          <p className="text-center text-sm text-gray-400">
            {isEditingDna 
              ? '✏️ Make your changes and click "Save & Continue" when done'
              : '👆 Review your Creative DNA above, edit if needed, then click "Next" to continue'}
          </p>
        </div>
      )}

      {/* Connection Status (if any connected) */}
      {hasAnyConnection && !showingDnaFor && !analysisProgress.visible && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-4 text-sm">
            {isTwitterConnected && (
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Twitter</span>
              </div>
            )}
            {isLinkedinConnected && (
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>LinkedIn</span>
              </div>
            )}
            {isYoutubeConnected && (
              <div className="flex items-center gap-2 text-green-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>YouTube</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
