"use client";
import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { apiClient } from '@/lib/api';
import { useVideoStore } from '@/stores';
import * as ga from '@/lib/googleAnalytics';

// Icons
const PaperclipIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18.08 10.82l-7.69 7.38a2 2 0 1 1-2.83-2.83l8.49-8.48" />
  </svg>
);

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const LovableChatInterface = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [uploadedVideoId, setUploadedVideoId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { uploadVideo } = useVideoStore();

  const hasStartedChat = messages.length > 0;

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate video file
      const validTypes = ['video/mp4', 'video/webm', 'video/ogg', 'video/avi', 'video/mov', 'video/wmv', 'video/flv', 'video/mkv'];
      if (!validTypes.includes(file.type)) {
        alert('Please select a valid video file (MP4, WebM, MOV, AVI, etc.)');
        return;
      }

      // Check file size (max 500MB)
      const maxSize = 500 * 1024 * 1024;
      if (file.size > maxSize) {
        alert('File size must be less than 500MB');
        return;
      }

      setSelectedVideo(file);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setVideoPreview(previewUrl);
    }
  };

  const handleRemoveVideo = () => {
    if (videoPreview) {
      URL.revokeObjectURL(videoPreview);
    }
    setSelectedVideo(null);
    setVideoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    const messageText = input;
    setInput('');
    setIsLoading(true);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = '60px';
    }

    try {
      let videoIdToSend: string | undefined = undefined;

      // Upload video if selected
      if (selectedVideo) {
        try {
          const uploadedId = await uploadVideo({ 
            file: selectedVideo, 
            platform: 'upload' 
          });
          if (uploadedId) {
            videoIdToSend = uploadedId;
            setUploadedVideoId(uploadedId);
            // Clear video selection after upload
            handleRemoveVideo();
          }
        } catch (videoError) {
          console.error('Failed to upload video:', videoError);
          const errorMsg: ChatMessage = {
            role: 'assistant',
            text: 'Failed to upload video. Please try again.'
          };
          setMessages(prev => [...prev, errorMsg]);
          setIsLoading(false);
          return;
        }
      }

      // Track chat query in Google Analytics
      ga.trackChatQuery(messageText.length, !!videoIdToSend, undefined);

      // Create placeholder for assistant message
      const assistantMessageId = Date.now().toString();
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        text: ''
      };
      setMessages(prev => [...prev, assistantMsg]);

      // Send message to backend
      const queryStartTime = Date.now();
      await apiClient.streamChatMessage(
        {
          message: messageText,
          conversationId: undefined, // Will create new conversation
          videoIds: videoIdToSend ? [videoIdToSend] : undefined,
          useVideoContext: !!videoIdToSend,
        },
        {
          onChunk: (chunk: string) => {
            setMessages(prev => {
              const updated = [...prev];
              const lastIndex = updated.length - 1;
              if (lastIndex >= 0 && updated[lastIndex].role === 'assistant') {
                updated[lastIndex] = {
                  ...updated[lastIndex],
                  text: updated[lastIndex].text + chunk
                };
              }
              return updated;
            });
          },
          onComplete: async (metadata: any) => {
            setIsLoading(false);
            // Track response time
            const responseTime = Date.now() - queryStartTime;
            ga.trackChatResponse(0, responseTime, metadata?.conversationId);
            console.log('Message stream complete:', metadata);
          },
          onError: (error: Error) => {
            console.error('Chat error:', error);
            setMessages(prev => {
              const updated = [...prev];
              const lastIndex = updated.length - 1;
              if (lastIndex >= 0 && updated[lastIndex].role === 'assistant') {
                updated[lastIndex] = {
                  ...updated[lastIndex],
                  text: 'Sorry, something went wrong. Please try again.'
                };
              }
              return updated;
            });
            setIsLoading(false);
          },
        }
      );
    } catch (error) {
      console.error('Failed to send message:', error);
      const errorMsg: ChatMessage = {
        role: 'assistant',
        text: 'Sorry, something went wrong. Please try again.'
      };
      setMessages(prev => [...prev, errorMsg]);
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      {/* Chat Container */}
      <div className={`w-full transition-all duration-500 flex flex-col
          ${hasStartedChat ? 'flex-1 h-[calc(100vh-140px)] justify-end' : 'justify-start'}
      `}>
        {/* Scrollable Message History */}
        {hasStartedChat && (
          <div className="flex-1 overflow-y-auto w-full px-4 md:px-0 py-4">
            {messages.map((msg, idx) => (
              <MessageBubble key={idx} message={msg} />
            ))}
            {isLoading && (
              <div className="flex items-center gap-3 text-gray-500 mb-6 pl-2 animate-pulse">
                <div className="w-4 h-4 bg-gradient-to-tr from-orange-400 to-pink-500 rounded-sm"></div>
                <span className="text-sm font-medium">Helixar is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>
        )}

        {/* Input Area */}
        <div className={`relative group w-full mx-auto transition-all duration-500 ${hasStartedChat ? 'mb-4' : 'mb-0'}`}>
          {/* Glow Effect */}
          <div className="absolute -inset-[1px] bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-[33px] opacity-30 group-hover:opacity-60 transition duration-500 blur-md"></div>
          
          <div className="relative bg-[#111] rounded-[32px] shadow-2xl border border-white/10 p-4 transition-all duration-300">
            <div className="relative flex flex-col">
              {/* Text Area */}
              <div className="flex-1 px-4 pt-2">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={hasStartedChat ? "Reply..." : "Ask Helixar to analyze your video..."}
                  className="w-full bg-transparent border-none outline-none text-white text-lg placeholder-gray-500 resize-none font-light leading-relaxed"
                  rows={1}
                  style={{ minHeight: '60px', maxHeight: '200px' }}
                />
              </div>

              {/* Video Preview */}
              {videoPreview && selectedVideo && (
                <div className="mt-2 px-4 flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                    <svg className="w-4 h-4 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <span className="text-white/70 text-sm truncate max-w-[200px]">{selectedVideo.name}</span>
                    <button
                      onClick={handleRemoveVideo}
                      className="ml-2 text-white/50 hover:text-white transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* Toolbar */}
              <div className="mt-2 flex items-center justify-between px-2 pt-2 border-t border-white/5">
                {/* Left Tools */}
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="video-upload-input"
                  />
                  <label
                    htmlFor="video-upload-input"
                    className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm font-medium hover:bg-white/10 hover:text-white transition-all cursor-pointer"
                  >
                    <PaperclipIcon />
                    <span>Upload your video</span>
                  </label>
                </div>

                {/* Right Tools */}
                <div className="flex items-center gap-3">
                  <button 
                    onClick={handleSubmit}
                    disabled={!input.trim() || isLoading}
                    className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 shadow-lg
                    ${input.trim() || isLoading
                        ? 'bg-white text-black hover:scale-105 hover:shadow-white/20' 
                        : 'bg-[#222] text-gray-600 cursor-not-allowed'
                    }`}
                  >
                    {isLoading ? (
                      <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin"></div>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="m5 12 7-7 7 7" />
                        <path d="M12 19V5" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Message Bubble Component
const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const isUser = message.role === 'user';
  
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-6 py-4 leading-relaxed text-[15px]
        ${isUser 
          ? 'bg-[#2a2a2a] text-white border border-white/5 rounded-br-sm' 
          : 'bg-transparent text-gray-100 border border-transparent pl-0'
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-2 opacity-50 text-xs uppercase tracking-wider font-semibold">
            <div className="w-4 h-4 bg-gradient-to-tr from-orange-400 to-pink-500 rounded-sm"></div>
            Helixar AI
          </div>
        )}
        <div className="whitespace-pre-wrap">{message.text}</div>
      </div>
    </motion.div>
  );
};

