'use client';
import React, { useState, useMemo } from 'react';
import { Copy, ThumbsUp, ThumbsDown, RefreshCw, Check } from 'lucide-react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  videoId?: string;
}

interface MessageBubbleProps {
  message: Message;
  onRegenerate?: (messageId: string) => void;
  onFeedback?: (messageId: string, type: 'like' | 'dislike') => void;
}

export function MessageBubble({ message, onRegenerate, onFeedback }: MessageBubbleProps) {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'like' | 'dislike' | null>(null);

  // Clean up content - remove box-drawing characters and clean formatting
  const cleanContent = useMemo(() => {
    let content = message.content;
    
    // Replace box-drawing separator lines with markdown horizontal rules
    content = content.replace(/[━─═]+/g, '---');
    
    // Clean up multiple consecutive horizontal rules
    content = content.replace(/(---\s*){2,}/g, '---\n\n');
    
    // Remove emoji-heavy section headers that look cluttered
    // Keep the emoji but ensure proper spacing
    content = content.replace(/^(🎬|🐦|💼|🎯|📝|📊|✨|📹|💬|🎭)\s*(YOUR\s+)/gim, '$1 **');
    
    return content;
  }, [message.content]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleFeedback = (type: 'like' | 'dislike') => {
    setFeedback(type);
    if (onFeedback) {
      onFeedback(message.id, type);
    }
  };

  const handleRegenerate = () => {
    if (onRegenerate) {
      onRegenerate(message.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex w-full mb-6 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`flex gap-4 w-full max-w-[85%] md:max-w-[800px] ${
        message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
      }`}>
        {/* Avatar - Fixed size to prevent shifting */}
        <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-1">
          {message.role === 'user' ? (
            <div className="w-8 h-8 rounded-full bg-[#3C4043] flex items-center justify-center text-xs font-bold text-white">
              {user?.name?.[0] || user?.email?.[0] || 'U'}
            </div>
          ) : (
            <Image
              src="/helixar-logo.png?v=2"
              alt="Helixar"
              width={24}
              height={24}
              className="rounded-sm"
            />
          )}
        </div>

        {/* Content Area - This is where the convergence happens */}
        <div className={`flex flex-col min-w-0 ${
          message.role === 'user' ? 'items-end' : 'items-start'
        }`}>
          {/* Text Bubble */}
          <div className={`text-[15px] leading-7 ${
            message.role === 'user'
              ? 'bg-[#2A2B2D] px-5 py-3 rounded-[24px] rounded-tr-sm text-neutral-200 shadow-sm'
              : 'text-[#E8EAED] pt-1 w-full'
          }`}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mb-4 mt-6 text-white border-b border-neutral-700 pb-2" {...props} />,
              h2: ({ node, ...props }) => <h2 className="text-xl font-bold mb-3 mt-5 text-white" {...props} />,
              h3: ({ node, ...props }) => <h3 className="text-lg font-semibold mb-2 mt-4 text-neutral-100" {...props} />,
              p: ({ node, ...props }) => <p className="mb-4 last:mb-0 leading-7 text-neutral-200" {...props} />,
              ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-4 space-y-2" {...props} />,
              ol: ({ node, ...props }) => <ol className="list-decimal pl-6 mb-4 space-y-2" {...props} />,
              li: ({ node, ...props }) => <li className="pl-1 text-neutral-200" {...props} />,
              code: ({ node, inline, ...props }: any) =>
                inline ? (
                  <code className="bg-[#3C4043] text-[#8AB4F8] px-1.5 py-0.5 rounded text-sm" {...props} />
                ) : (
                  <code className="block bg-[#1E1F20] border border-[#3C4043] text-neutral-200 p-4 rounded-xl overflow-x-auto my-4 text-sm font-mono" {...props} />
                ),
              a: ({ node, ...props }) => <a className="text-blue-400 hover:text-blue-300 underline" target="_blank" rel="noopener noreferrer" {...props} />,
              blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-purple-500 pl-4 italic text-neutral-300 my-4 bg-neutral-800/30 py-2 rounded-r" {...props} />,
              strong: ({ node, ...props }) => <strong className="font-bold text-white" {...props} />,
              em: ({ node, ...props }) => <em className="italic text-neutral-300" {...props} />,
              hr: ({ node, ...props }) => <hr className="my-6 border-neutral-700" {...props} />,
              table: ({ node, ...props }) => <table className="w-full border-collapse my-4 text-sm" {...props} />,
              th: ({ node, ...props }) => <th className="border border-neutral-600 bg-neutral-800 px-3 py-2 text-left font-semibold" {...props} />,
              td: ({ node, ...props }) => <td className="border border-neutral-700 px-3 py-2" {...props} />,
            }}
          >
            {cleanContent}
          </ReactMarkdown>
          </div>

          {/* Video Link (if present) */}
          {message.videoId && (
            <a
              href={`/analysis/${message.videoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 text-xs text-blue-300 hover:text-blue-200 underline"
            >
              View Full Analysis →
            </a>
          )}

          {/* Action Buttons (AI messages only) - Shifted slightly to align with text start */}
          {message.role === 'assistant' && (
            <div className="flex gap-2 mt-2 text-gray-500">
              <button
                onClick={handleCopy}
                className="p-1 hover:text-white transition-colors rounded hover:bg-neutral-800"
                title={copied ? "Copied!" : "Copy"}
                aria-label={copied ? "Copied" : "Copy message"}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>

              <button
                onClick={() => handleFeedback('like')}
                className={`p-1 hover:text-white transition-colors rounded hover:bg-neutral-800 ${feedback === 'like' ? 'text-green-500' : ''
                  }`}
                title="Like"
                aria-label="Like message"
              >
                <ThumbsUp size={14} />
              </button>

              <button
                onClick={() => handleFeedback('dislike')}
                className={`p-1 hover:text-white transition-colors rounded hover:bg-neutral-800 ${feedback === 'dislike' ? 'text-red-500' : ''
                  }`}
                title="Dislike"
                aria-label="Dislike message"
              >
                <ThumbsDown size={14} />
              </button>

              {onRegenerate && (
                <button
                  onClick={handleRegenerate}
                  className="p-1 hover:text-white transition-colors rounded hover:bg-neutral-800"
                  title="Regenerate"
                  aria-label="Regenerate response"
                >
                  <RefreshCw size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}











