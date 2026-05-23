
import React, { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
    onSend: (text: string) => void;
    disabled: boolean;
    centered?: boolean;
    onOpenUpload?: () => void;
}

export const HelixarChatInput: React.FC<ChatInputProps> = ({ onSend, disabled, centered, onOpenUpload }) => {
    const [text, setText] = useState('');
    const [showModelMenu, setShowModelMenu] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
        }
    }, [text]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setShowModelMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = () => {
        if (text.trim() && !disabled) {
            onSend(text);
            setText('');
            if (textareaRef.current) textareaRef.current.style.height = 'auto';
            setShowModelMenu(false);
        }
    };

    return (
        <div className={`relative ${centered ? 'w-full max-w-3xl' : 'w-full max-w-3xl mx-auto'}`} ref={menuRef}>
            {/* Model Selector Menu */}
            {showModelMenu && (
                <div className="absolute bottom-full right-0 mb-3 w-[260px] bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl shadow-2xl py-1 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200 overflow-hidden">
                    <div className="px-1 space-y-0.5">
                        <div className="px-3 py-2 hover:bg-white/5 rounded-lg cursor-pointer flex items-center gap-3 group">
                            <div className="text-[#8e8e93] group-hover:text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2v20M2 12h20" /><path d="m18 18 4 4" /><path d="m18 6 4-4" /><path d="m6 18-4 4" /><path d="m6 6-4-4" /></svg></div>
                            <div>
                                <div className="text-[13px] text-white font-medium">Auto</div>
                                <div className="text-[11px] text-[#8e8e93]">Chooses Fast or Expert</div>
                            </div>
                        </div>
                        <div className="px-3 py-2 bg-white/10 rounded-lg cursor-pointer flex items-center gap-3">
                            <div className="text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg></div>
                            <div className="flex-1">
                                <div className="text-[13px] text-white font-medium">Fast</div>
                                <div className="text-[11px] text-[#8e8e93]">Quick responses by 4.1</div>
                            </div>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-white"><polyline points="20 6 9 17 4 12" /></svg>
                        </div>
                        <div className="px-3 py-2 hover:bg-white/5 rounded-lg cursor-pointer flex items-center gap-3 group">
                            <div className="text-[#8e8e93] group-hover:text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="7" /><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" /></svg></div>
                            <div>
                                <div className="text-[13px] text-white font-medium">Expert</div>
                                <div className="text-[11px] text-[#8e8e93]">Thinks hard</div>
                            </div>
                        </div>
                        <div className="px-3 py-2 hover:bg-white/5 rounded-lg cursor-pointer flex items-center gap-3 group">
                            <div className="text-[#8e8e93] group-hover:text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></svg></div>
                            <div>
                                <div className="text-[13px] text-white font-medium">Grok 4.1 Thinking</div>
                                <div className="text-[11px] text-[#8e8e93]">Thinks fast</div>
                            </div>
                        </div>
                        <div className="px-3 py-2 opacity-40 cursor-not-allowed flex items-center gap-3">
                            <div className="text-[#8e8e93]"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg></div>
                            <div>
                                <div className="text-[13px] text-[#8e8e93] font-medium">Heavy</div>
                                <div className="text-[11px] text-[#555]">Team of experts</div>
                            </div>
                        </div>
                    </div>

                    <div className="my-1 border-t border-[#2a2a2a]"></div>

                    <div className="px-1 pb-0.5">
                        <div className="px-3 py-2 hover:bg-white/5 rounded-lg cursor-pointer flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                                <div className="flex items-center justify-center w-[18px] h-[18px] text-[#8e8e93] font-bold text-[10px] border border-[#555] rounded-sm">G</div>
                                <div>
                                    <div className="text-[13px] text-white font-medium">SuperGrok</div>
                                    <div className="text-[11px] text-[#8e8e93]">Unlock extended capabilities</div>
                                </div>
                            </div>
                            <button className="text-[10px] font-bold bg-white text-black px-2 py-0.5 rounded-full hover:bg-neutral-200">Upgrade</button>
                        </div>
                        <div className="px-3 py-2 hover:bg-white/5 rounded-lg cursor-pointer flex items-center justify-between group">
                            <div className="flex items-center gap-3">
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#8e8e93]"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
                                <div>
                                    <div className="text-[13px] text-white font-medium">Custom Instructions</div>
                                    <div className="text-[11px] text-[#8e8e93]">Not set</div>
                                </div>
                            </div>
                            <button className="text-[10px] font-bold text-[#8e8e93] border border-[#333] px-2 py-0.5 rounded-full group-hover:border-[#777] group-hover:text-white transition-colors">Customize</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Pill Input */}
            <div className={`
        relative flex items-center w-full bg-[#101010] border border-white/10 rounded-[26px] transition-all shadow-lg
        focus-within:ring-1 focus-within:ring-[#333]
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}>
                {/* Left: Paperclip Button */}
                <button
                    onClick={onOpenUpload}
                    className="pl-4 pr-3 py-3 text-[#777] hover:text-white transition-colors"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" /></svg>
                </button>

                <textarea
                    ref={textareaRef}
                    rows={1}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="How can Helixar help?"
                    className="flex-1 bg-transparent border-none focus:ring-0 text-[16px] py-4 px-0 resize-none max-h-[200px] no-scrollbar text-white placeholder-[#555] font-normal leading-relaxed"
                />

                {/* Right Group: Action Button */}
                <div className="flex items-center gap-2 pr-2.5">
                    {/* Dynamic Action Button: Voice (Coming Soon) or Send */}
                    <div className="relative group">
                        <button
                            onClick={text.trim() ? handleSend : undefined}
                            disabled={disabled || !text.trim()}
                            title={text.trim() ? 'Send message' : 'Voice input coming soon'}
                            className={`
                   w-9 h-9 flex items-center justify-center rounded-full transition-all shrink-0
                   ${text.trim()
                                    ? 'bg-white text-black hover:bg-neutral-200 active:scale-95'
                                    : 'bg-[#1e1e1e] text-[#555] cursor-not-allowed'
                                }
                 `}
                        >
                            {text.trim() ? (
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
                            ) : (
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="22" /></svg>
                            )}
                        </button>
                        {/* Coming Soon tooltip for mic */}
                        {!text.trim() && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-[#1a1a1a] border border-white/10 rounded text-[10px] text-neutral-400 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                Coming soon
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="text-center mt-3">
                <p className="text-[11px] text-[#444] font-medium tracking-wide">
                    Helixar can make mistakes. Check important info.
                </p>
            </div>
        </div>
    );
};
