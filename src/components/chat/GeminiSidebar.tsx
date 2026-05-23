'use client';
import React, { useRef, useEffect } from 'react';
import { Menu, PenSquare, Activity, Settings, ChevronRight, MoreVertical, Upload, History, Loader2, LayoutDashboard } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';

interface GeminiSidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  onNewChat: () => void;
  conversations: Array<{ id: string; title: string; date?: string }>;
  currentConversationId: string | null;
  onLoadConversation: (id: string) => void;
  onLoadMoreChats?: () => void;
  isLoadingMore?: boolean;
  hasMoreChats?: boolean;
}

export function GeminiSidebar({
  isOpen,
  toggleSidebar,
  onNewChat,
  conversations,
  currentConversationId,
  onLoadConversation,
  onLoadMoreChats,
  isLoadingMore = false,
  hasMoreChats = true
}: GeminiSidebarProps) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const chatListRef = useRef<HTMLDivElement>(null);

  // Lazy loading: Detect when user scrolls to bottom
  useEffect(() => {
    const chatListElement = chatListRef.current;
    if (!chatListElement || !onLoadMoreChats) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = chatListElement;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50;

      if (isNearBottom && hasMoreChats && !isLoadingMore && onLoadMoreChats) {
        onLoadMoreChats();
      }
    };

    chatListElement.addEventListener('scroll', handleScroll);
    return () => chatListElement.removeEventListener('scroll', handleScroll);
  }, [hasMoreChats, isLoadingMore, onLoadMoreChats]);

  if (!isOpen) {
    return (
      <div className="fixed top-4 left-4 z-50">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-full hover:bg-[#28292A] text-[#C4C7C5] transition-colors"
          aria-label="Open sidebar"
        >
          <Menu size={24} />
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ x: -320 }}
      animate={{ x: 0 }}
      exit={{ x: -320 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="h-screen w-[320px] bg-[#1E1F20] flex flex-col flex-shrink-0 border-r border-[#2C2C2E]"
    >
      {/* Header */}
      <div className="px-4 py-4 flex items-center justify-between">
        <button
          onClick={toggleSidebar}
          className="p-2 -ml-2 rounded-full hover:bg-[#333537] text-[#E3E3E3] transition-colors"
          aria-label="Close sidebar"
        >
          <Menu size={20} />
        </button>

        {/* Logo */}
        <div className="flex items-center gap-2">
          <Image
            src="/helixar-logo.png?v=2"
            alt="Helixar"
            width={24}
            height={24}
            className="rounded"
          />
          <span className="text-sm font-medium text-[#E3E3E3]">Helixar</span>
        </div>
      </div>

      {/* New Chat & Analysis Buttons */}
      <div className="px-4 mb-2">
        <button
          onClick={onNewChat}
          className="group w-full flex items-center justify-between py-2 pr-2 rounded-full hover:bg-[#28292A] text-[#E3E3E3] transition-colors"
        >
          <div className="flex items-center gap-3 px-3 py-1">
            <PenSquare size={18} />
            <span className="text-sm font-medium">New chat</span>
          </div>
        </button>

        <button
          onClick={() => router.push('/analysis')}
          className="group w-full flex items-center justify-between py-2 pr-2 rounded-full hover:bg-[#28292A] text-[#E3E3E3] transition-colors mt-1"
        >
          <div className="flex items-center gap-3 px-3 py-1">
            <Upload size={18} />
            <span className="text-sm font-medium">Analysis</span>
          </div>
        </button>

        <button
          onClick={() => router.push('/dashboard')}
          className="group w-full flex items-center justify-between py-2 pr-2 rounded-full hover:bg-[#28292A] text-[#E3E3E3] transition-colors mt-1"
        >
          <div className="flex items-center gap-3 px-3 py-1">
            <LayoutDashboard size={18} />
            <span className="text-sm font-medium">Dashboard</span>
          </div>
        </button>

        <button
          onClick={() => router.push('/dashboard/history')}
          className="group w-full flex items-center justify-between py-2 pr-2 rounded-full hover:bg-[#28292A] text-[#E3E3E3] transition-colors mt-1"
        >
          <div className="flex items-center gap-3 px-3 py-1">
            <History size={18} />
            <span className="text-sm font-medium">History</span>
          </div>
        </button>

        {(!user?.tier || user.tier === 'free') ? (
          <button
            onClick={() => router.push('/pricing')}
            className="group w-full flex items-center justify-between py-2 pr-2 rounded-full hover:bg-[#28292A] text-[#E3E3E3] transition-colors mt-1"
          >
            <div className="flex items-center gap-3 px-3 py-1">
              <Activity size={18} className="text-purple-400" />
              <span className="text-sm font-medium bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Get Premium</span>
            </div>
          </button>
        ) : (
          <div className="group w-full flex items-center justify-between py-2 pr-2 rounded-full mt-1 cursor-default">
            <div className="flex items-center gap-3 px-3 py-1">
              <Activity size={18} className="text-green-400" />
              <span className="text-sm font-bold text-green-400">PRO Plan</span>
            </div>
          </div>
        )}
      </div>

      {/* Conversation List */}
      <div
        ref={chatListRef}
        className="flex-1 overflow-y-auto px-4 custom-scrollbar"
      >


        {/* Recent Chats */}
        {conversations.length > 0 && (
          <div className="mt-2">
            <div className="py-2 text-sm font-medium text-[#E3E3E3] mb-1">Chats</div>
            <div className="space-y-0.5">
              {conversations.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => onLoadConversation(conv.id)}
                  className={`w-full text-left flex items-center justify-between px-3 py-2 rounded-full text-[14px] transition-colors group ${currentConversationId === conv.id
                    ? 'bg-[#004A77]/30 text-[#A8C7FA] font-medium'
                    : 'text-[#C4C7C5] hover:bg-[#28292A] hover:text-[#E3E3E3]'
                    }`}
                >
                  <span className="truncate flex-1 pr-2">{conv.title}</span>
                  {currentConversationId === conv.id && (
                    <div className="w-2 h-2 rounded-full bg-[#A8C7FA] shrink-0"></div>
                  )}
                  {currentConversationId !== conv.id && (
                    <MoreVertical size={14} className="opacity-0 group-hover:opacity-100 text-[#C4C7C5] shrink-0" />
                  )}
                </button>
              ))}

              {/* Loading indicator for lazy loading */}
              {isLoadingMore && (
                <div className="flex items-center justify-center py-3">
                  <Loader2 className="w-4 h-4 animate-spin text-neutral-500" />
                </div>
              )}

              {/* End of chats indicator */}
              {!hasMoreChats && conversations.length > 20 && (
                <p className="text-xs text-neutral-600 text-center py-2">No more chats</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer - User Profile and Settings */}
      <div className="p-4 mt-auto border-t border-[#2C2C2E]">
        {user && (
          <div className="mb-2">
            <div className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-[#28292A] transition-colors mb-1">
              <div className="w-8 h-8 rounded-full bg-green-700 flex items-center justify-center text-sm font-bold text-white">
                {user.name?.[0] || user.email?.[0] || 'U'}
              </div>
              {user.name || user.email ? (
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[#E3E3E3] truncate">
                    {user.name || user.email?.split('@')[0]}
                  </div>
                  {user.name && user.email && (
                    <div className="text-xs text-[#C4C7C5] truncate">{user.email}</div>
                  )}
                </div>
              ) : null}
            </div>

            <button
              onClick={() => {
                logout();
              }}
              className="w-full text-left px-2 py-2 rounded-lg text-sm text-[#E3E3E3] hover:bg-[#28292A] transition-colors"
            >
              Logout
            </button>
          </div>
        )}

        <button
          onClick={() => router.push('/dashboard/settings')}
          className="w-full flex items-center gap-3 px-2 py-2 rounded-lg text-sm text-[#E3E3E3] hover:bg-[#28292A] transition-colors font-medium"
        >
          <Settings size={20} className="text-[#C4C7C5]" />
          <span>Settings and help</span>
        </button>
      </div>
    </motion.div>
  );
}




