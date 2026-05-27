import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';

import { cn } from '@/lib/utils';

type ChatDemoProps = {
    imageVariant?: 'snake' | 'pegasus';
};

type TypewriterPhase = 'typing' | 'pausing' | 'deleting';

const heroPhrases = [
    "Turn this week's build log into launch posts",
    'Write my LinkedIn post about what we shipped this week',
    'Make this sound like us - not like AI',
];

const snakePhrases = [
    'Keep my LinkedIn voice, but make it sharper',
    'Rewrite this like me - not like AI',
    'Turn this into a founder thread',
];

function useTypewriterLoop({
    phrases,
    typeSpeed = 38,
    deleteSpeed = 18,
    pauseMs = 1200,
}: {
    phrases: string[];
    typeSpeed?: number;
    deleteSpeed?: number;
    pauseMs?: number;
}) {
    const reduceMotion = useReducedMotion();
    const [phraseIndex, setPhraseIndex] = useState(0);
    const [displayedText, setDisplayedText] = useState('');
    const [phase, setPhase] = useState<TypewriterPhase>('typing');
    const phrasesKey = phrases.join('|');

    useEffect(() => {
        setPhraseIndex(0);
        setDisplayedText(reduceMotion ? phrases[0] ?? '' : '');
        setPhase(reduceMotion ? 'pausing' : 'typing');
    }, [phrasesKey, phrases, reduceMotion]);

    useEffect(() => {
        if (reduceMotion || phrases.length === 0) {
            return;
        }

        const currentPhrase = phrases[phraseIndex] ?? '';
        let timeout: ReturnType<typeof setTimeout> | undefined;

        if (phase === 'typing') {
            if (displayedText.length < currentPhrase.length) {
                timeout = setTimeout(() => {
                    setDisplayedText(currentPhrase.slice(0, displayedText.length + 1));
                }, typeSpeed);
            } else {
                timeout = setTimeout(() => setPhase('pausing'), typeSpeed);
            }
        }

        if (phase === 'pausing') {
            timeout = setTimeout(() => setPhase('deleting'), pauseMs);
        }

        if (phase === 'deleting') {
            if (displayedText.length > 0) {
                timeout = setTimeout(() => {
                    setDisplayedText(currentPhrase.slice(0, displayedText.length - 1));
                }, deleteSpeed);
            } else {
                timeout = setTimeout(() => {
                    setPhraseIndex((index) => (index + 1) % phrases.length);
                    setPhase('typing');
                }, 180);
            }
        }

        return () => {
            if (timeout) clearTimeout(timeout);
        };
    }, [deleteSpeed, displayedText, pauseMs, phase, phraseIndex, phrases, reduceMotion, typeSpeed]);

    return {
        displayedText,
        isComplete: reduceMotion || phase === 'pausing',
        showCursor: !reduceMotion,
    };
}

function TypewriterPrompt({ phrases }: { phrases: string[] }) {
    const { displayedText, isComplete, showCursor } = useTypewriterLoop({ phrases });

    return (
        <div className="relative flex min-h-[112px] flex-col justify-between sm:min-h-[118px]">
            <div className="max-w-[34rem] text-[1.08rem] font-medium leading-[1.45] tracking-[-0.01em] text-white/90 sm:text-[1.35rem]">
                {displayedText}
                {showCursor ? (
                    <span className="ml-1 inline-block h-5 w-px translate-y-1 bg-white/75 animate-pulse sm:h-6" />
                ) : null}
            </div>

            <div className="mt-5 flex justify-end">
                <span
                    className={cn(
                        'flex size-9 items-center justify-center rounded-full shadow-sm transition-all duration-300',
                        isComplete
                            ? 'bg-white text-black group-hover:scale-105'
                            : 'bg-white/58 text-black/45'
                    )}
                    aria-label={isComplete ? 'Prompt ready' : 'Prompt typing'}
                >
                    <ArrowUp size={16} strokeWidth={3} />
                </span>
            </div>
        </div>
    );
}

const ChatDemo: React.FC<ChatDemoProps> = ({ imageVariant }) => {
    const reduceMotion = useReducedMotion();
    const phrases = useMemo(
        () => (imageVariant === 'snake' ? snakePhrases : heroPhrases),
        [imageVariant]
    );
    const panelImage =
        imageVariant === 'pegasus'
            ? "linear-gradient(180deg, rgba(0, 0, 0, 0.04), rgba(0, 0, 0, 0.24)), url('/images/helixar-hero-pegasus.png')"
            : imageVariant === 'snake'
                ? "linear-gradient(180deg, rgba(0, 0, 0, 0.04), rgba(0, 0, 0, 0.28)), url('/images/helixar-hero-snake.png')"
                : undefined;

    return (
        <Link href="/auth/sign-up" className="block w-full">
            <div
                className={cn(
                    'hero-visual-panel relative w-full cursor-pointer overflow-hidden border border-black/10 group',
                    imageVariant ? `hero-visual-panel-image hero-visual-panel-image-${imageVariant}` : ''
                )}
                style={panelImage ? { backgroundImage: panelImage, backgroundPosition: imageVariant === 'pegasus' ? 'center 48%' : 'center', backgroundSize: 'cover', backgroundRepeat: 'no-repeat' } : undefined}
            >
                {!imageVariant && <span className="image-placeholder-label">[ image placeholder - updating soon ]</span>}

                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.07),transparent_30%),linear-gradient(to_bottom,rgba(0,0,0,0.04),rgba(0,0,0,0.46))]"
                />

                <div className="absolute inset-0 flex items-center justify-center p-4 sm:p-6">
                    <motion.div
                        className="relative w-[min(680px,calc(100%-8px))] sm:w-[min(680px,calc(100%-48px))]"
                        initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.99 }}
                        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, margin: '-80px' }}
                        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <div className="relative overflow-hidden rounded-[28px] border border-white/15 bg-neutral-950/35 px-5 py-5 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_24px_70px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150 sm:px-6 sm:py-5">
                            <div
                                aria-hidden
                                className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.16),rgba(255,255,255,0.045)_42%,rgba(255,255,255,0.012)_72%)]"
                            />

                            <TypewriterPrompt phrases={phrases} />
                        </div>
                    </motion.div>
                </div>
            </div>
        </Link>
    );
};

export default ChatDemo;
