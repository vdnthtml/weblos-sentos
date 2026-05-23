'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Plus, Send, X, Video, Paperclip } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Attachment {
  mimeType: string;
  data: string;
  name?: string;
}

interface ChatInputAreaProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  uploadedVideoIds: string[];
  includeVideoContext: boolean;
  setIncludeVideoContext: (value: boolean) => void;
  onOpenUploadModal?: () => void;
  setInputValueRef?: React.MutableRefObject<((value: string) => void) | null>;
}

export function ChatInputArea({
  onSendMessage,
  isLoading,
  uploadedVideoIds,
  includeVideoContext,
  setIncludeVideoContext,
  onOpenUploadModal,
  setInputValueRef
}: ChatInputAreaProps) {
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Expose setInput function to parent via ref
  useEffect(() => {
    if (setInputValueRef) {
      setInputValueRef.current = (value: string) => {
        setInput(value);
        // Focus the textarea after setting value
        setTimeout(() => {
          textareaRef.current?.focus();
        }, 0);
      };
    }
    return () => {
      if (setInputValueRef) {
        setInputValueRef.current = null;
      }
    };
  }, [setInputValueRef]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSend = () => {
    if ((!input.trim() && attachments.length === 0) || isLoading) return;
    onSendMessage(input);
    setInput('');
    setAttachments([]);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      
      reader.onloadend = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        
        setAttachments(prev => [...prev, {
          mimeType: file.type,
          data: base64Data,
          name: file.name
        }]);
      };
      
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const hasContent = input.trim().length > 0 || attachments.length > 0;

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 pb-4 sm:pb-6">
      {/* Video Context Indicator */}
      {uploadedVideoIds.length > 0 && includeVideoContext && (
        <div className="mb-2 sm:mb-3 text-xs">
          <div className="flex items-start gap-2 px-2 sm:px-3 py-2 rounded-lg bg-gradient-to-r from-blue-600/20 to-violet-600/20 border border-blue-500/30">
            <Video className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="text-neutral-300 font-medium mb-1">
                {uploadedVideoIds.length === 1 ? 'Discussing 1 video:' : `Discussing ${uploadedVideoIds.length} videos:`}
              </div>
              <div className="flex flex-wrap gap-1">
                {uploadedVideoIds.map((vid, idx) => (
                  <a
                    key={vid}
                    href={`/analysis/${vid}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 transition-colors text-xs"
                    title={`Open ${vid} analysis`}
                  >
                    <Video className="w-3 h-3" />
                    Video {idx + 1}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Input Container */}
      <div className="bg-[#1E1F20] rounded-[28px] p-2 ring-1 ring-white/5 focus-within:ring-white/20 transition-all duration-300">
        {/* Attachment Previews */}
        {attachments.length > 0 && (
          <div className="flex gap-2 px-3 pt-3 pb-1 overflow-x-auto">
            {attachments.map((att, idx) => (
              <div key={idx} className="relative group shrink-0">
                <div 
                  className="w-16 h-16 rounded-lg bg-cover bg-center border border-gray-600" 
                  style={{
                    backgroundImage: att.mimeType.startsWith('image') 
                      ? `url(data:${att.mimeType};base64,${att.data})` 
                      : undefined 
                  }}
                >
                  {!att.mimeType.startsWith('image') && (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 break-all p-1">
                      {att.name || 'File'}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => removeAttachment(idx)}
                  className="absolute -top-1 -right-1 bg-gray-700 rounded-full p-0.5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove attachment"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Row */}
        <div className="flex items-end gap-1.5 sm:gap-2 p-2">
          {/* Plus Button for Attachments */}
          <button 
            onClick={() => {
              if (onOpenUploadModal) {
                onOpenUploadModal();
              } else {
                fileInputRef.current?.click();
              }
            }}
            className="p-2 sm:p-2.5 rounded-full hover:bg-[#28292A] text-[#C4C7C5] hover:text-white transition-colors shrink-0"
            title="Add attachment"
            aria-label="Add attachment"
          >
            <Plus size={18} className="sm:w-5 sm:h-5" />
          </button>
          
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*,video/*"
            onChange={handleFileSelect}
          />

          {/* Video Context Toggle */}
          {uploadedVideoIds.length > 0 && (
            <button
              onClick={() => setIncludeVideoContext(!includeVideoContext)}
              className={cn(
                "px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-all flex items-center gap-1.5 flex-shrink-0 text-xs font-medium",
                includeVideoContext
                  ? "bg-gradient-to-r from-blue-600 to-violet-600 text-white"
                  : "bg-neutral-700 text-neutral-400 hover:text-white"
              )}
              title={includeVideoContext ? "Video context enabled" : "Video context disabled"}
            >
              <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">{includeVideoContext ? "ON" : "OFF"}</span>
            </button>
          )}

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Helixar"
            className="flex-1 bg-transparent text-[#E3E3E3] placeholder-[#C4C7C5] resize-none outline-none py-2 sm:py-3 px-1 sm:px-2 max-h-[200px] overflow-y-auto text-sm sm:text-base"
            rows={1}
            disabled={isLoading}
          />

          {/* Send Button */}
          <button 
            onClick={handleSend}
            disabled={isLoading || !hasContent}
            className={cn(
              "p-2 sm:p-2.5 rounded-full transition-all duration-200 shrink-0",
              isLoading || !hasContent
                ? 'bg-transparent text-gray-500 cursor-not-allowed' 
                : 'bg-white text-black hover:bg-gray-200'
            )}
            title="Send message"
            aria-label="Send message"
          >
            <Send size={16} className={cn("sm:w-[18px] sm:h-[18px]", isLoading ? "animate-pulse" : "")} />
          </button>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="text-center mt-2">
        <p className="text-[10px] text-gray-500">
          Helixar can make mistakes, so double-check it.
        </p>
      </div>
    </div>
  );
}




