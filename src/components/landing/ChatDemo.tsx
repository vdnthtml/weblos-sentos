import React, { useState, useEffect } from 'react';
import { Paperclip, ArrowUp } from 'lucide-react';
import Link from 'next/link';

type ChatDemoProps = {
    imageVariant?: 'snake' | 'pegasus';
};

const ChatDemo: React.FC<ChatDemoProps> = ({ imageVariant }) => {
    const [displayedText, setDisplayedText] = useState("");
    const [promptIndex, setPromptIndex] = useState(0);
    const [isTyping, setIsTyping] = useState(true);
    const panelImage =
        imageVariant === 'pegasus'
            ? "linear-gradient(180deg, rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.28)), url('/images/helixar-hero-pegasus.png')"
            : imageVariant === 'snake'
                ? "linear-gradient(180deg, rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.28)), url('/images/helixar-hero-snake.png')"
                : undefined;

    const prompts = [
        "Write my LinkedIn post about what we shipped this week",
        "Turn yesterday's build log into an X thread",
        "We just closed our first enterprise deal — post about it",
        "Keep my LinkedIn consistent while I focus on the product",
        "Post across LinkedIn and X while I'm heads down building",
        "Write something that sounds like me, not like AI"
    ];

    useEffect(() => {
        let timeoutId: NodeJS.Timeout;
        const currentPrompt = prompts[promptIndex];

        if (isTyping) {
            // Typing phase
            if (displayedText.length < currentPrompt.length) {
                // Calculate speed to finish in ~0.5s total
                // Minimum speed of 20ms to prevent instant appearance for short texts
                const totalDuration = 500;
                const charDelay = Math.max(20, totalDuration / currentPrompt.length);

                timeoutId = setTimeout(() => {
                    setDisplayedText(currentPrompt.slice(0, displayedText.length + 1));
                }, charDelay);
            } else {
                // Finished typing, wait before clearing
                timeoutId = setTimeout(() => {
                    setIsTyping(false);
                }, 3000);
            }
        } else {
            // Clearing phase (instant for "disappears")
            setDisplayedText("");
            setPromptIndex((prev) => (prev + 1) % prompts.length);
            setIsTyping(true);
        }

        return () => clearTimeout(timeoutId);
    }, [displayedText, isTyping, promptIndex]);

    return (
        <Link href="/auth/sign-up" className="block w-full">
            <div
                className={`hero-visual-panel ${imageVariant ? `hero-visual-panel-image hero-visual-panel-image-${imageVariant}` : ''} relative w-full group cursor-pointer`}
                style={panelImage ? { backgroundImage: panelImage, backgroundPosition: 'center', backgroundSize: 'cover', backgroundRepeat: 'no-repeat' } : undefined}
            >
                {!imageVariant && <span className="image-placeholder-label">[ image placeholder — updating soon ]</span>}

                {/* Floating Input Container at Center */}
                <div className="absolute inset-0 flex items-center justify-center p-4">
                    {/* Restricted max-width to match screenshot size */}
                    <div className="w-full max-w-[580px] relative">

                        {/* The Input Box - Compact Glassmorphism */}
                        <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-5 shadow-2xl transition-all duration-300 min-h-[150px] flex flex-col relative group/box hover:bg-white/30">
                            {/* Gradient Overlay for subtle tint */}
                            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-50/10 to-transparent pointer-events-none" />

                            <div className="flex-1 flex flex-col justify-between relative z-10">
                                <div className="w-full bg-transparent border-none outline-none text-gray-900 text-xl font-medium leading-relaxed tracking-tight min-h-[3.5rem]">
                                    {displayedText}
                                    <span className="inline-block w-0.5 h-6 bg-gray-900 ml-1 align-middle animate-pulse"></span>
                                </div>

                                <div className="flex justify-between items-end mt-2">
                                    <button type="button" className="text-gray-700 p-1.5 -ml-1.5 rounded-lg pointer-events-none">
                                        <Paperclip size={20} strokeWidth={2} className="transform -rotate-45" />
                                    </button>

                                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-black text-white shadow-sm group-hover:scale-110 transition-transform">
                                        <ArrowUp size={16} strokeWidth={3} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default ChatDemo;
