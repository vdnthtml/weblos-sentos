'use client';
import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { HelixarSidebar } from '@/components/chat/HelixarSidebar';
import { SettingsModal, SettingsSection } from '@/components/chat/SettingsModal';

interface GeminiLayoutProps {
  children: React.ReactNode;
}

export function GeminiLayout({ children }: GeminiLayoutProps) {

  const router = useRouter();
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>('appearance');
  const [chatHistory, setChatHistory] = useState<Array<{ id: string; title: string; date: string }>>([]);
  const [isLoadingMoreChats, setIsLoadingMoreChats] = useState(false);
  const [hasMoreChats, setHasMoreChats] = useState(true);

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
      }
    } catch (error) {
      console.error('❌ Failed to load chat history:', error);
    }
  }, [user]);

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

  // Load conversation
  const handleLoadConversation = (conversationId: string) => {
    router.push(`/chat?conversation=${conversationId}`);
  };

  // New chat
  const handleNewChat = () => {
    router.push('/chat');
  };

  // Load history on mount
  React.useEffect(() => {
    if (user) {
      loadChatHistory();
    }
  }, [user, loadChatHistory]);

  return (
    <div className="flex h-screen bg-[#131314] text-[#E3E3E3] overflow-hidden">
      <aside className={`
        relative h-full transition-all duration-300 ease-in-out shrink-0 border-r border-[#1a1a1a]
        ${isSidebarOpen ? 'w-[260px]' : 'w-[68px]'}
      `}>
        <HelixarSidebar
          chatHistory={chatHistory}
          currentId={null}
          onSelect={handleLoadConversation}
          onNewChat={handleNewChat}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isCollapsed={!isSidebarOpen}
          onDelete={(id: string) => console.log('Delete', id)} // Placeholder
          onRename={(id: string, title: string) => console.log('Rename', id, title)} // Placeholder
          onOpenDashboard={() => router.push('/dashboard')}
          onOpenProjects={() => router.push('/projects')}
          onOpenHistory={() => router.push('/dashboard/history')}
          onOpenSettings={(section: any) => {
            setSettingsSection(section || 'appearance');
            setIsSettingsOpen(true);
          }}
          onOpenVoice={() => console.log('Voice feature coming soon')}
        />
      </aside>

      <div className="flex-1 flex flex-col relative h-full overflow-hidden">
        {children}
      </div>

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
