'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HelixarSidebar } from './HelixarSidebar';
import { HelixarChatMessage } from './HelixarChatMessage';
import { HelixarChatInput } from './HelixarChatInput';
import { ThinkingIndicator } from './ThinkingIndicator';
import { SettingsSection } from './SettingsModal';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    videoId?: string;
}

interface MobileChatLayoutProps {
    // Chat state
    messages: Message[];
    isLoading: boolean;
    isStreaming: boolean;

    // Chat history
    chatHistory: Array<{ id: string; title: string; date: string }>;
    conversationId: string | null;

    // User
    user: any;
    tier?: string;

    // Actions
    onSendMessage: (text: string, attachments?: File[]) => void;
    onNewChat: () => void;
    onSelectConversation: (id: string) => void;
    onDeleteConversation?: (id: string) => void;
    onRenameConversation?: (id: string, title: string) => void;
    onLogout: () => void;

    // Settings
    onOpenSettings: (section: SettingsSection) => void;

    // Refs
    messagesEndRef: React.RefObject<HTMLDivElement>;
}

export const MobileChatLayout: React.FC<MobileChatLayoutProps> = ({
    messages,
    isLoading,
    isStreaming,
    chatHistory,
    conversationId,
    user,
    tier,
    onSendMessage,
    onNewChat,
    onSelectConversation,
    onDeleteConversation,
    onRenameConversation,
    onLogout,
    onOpenSettings,
    messagesEndRef
}) => {
    const router = useRouter();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="flex flex-col h-[100dvh] w-full bg-black text-white overflow-hidden">

            {/* Mobile Header */}
            <header className="flex h-14 items-center justify-between px-4 shrink-0 bg-black border-b border-white/5 relative z-20">
                {/* Left: Hamburger Menu */}
                <button 
                    onClick={() => setIsSidebarOpen(true)} 
                    className="p-2 -ml-2 text-white/70 hover:text-white transition-colors"
                >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="3" y1="12" x2="21" y2="12" />
                        <line x1="3" y1="6" x2="21" y2="6" />
                        <line x1="3" y1="18" x2="21" y2="18" />
                    </svg>
                </button>

                {/* Center: Logo */}
                <div className="flex items-center gap-2">
                    <span className="font-bold text-lg tracking-tight">Helixar</span>
                </div>

                {/* Right: New Chat */}
                <button 
                    onClick={onNewChat} 
                    className="p-2 -mr-2 text-white/70 hover:text-white transition-colors"
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M12 5v14M5 12h14" />
                    </svg>
                </button>
            </header>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto w-full relative scroll-smooth no-scrollbar">
                <div className="px-4 pb-[180px] min-h-full flex flex-col">
                    {messages.length > 0 ? (
                        <div className="pt-4 space-y-4">
                            {messages.map((msg) => (
                                <HelixarChatMessage
                                    key={msg.id}
                                    message={msg}
                                    isStreaming={isStreaming && msg.id === messages[messages.length - 1]?.id && msg.role === 'assistant'}
                                />
                            ))}
                            {isLoading && !isStreaming && <ThinkingIndicator />}
                            <div ref={messagesEndRef} />
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center -mt-16">
                            <div className="mb-8 text-center">
                                <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Helixar</h1>
                                <p className="text-gray-500 text-sm">Your creative intelligence engine.</p>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Input Area - Fixed at bottom */}
            <div className="fixed bottom-0 left-0 right-0 bg-black border-t border-white/5 px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                <HelixarChatInput
                    onSend={onSendMessage}
                    disabled={isLoading}
                />
            </div>

            {/* Mobile Sidebar Drawer */}
            {isSidebarOpen && (
                <div className="fixed inset-0 z-[60] flex">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
                        onClick={() => setIsSidebarOpen(false)}
                    />

                    {/* Drawer Panel */}
                    <div className="relative w-[85%] max-w-[340px] h-full bg-black/95 backdrop-blur-xl shadow-2xl animate-in slide-in-from-left duration-300 flex flex-col">
                        {/* Close button */}
                        <button
                            onClick={() => setIsSidebarOpen(false)}
                            className="absolute top-4 right-4 p-2 text-white/50 hover:text-white z-10"
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Sidebar Content */}
                        <div className="flex-1 overflow-hidden">
                            <HelixarSidebar
                                chatHistory={chatHistory}
                                currentId={conversationId}
                                onSelect={(id) => { onSelectConversation(id); setIsSidebarOpen(false); }}
                                onDelete={onDeleteConversation}
                                onRename={onRenameConversation}
                                onNewChat={() => { onNewChat(); setIsSidebarOpen(false); }}
                                onToggleSidebar={() => setIsSidebarOpen(false)}
                                isCollapsed={false}
                                onOpenDashboard={() => { router.push('/dashboard'); setIsSidebarOpen(false); }}
                                onOpenSettings={(section) => { onOpenSettings(section); setIsSidebarOpen(false); }}
                                onLogout={onLogout}
                                tier={tier}
                                onUpgrade={() => { router.push('/pricing'); setIsSidebarOpen(false); }}
                                userName={user?.name}
                                userEmail={user?.email}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MobileChatLayout;
