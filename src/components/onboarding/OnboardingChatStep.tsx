'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  role: 'bot' | 'user';
  content: string;
}

export interface ConnectionData {
  platform: 'youtube' | 'twitter' | 'linkedin';
  username?: string;
  channelId?: string;
  skipped?: boolean;
}

interface OnboardingChatStepProps {
  onConnect: (platform: 'youtube' | 'twitter' | 'linkedin', data: ConnectionData) => void;
  onComplete: () => void;
  existingConnections?: Array<{ platform: string; connected: boolean; username?: string }>;
}

type QuestionStep = 'name' | 'youtube' | 'twitter' | 'linkedin' | 'complete';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

export function OnboardingChatStep({ onConnect, onComplete, existingConnections = [] }: OnboardingChatStepProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [currentStep, setCurrentStep] = useState<QuestionStep>('name');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [currentBotText, setCurrentBotText] = useState('');
  const [userName, setUserName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasInitialized = useRef(false);
  
  // ✅ FIX: Track active interval for cleanup on unmount
  const typewriterIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Helper: Add auth header for development
  const getAuthHeaders = useCallback(() => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
    if (idToken) {
      headers['Authorization'] = 'Bearer ' + idToken;
    }
    return headers;
  }, []);

  // Calculate progress (0-4 steps: name, youtube, twitter, linkedin)
  const getProgress = () => {
    const steps: QuestionStep[] = ['name', 'youtube', 'twitter', 'linkedin', 'complete'];
    return steps.indexOf(currentStep);
  };

  // Auto-scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentBotText, isBotTyping, scrollToBottom]);

  // ✅ FIX: Cleanup typewriter interval on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      if (typewriterIntervalRef.current) {
        clearInterval(typewriterIntervalRef.current);
        typewriterIntervalRef.current = null;
      }
    };
  }, []);

  // Typewriter effect for bot messages
  const triggerBotMessage = useCallback((text: string): Promise<void> => {
    return new Promise((resolve) => {
      // ✅ FIX: Clear any existing interval before starting a new one
      if (typewriterIntervalRef.current) {
        clearInterval(typewriterIntervalRef.current);
      }
      
      setIsBotTyping(true);
      setCurrentBotText('');
      
      let i = 0;
      typewriterIntervalRef.current = setInterval(() => {
        setCurrentBotText(text.slice(0, i + 1));
        i++;
        if (i >= text.length) {
          if (typewriterIntervalRef.current) {
            clearInterval(typewriterIntervalRef.current);
            typewriterIntervalRef.current = null;
          }
          setIsBotTyping(false);
          setMessages(prev => [...prev, { 
            id: Math.random().toString(36), 
            role: 'bot', 
            content: text 
          }]);
          setCurrentBotText('');
          resolve();
        }
      }, 20);
    });
  }, []);

  // Get the initial name from user
  const getInitialName = useCallback(() => {
    return user?.name || user?.email?.split('@')[0] || '';
  }, [user]);

  // Questions for each step
  const getQuestion = useCallback((step: QuestionStep, name?: string): string => {
    const displayName = name || userName || getInitialName();
    
    switch (step) {
      case 'name':
        return `Hey! I'm Helixar. Just need to learn a few things about you then I'll show you how I can help.\n\nLooks like your name is ${displayName}. Is that what I should call you?`;
      case 'youtube':
        return `Nice to meet you, ${displayName}! 🎬\n\nLet's start with YouTube. Paste your YouTube channel URL or username so I can analyze your video content.\n\n(Type "skip" to skip this step)`;
      case 'twitter':
        return `Got it! 🐦\n\nNow let's connect Twitter/X. What's your Twitter handle? Just type it like @username\n\n(Type "skip" to skip this step)`;
      case 'linkedin':
        return `Almost there! 💼\n\nLastly, share your LinkedIn profile URL so I can understand your professional content.\n\n(Type "skip" to skip this step)`;
      case 'complete':
        return `Perfect! I'm now analyzing your content to build your Creative DNA. This will help me understand your unique style and assist you better.\n\nHang tight...`;
      default:
        return '';
    }
  }, [userName, getInitialName]);

  // Initialize with first question or resume from where user left off
  useEffect(() => {
    if (!hasInitialized.current && messages.length === 0 && !isBotTyping) {
      hasInitialized.current = true;
      
      // Check which platforms are already connected
      const connectedPlatforms = existingConnections
        .filter(c => c.connected)
        .map(c => c.platform);
      
      console.log('🔍 [Chat] Already connected platforms:', connectedPlatforms);
      
      // ✅ FIXED: LinkedIn is now optional (coming soon - API discontinued)
      // Only require YouTube (required) and Twitter (optional)
      const hasYoutube = connectedPlatforms.includes('youtube');
      const hasTwitter = connectedPlatforms.includes('twitter');
      // LinkedIn is NOT required - skip it since it's "Coming Soon"
      
      // Auto-complete if YouTube AND Twitter are connected (LinkedIn not required)
      if (hasYoutube && hasTwitter) {
        console.log('✅ [Chat] YouTube + Twitter connected, completing (LinkedIn skipped - Coming Soon)...');
        setCurrentStep('complete');
        setTimeout(() => onComplete(), 100);
        return;
      }
      
      // If at least one platform is connected, skip name and go to first unconnected
      if (connectedPlatforms.length > 0) {
        const displayName = getInitialName();
        setUserName(displayName);
        
        // Find first unconnected platform (skip LinkedIn - it's Coming Soon)
        if (!connectedPlatforms.includes('youtube')) {
          console.log('📍 [Chat] Resuming at: YouTube');
          setCurrentStep('youtube');
          triggerBotMessage(`Welcome back, ${displayName}! 🎬\n\nLet's continue with YouTube. Paste your YouTube channel URL or username so I can analyze your video content.\n\n(Type "skip" to skip this step)`);
        } else if (!connectedPlatforms.includes('twitter')) {
          console.log('📍 [Chat] Resuming at: Twitter');
          setCurrentStep('twitter');
          triggerBotMessage(`Welcome back, ${displayName}! 🐦\n\nYou've already connected YouTube. Now let's connect Twitter/X. What's your Twitter handle?\n\n(Type "skip" to skip this step)`);
        } else {
          // YouTube + Twitter connected → Complete (skip LinkedIn since it's Coming Soon)
          console.log('✅ [Chat] All required platforms connected, completing (LinkedIn skipped)...');
          setCurrentStep('complete');
          setTimeout(() => onComplete(), 100);
        }
        return;
      }
      
      // Fresh start - begin with name
      console.log('📍 [Chat] Fresh start: Name question');
      triggerBotMessage(getQuestion('name', getInitialName()));
    }
  }, [messages.length, isBotTyping, existingConnections, triggerBotMessage, getQuestion, getInitialName, onComplete]);

  // Handle platform connection
  const connectPlatform = async (platform: 'youtube' | 'twitter' | 'linkedin', input: string): Promise<{ success: boolean; username?: string }> => {
    setIsProcessing(true);
    
    try {
      // Call backend to save connection
      const response = await fetch(`${API_URL}/api/personalization/connect`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          platform,
          input: input.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        onConnect(platform, {
          platform,
          username: data.username || input,
          channelId: data.channelId
        });
        return { success: true, username: data.username };
      } else {
        return { success: false };
      }
    } catch (error) {
      console.error('Failed to connect:', error);
      return { success: false };
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle user input
  const handleSend = async () => {
    if (!inputValue.trim() || isBotTyping || isProcessing) return;
    
    const userInput = inputValue.trim();
    
    // Add user message
    const userMsg: Message = {
      id: Math.random().toString(36),
      role: 'user',
      content: userInput
    };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    // Handle based on current step
    await new Promise(resolve => setTimeout(resolve, 300));
    
    const isSkip = userInput.toLowerCase() === 'skip';
    
    switch (currentStep) {
      case 'name':
        // Accept any response as confirmation or new name
        const newName = userInput.toLowerCase().includes('yes') || userInput.toLowerCase().includes('yeah') || userInput.length < 3
          ? getInitialName()
          : userInput;
        setUserName(newName);
        setCurrentStep('youtube');
        await triggerBotMessage(getQuestion('youtube', newName));
        break;
        
      case 'youtube':
        if (isSkip) {
          onConnect('youtube', { platform: 'youtube', skipped: true });
          setCurrentStep('twitter');
          await triggerBotMessage(getQuestion('twitter'));
        } else {
          const ytResult = await connectPlatform('youtube', userInput);
          if (ytResult.success) {
            await triggerBotMessage(`✅ YouTube connected! I found your channel and will analyze your videos.`);
            await new Promise(resolve => setTimeout(resolve, 500));
            setCurrentStep('twitter');
            await triggerBotMessage(getQuestion('twitter'));
          } else {
            await triggerBotMessage(`I couldn't find that channel. Please try again with your YouTube channel URL or username.\n\n(Type "skip" to skip this step)`);
          }
        }
        break;
        
      case 'twitter':
        if (isSkip) {
          onConnect('twitter', { platform: 'twitter', skipped: true });
          // ✅ SKIP LINKEDIN - Go directly to complete (LinkedIn is "Coming Soon")
          setCurrentStep('complete');
          await triggerBotMessage(getQuestion('complete'));
          setTimeout(() => onComplete(), 1500);
        } else {
          const twitterHandle = userInput.replace('@', '').trim();
          const twResult = await connectPlatform('twitter', twitterHandle);
          if (twResult.success) {
            await triggerBotMessage(`✅ Twitter connected! @${twitterHandle} is now linked.`);
            await new Promise(resolve => setTimeout(resolve, 500));
            // ✅ SKIP LINKEDIN - Go directly to complete (LinkedIn is "Coming Soon")
            setCurrentStep('complete');
            await triggerBotMessage(getQuestion('complete'));
            setTimeout(() => onComplete(), 1500);
          } else {
            await triggerBotMessage(`I couldn't connect that Twitter handle. Please try again.\n\n(Type "skip" to skip this step)`);
          }
        }
        break;
        
      case 'linkedin':
        if (isSkip) {
          onConnect('linkedin', { platform: 'linkedin', skipped: true });
          setCurrentStep('complete');
          await triggerBotMessage(getQuestion('complete'));
          setTimeout(() => onComplete(), 1500);
        } else {
          const liResult = await connectPlatform('linkedin', userInput);
          if (liResult.success) {
            await triggerBotMessage(`✅ LinkedIn connected!`);
            await new Promise(resolve => setTimeout(resolve, 500));
            setCurrentStep('complete');
            await triggerBotMessage(getQuestion('complete'));
            setTimeout(() => onComplete(), 1500);
          } else {
            await triggerBotMessage(`I couldn't connect that LinkedIn profile. Please try again with your profile URL.\n\n(Type "skip" to skip this step)`);
          }
        }
        break;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const progress = getProgress();
  const totalSteps = 4;

  return (
    <div className="flex flex-col w-full h-full max-w-3xl mx-auto px-4 pt-8 pb-40 relative">
      
      {/* Chat History */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex w-full ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
          >
            {msg.role === 'bot' ? (
              <div className="max-w-[90%] text-left">
                <p className="whitespace-pre-wrap text-gray-300 text-[15.5px] leading-relaxed">
                  {msg.content}
                </p>
              </div>
            ) : (
              <div className="max-w-[85%] bg-[#101010] text-white px-5 py-3.5 rounded-[20px] shadow-sm border border-white/10">
                <p className="whitespace-pre-wrap text-[15.5px] leading-relaxed">{msg.content}</p>
              </div>
            )}
          </div>
        ))}
        
        {/* Currently typing bot message */}
        {isBotTyping && currentBotText && (
          <div className="flex justify-start animate-in fade-in duration-200">
            <div className="max-w-[90%] text-left">
              <p className="whitespace-pre-wrap text-gray-300 text-[15.5px] leading-relaxed">
                {currentBotText}
                <span className="inline-block w-0.5 h-4 bg-gray-400 ml-0.5 animate-pulse align-middle" />
              </p>
            </div>
          </div>
        )}
        
        {/* Thinking dots */}
        {isBotTyping && !currentBotText && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="flex gap-1 items-center py-2">
              <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
        
        {/* Processing indicator */}
        {isProcessing && (
          <div className="flex justify-start animate-in fade-in duration-300">
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
              <span>Connecting...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Fixed Bottom Input */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-3xl px-4 z-20">
        {/* Progress Indicator */}
        <div className="flex gap-2 justify-center mb-4">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-0.5 rounded-full transition-all duration-500 ${
                i <= progress ? 'w-8 bg-white' : 'w-2 bg-[#333]'
              }`}
            />
          ))}
        </div>
        
        {/* Input Bar */}
        <div className={`
          relative flex items-center w-full bg-[#101010] border border-white/10 rounded-full shadow-lg 
          focus-within:ring-1 focus-within:ring-[#333] transition-all
          ${(isBotTyping || isProcessing || currentStep === 'complete') ? 'opacity-50 pointer-events-none' : ''}
        `}>
          <textarea
            ref={textareaRef}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
            }}
            onKeyDown={handleKeyDown}
            placeholder={isBotTyping ? "Please wait..." : "Type your answer..."}
            disabled={isBotTyping || isProcessing || currentStep === 'complete'}
            rows={1}
            className="flex-1 bg-transparent border-none focus:ring-0 focus:outline-none text-[16px] resize-none no-scrollbar text-white placeholder-[#666] font-normal leading-relaxed py-4 px-5 max-h-[120px]"
          />
          
          {/* Send Button */}
          {inputValue.trim() && (
            <button
              onClick={handleSend}
              disabled={isBotTyping || isProcessing}
              className="w-10 h-10 mr-1 flex items-center justify-center rounded-full bg-white text-black hover:bg-neutral-200 active:scale-95 transition-all shrink-0"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          )}
        </div>
        
        <p className="text-center mt-3 text-[11px] text-[#555]">Press Enter to continue</p>
      </div>
    </div>
  );
}
