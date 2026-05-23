'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { HelixarSidebar } from '../chat/HelixarSidebar';
import { SettingsSection } from '../chat/SettingsModal';

interface MobileDashboardShellProps {
    children: React.ReactNode;
    user: any;
    tier?: string;
    onLogout: () => void;
    onOpenSettings: (section: SettingsSection) => void;
}

export const MobileDashboardShell: React.FC<MobileDashboardShellProps> = ({
    children,
    user,
    tier,
    onLogout,
    onOpenSettings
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

                {/* Center: Title */}
                <div className="flex items-center gap-2">
                    <span className="font-bold text-lg tracking-tight">Dashboard</span>
                </div>

                {/* Right: Back to Chat */}
                <button 
                    onClick={() => router.push('/chat')} 
                    className="p-2 -mr-2 text-white/70 hover:text-white transition-colors"
                >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                </button>
            </header>

            {/* Main Content (Dashboard) */}
            <main className="flex-1 overflow-y-auto w-full relative scroll-smooth no-scrollbar">
                {children}
            </main>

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
                                chatHistory={[]}
                                currentId={null}
                                onSelect={() => {}}
                                onNewChat={() => { router.push('/chat'); setIsSidebarOpen(false); }}
                                onToggleSidebar={() => setIsSidebarOpen(false)}
                                isCollapsed={false}
                                onOpenDashboard={() => setIsSidebarOpen(false)}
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

export default MobileDashboardShell;
