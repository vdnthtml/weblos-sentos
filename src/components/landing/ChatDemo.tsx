import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';

import { cn } from '@/lib/utils';
import { BOOKING_URL } from '@/lib/marketing';

type ChatDemoProps = {
    imageVariant?: 'snake' | 'pegasus';
    ctaHref?: string;
};

type TypewriterPhase = 'typing' | 'pausing' | 'deleting';

const heroPhrases = [
    'Launch this across LinkedIn and X.',
];

const snakePhrases = [
    'Keep LinkedIn and X moving from one campaign brief',
    'Draft replies with the right tone and guardrails',
    'Approve posts, reposts, and quote posts before they ship',
];

const commandStatusCards = [
    { label: 'Campaign', value: 'Product launch', status: 'Running' },
    { label: 'Accounts', value: '12 connected', status: 'Active' },
    { label: 'Approval queue', value: '8 waiting', status: 'Review' },
    { label: 'Live replies', value: 'LinkedIn + X', status: 'Live' },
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

function CampaignCommandPanel({ phrases }: { phrases: string[] }) {
    const { displayedText, isComplete, showCursor } = useTypewriterLoop({ phrases });

    return (
        <div className="relative">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                        Command center
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs font-medium text-white/76">
                            LinkedIn
                        </span>
                        <span className="rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs font-medium text-white/76">
                            X
                        </span>
                        <span className="rounded-full border border-white/12 bg-white/10 px-3 py-1 text-xs font-medium text-white/76">
                            Replies live
                        </span>
                    </div>
                </div>

                <span
                    className={cn(
                        'rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                        isComplete
                            ? 'border-white/18 bg-white text-black'
                            : 'border-white/12 bg-white/10 text-white/62'
                    )}
                >
                    Status: running
                </span>
            </div>

            <div className="mt-5 rounded-[22px] border border-white/12 bg-black/20 px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:px-5">
                <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/38">
                    Campaign input
                </div>
                <div className="mt-2 min-h-[64px] max-w-[36rem] text-[1rem] font-medium leading-[1.45] tracking-[-0.01em] text-white/90 sm:text-[1.25rem]">
                    {displayedText}
                    {showCursor ? (
                        <span className="ml-1 inline-block h-5 w-px translate-y-1 bg-white/75 animate-pulse sm:h-6" />
                    ) : null}
                </div>

                <div className="mt-4 flex justify-end">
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

            <div className="mt-3 grid grid-cols-2 gap-2">
                {commandStatusCards.map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-white/10 bg-white/[0.075] px-3 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.075)] sm:px-3.5 sm:py-3"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <span className="text-[12px] font-medium leading-tight text-white/84 sm:text-[13px]">{item.label}</span>
                            <span className="rounded-full border border-white/10 bg-white/[0.08] px-2 py-0.5 text-[10px] font-medium text-white/54">
                                {item.status}
                            </span>
                        </div>
                        <p className="mt-1 text-xs leading-5 text-white/42">{item.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

const ChatDemo: React.FC<ChatDemoProps> = ({ imageVariant, ctaHref = BOOKING_URL }) => {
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
        <Link href={ctaHref} className="block w-full">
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

                            <CampaignCommandPanel phrases={phrases} />
                        </div>
                    </motion.div>
                </div>
            </div>
        </Link>
    );
};

export default ChatDemo;
