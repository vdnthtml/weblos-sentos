import React, { useEffect, useRef, useState } from 'react';
import ChatDemo from './ChatDemo';
import { Globe, FileText, Mail, Slack, Zap, ArrowRight, LayoutTemplate } from 'lucide-react';
import { SiYoutube, SiTiktok, SiInstagram, SiNotion, SiGoogledrive, SiDropbox, SiApple, SiAdobepremierepro, SiBytedance, SiAdobe, SiVimeo } from 'react-icons/si';
import Link from 'next/link';
import { BentoCard, BentoGrid } from '@/components/ui/bento-grid';

interface MainContentProps {
    onSectionChange: (sectionId: string) => void;
    onOpenPricing: () => void;
}

type FeedItemState = 'hidden' | 'loading' | 'complete';

const feedRevealDelays = [0, 1800, 3600, 5200];

const feedItems = [
    {
        text: "Published LinkedIn post from yesterday's product update",
        subtext: "Drafted from your Slack standup — posted at 9am"
    },
    {
        text: "Generated 3 X threads from this week's build log",
        subtext: "Scheduled across the next 4 days"
    },
    {
        text: "Blog post drafted — SEO optimised, ready to review",
        subtext: "Built from your last LinkedIn post + comment signals"
    },
    {
        text: "Monitoring what your audience is engaging with",
        subtext: "Feeding next week's content queue automatically"
    }
];

type FeatureBentoVariant = 'channels' | 'team' | 'voice' | 'repurpose' | 'compound' | 'review';

const FeatureBentoBackground = ({ variant }: { variant: FeatureBentoVariant }) => {
    if (variant === 'channels') {
        return (
            <div className="absolute inset-0 bg-gradient-to-br from-[#fafafa] via-white to-[#f2f2f0]">
                <div className="absolute right-5 top-5 flex w-56 flex-wrap gap-2 opacity-80">
                    {['LinkedIn', 'X', 'Reddit', 'SEO', 'GEO'].map((channel) => (
                        <span key={channel} className="rounded-full border border-gray-200 bg-white/80 px-3 py-1 text-xs text-gray-600 shadow-sm">
                            {channel}
                        </span>
                    ))}
                </div>
                <div className="absolute left-6 top-8 h-24 w-24 rounded-full bg-black/[0.04]" />
            </div>
        );
    }

    if (variant === 'team') {
        return (
            <div className="absolute inset-0 bg-gradient-to-br from-white via-[#fbfbfa] to-[#f3f3f1]">
                <div className="absolute left-5 right-5 top-5 space-y-2 opacity-85">
                    {['Slack standup', 'Telegram note', 'Build log'].map((item) => (
                        <div key={item} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white/75 px-3 py-2 text-xs text-gray-600 shadow-sm">
                            <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                            {item}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (variant === 'voice') {
        return (
            <div className="absolute inset-0 bg-gradient-to-br from-[#fbfbfa] via-white to-[#f4f4f2]">
                <div className="absolute right-5 top-5 w-64 rounded-xl border border-gray-200 bg-white/80 p-4 text-sm leading-relaxed text-gray-500 shadow-sm">
                    “Sounds like us. Ship it.”
                </div>
                <div className="absolute left-6 top-10 h-px w-28 bg-gray-200" />
                <div className="absolute left-6 top-16 h-px w-20 bg-gray-200" />
            </div>
        );
    }

    if (variant === 'repurpose') {
        return (
            <div className="absolute inset-0 bg-gradient-to-br from-white via-[#fbfbfa] to-[#f3f3f1]">
                <div className="absolute left-5 right-5 top-6 flex flex-wrap items-center gap-2 opacity-85">
                    {['Post', 'Thread', 'Blog', 'Search'].map((step, index) => (
                        <React.Fragment key={step}>
                            <div className="rounded-lg border border-gray-200 bg-white/80 px-3 py-2 text-xs text-gray-600 shadow-sm">
                                {step}
                            </div>
                            {index < 3 ? <span className="text-xs text-gray-300">→</span> : null}
                        </React.Fragment>
                    ))}
                </div>
            </div>
        );
    }

    if (variant === 'compound') {
        return (
            <div className="absolute inset-0 bg-gradient-to-br from-[#fafafa] via-white to-[#f2f2f0]">
                <div className="absolute left-6 right-6 top-7 flex h-28 items-end gap-3 opacity-80">
                    {[34, 52, 44, 72, 86].map((height, index) => (
                        <div key={height} className="flex flex-1 items-end rounded-t-lg bg-black/[0.05]">
                            <div
                                className="w-full rounded-t-lg bg-black/[0.12]"
                                style={{ height: `${height}%` }}
                                aria-hidden="true"
                            />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="absolute inset-0 bg-gradient-to-br from-white via-[#fbfbfa] to-[#f3f3f1]">
            <div className="absolute right-5 top-5 w-56 space-y-2 opacity-85">
                {['Draft', 'Approve', 'Scheduled'].map((item) => (
                    <div key={item} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white/75 px-3 py-2 text-xs text-gray-600 shadow-sm">
                        <span className="h-3 w-3 rounded-full border border-[#16A34A] bg-[#16A34A]/10" />
                        {item}
                    </div>
                ))}
            </div>
        </div>
    );
};

const featureCards = [
    {
        name: 'Post across every channel without touching them',
        description: 'LinkedIn. X. Reddit. SEO. GEO. Helixar runs all of it — from one brain that knows your voice.',
        href: '#integrations',
        cta: 'See channels',
        Icon: Zap,
        background: <FeatureBentoBackground variant="channels" />
    },
    {
        name: 'It learns how your team thinks',
        description: 'Connect Slack or Telegram. Helixar watches what you’re building and writes from that — no prompting needed.',
        href: '#command-center',
        cta: 'See workflow',
        Icon: Globe,
        background: <FeatureBentoBackground variant="team" />
    },
    {
        name: 'Your voice. Not AI voice.',
        description: 'It reads everything you’ve published. Understands how you write. Every draft sounds like it came from you.',
        href: '#results',
        cta: 'See proof',
        Icon: FileText,
        background: <FeatureBentoBackground variant="voice" />
    },
    {
        name: 'One post. Five channels.',
        description: 'A LinkedIn post becomes an X thread. An X thread becomes a blog. A blog builds your AI search footprint. Nothing gets wasted.',
        href: '#product',
        cta: 'View loop',
        Icon: Zap,
        background: <FeatureBentoBackground variant="repurpose" />
    },
    {
        name: 'Distribution that compounds',
        description: 'Comment signals shape the next post. Engagement data sharpens what comes next. The longer it runs, the better it gets.',
        href: '#results',
        cta: 'See momentum',
        Icon: LayoutTemplate,
        background: <FeatureBentoBackground variant="compound" />
    },
    {
        name: "20 minutes a day. That's it.",
        description: 'Review drafts, approve or skip. You stay in control without being in the weeds.',
        href: '/pricing',
        cta: 'Get early access',
        Icon: ArrowRight,
        background: <FeatureBentoBackground variant="review" />
    }
];

const conversations = [
    {
        user: "We just shipped our waitlist feature. What should I post?",
        response: "Three angles — the build story for LinkedIn, the milestone number for X, and a question for Reddit r/startups. Want me to draft all three now?"
    },
    {
        user: "I haven't posted in 2 weeks. My pipeline is drying up.",
        response: "I've got it. Pulling from your last Slack standups — drafting 6 posts across LinkedIn and X. Ready to review in 3 minutes."
    },
    {
        user: "My competitor just raised $10M and is everywhere.",
        response: "Good. More noise for us to cut through. Here's a positioning post that doesn't mention them once — but makes them irrelevant."
    },
    {
        user: "Investors want distribution traction before our call Friday.",
        response: "On it. Scheduling a high-signal LinkedIn post for Thursday 8am, an X thread Wednesday night, and pulling your top content into a proof doc."
    }
];

const CommandCenterChatDemo = () => {
    const [conversationIndex, setConversationIndex] = useState(0);
    const [isVisible, setIsVisible] = useState(false);
    const [showResponse, setShowResponse] = useState(false);
    const [visibleWordCount, setVisibleWordCount] = useState(0);

    useEffect(() => {
        const timers: ReturnType<typeof setTimeout>[] = [];
        const currentConversation = conversations[conversationIndex];
        const words = currentConversation.response.split(' ');
        const responseStartDelay = 600;
        const wordRevealMs = 40;
        const streamDuration = words.length * wordRevealMs;
        const fadeOutDelay = responseStartDelay + streamDuration + 2000;

        const queue = (callback: () => void, delay: number) => {
            timers.push(setTimeout(callback, delay));
        };

        setIsVisible(false);
        setShowResponse(false);
        setVisibleWordCount(0);

        queue(() => setIsVisible(true), 0);
        queue(() => setShowResponse(true), responseStartDelay);

        words.forEach((_, index) => {
            queue(() => setVisibleWordCount(index + 1), responseStartDelay + ((index + 1) * wordRevealMs));
        });

        queue(() => setIsVisible(false), fadeOutDelay);
        queue(() => {
            setConversationIndex((current) => (current + 1) % conversations.length);
        }, fadeOutDelay + 400);

        return () => {
            timers.forEach(clearTimeout);
        };
    }, [conversationIndex]);

    const conversation = conversations[conversationIndex];
    const visibleResponse = conversation.response.split(' ').slice(0, visibleWordCount).join(' ');

    return (
        <div className={`mockup-chat-content ${isVisible ? 'mockup-chat-content-visible' : ''}`}>
            <div className="animated-user-bubble">
                {conversation.user}
            </div>

            {showResponse && (
                <div className="helixar-response">
                    <div className="helixar-avatar">H</div>
                    <div className="animated-response-text">
                        {visibleResponse}
                        <span className="chat-typing-cursor" />
                    </div>
                </div>
            )}
        </div>
    );
};

const MainContent: React.FC<MainContentProps> = ({ onSectionChange, onOpenPricing }) => {
    const containerRef = useRef<HTMLElement>(null);
    const [feedItemStates, setFeedItemStates] = useState<FeedItemState[]>(
        () => feedItems.map(() => 'hidden')
    );

    // Section refs
    const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});

    useEffect(() => {
        const observerOptions = {
            root: containerRef.current,
            threshold: 0.1, // Trigger earlier
            rootMargin: "-10% 0px -50% 0px"
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    onSectionChange(entry.target.id);
                }
            });
        }, observerOptions);

        Object.values(sectionRefs.current).forEach((el) => {
            if (el) observer.observe(el as Element);
        });

        return () => observer.disconnect();
    }, [onSectionChange]);

    useEffect(() => {
        const timers: ReturnType<typeof setTimeout>[] = [];

        const queue = (callback: () => void, delay: number) => {
            timers.push(setTimeout(callback, delay));
        };

        const runSequence = () => {
            setFeedItemStates(feedItems.map(() => 'hidden'));

            feedRevealDelays.forEach((delay, index) => {
                queue(() => {
                    setFeedItemStates((current) =>
                        current.map((state, itemIndex) => itemIndex === index ? 'loading' : state)
                    );
                }, delay);

                queue(() => {
                    setFeedItemStates((current) =>
                        current.map((state, itemIndex) => itemIndex === index ? 'complete' : state)
                    );
                }, delay + 1200);
            });

            queue(runSequence, 8600);
        };

        runSequence();

        return () => {
            timers.forEach(clearTimeout);
        };
    }, []);

    const setRef = (el: HTMLElement | null, id: string) => {
        sectionRefs.current[id] = el;
    };

    return (
        <main
            ref={containerRef}
            className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar relative bg-white scroll-smooth"
        >
            {/* Header with border removed */}
            <header className="flex justify-between items-center sticky top-4 mx-4 md:mx-8 lg:mx-[72px] mt-4 py-3 px-5 md:px-6 lg:px-8 rounded-full bg-white/78 backdrop-blur-2xl border border-white/70 shadow-[0_12px_40px_rgba(17,17,16,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] z-50 transition-all">
                <h1 className="helixar-logo-text">Helixar</h1>

                <div className="flex items-center gap-4 md:gap-4">
                    <Link
                        href="/pricing"
                        className="hidden md:block text-[15px] font-normal text-gray-900 hover:text-black transition-colors mr-2"
                    >
                        Pricing
                    </Link>
                    <Link href="/auth/sign-in" className="hidden md:block text-[15px] font-normal text-gray-900 border border-gray-200 px-5 py-2 rounded-full hover:border-gray-900 transition-all">How it works</Link>
                    <Link href="/auth/sign-up" className="text-[15px] font-medium bg-black text-white px-6 py-2.5 rounded-full hover:bg-gray-800 transition-colors shadow-sm hover:shadow-md whitespace-nowrap">
                        Get early access
                    </Link>
                </div>
            </header>

            {/* Animated content wrapper - everything except header */}
            <div className="main-content-animated">
                {/* --- HERO SECTION (ID: Helixar) --- */}
                <section
                    id="cofounder" // Changed to match Sidebar ID
                    ref={(el) => setRef(el, 'cofounder')}
                    className="flex flex-col pt-8 md:pt-12 pb-0 w-full justify-start relative"
                >
                    <div className="flex flex-col gap-6 max-w-[850px] z-10 px-12 md:px-16 lg:px-[100px]">
                        <h2 className="hero-heading">
                            You didn&apos;t start a company to become a content creator.
                        </h2>

                        <div className="flex flex-col gap-5 mt-0">
                            <p className="hero-subcopy">
                                Helixar runs your entire distribution — so you&apos;re back to building, selling, and talking to users.
                            </p>

                            <a href="#" className="secondary-cta flex items-center gap-1.5 group w-max">
                                See how it works
                                <span className="group-hover:translate-x-1 transition-transform">›</span>
                            </a>
                        </div>
                    </div>

                    {/* Black horizontal line above image */}
                    <div className="w-full border-t border-gray-200 mt-16 md:mt-20 mb-1 px-1"></div>

                    {/* Chat demo with balanced padding */}
                    <div className="p-6">
                        <ChatDemo imageVariant="pegasus" />
                    </div>

                    {/* Black horizontal line below image */}
                    <div className="w-full border-b border-gray-200 mt-1 px-1"></div>
                </section>

                {/* --- USE CASES SECTION (ID: use-cases) --- */}
                <section
                    id="use-cases"
                    ref={(el) => setRef(el, 'use-cases')}
                    className="px-6 md:px-8 lg:px-16 py-16 md:py-24 border-t border-gray-100 max-w-[1600px] mx-auto w-full"
                >
                    <h3 className="feature-section-heading">
                        Everything running. Nothing manual.
                    </h3>

                    <BentoGrid className="mx-auto max-w-[1200px] auto-rows-[21rem] gap-5">
                        {featureCards.map((feature) => (
                            <BentoCard key={feature.name} {...feature} />
                        ))}
                    </BentoGrid>
                </section>

                {/* --- PRODUCT SECTION (ID: product) --- */}
                <section
                    id="product"
                    ref={(el) => setRef(el, 'product')}
                    className="px-6 md:px-8 lg:px-16 py-16 md:py-24 border-t border-gray-100 max-w-[1400px] mx-auto w-full"
                >
                    <div className="p-1">
                        <ChatDemo imageVariant="snake" />
                    </div>
                </section>

                {/* --- COMMAND CENTER SECTION (ID: command-center) --- */}
                <section
                    id="command-center"
                    ref={(el) => setRef(el, 'command-center')}
                    className="px-6 md:px-8 lg:px-16 py-16 md:py-24 border-t border-gray-100 max-w-[1400px] mx-auto w-full"
                >
                    <div className="flex flex-col xl:flex-row gap-12 md:gap-16 items-start">
                        <div className="flex-1 xl:sticky xl:top-32 w-full">
                            <h3 className="section-heading command-heading mb-6">
                                Distribution is the new moat. And it&apos;s eating your calendar.
                            </h3>
                            <p className="section-subcopy mb-8">
                                You write the posts. You do the threads. You manage the SEO. You stay on Reddit. While you should be closing deals, talking to users, and building.
                            </p>

                            <div className="live-demo-label">Live demo</div>
                        </div>

                        <div className="flex-[1.5] w-full">
                            <div className="mockup-panel">
                                <div className="mockup-chrome">
                                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                                </div>
                                <CommandCenterChatDemo />
                            </div>
                        </div>
                    </div>
                </section>

                {/* --- AGENTS SECTION (ID: agents) --- */}
                <section
                    id="agents"
                    ref={(el) => setRef(el, 'agents')}
                    className="px-6 md:px-8 lg:px-16 py-16 md:py-24 border-t border-gray-100 max-w-[1400px] mx-auto w-full flex flex-col items-center"
                >
                    <h3 className="section-heading text-center mb-12 md:mb-16">
                        Connect once. It runs from there.
                    </h3>

                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 md:gap-16 items-stretch w-full">
                        {/* Left Column: Visual (70% - 8 cols) */}
                        <div className="relative rounded-2xl overflow-hidden aspect-[16/10] md:aspect-[2/1] xl:aspect-auto xl:h-[80vh] xl:col-span-8 group w-full min-h-[500px]">
                            {/* Background Pixel Art */}
                            <img
                                src="/images/landscape.jpeg"
                                alt="Nature"
                                className="absolute inset-0 w-full h-full object-cover pixelated-img transition-transform duration-1000 group-hover:scale-105"
                            />

                            {/* Floating Activity Feed */}
                            <div className="absolute inset-0 flex items-center justify-center p-4 md:p-8">
                                <div className="activity-panel w-full max-w-xl">
                                    <div className="activity-header">
                                        <span>Live Activity Feed</span>
                                        <div className="flex gap-1.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-red-400/80"></div>
                                            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/80"></div>
                                            <div className="w-2.5 h-2.5 rounded-full bg-green-400/80"></div>
                                        </div>
                                    </div>
                                    <div>
                                        {feedItems.map((item, idx) => {
                                            const state = feedItemStates[idx] ?? 'hidden';
                                            const isLoading = state === 'loading';
                                            const isComplete = state === 'complete';
                                            const isOngoing = idx === feedItems.length - 1 && isComplete;

                                            return (
                                                <div key={idx} className={`activity-row activity-row-${state}`}>
                                                    <div className="flex-shrink-0">
                                                        <span className={`activity-dot ${isLoading ? 'activity-dot-loading' : ''} ${isOngoing ? 'activity-dot-ongoing' : ''}`} />
                                                    </div>
                                                    <div>
                                                        <div className={`activity-title ${isLoading ? 'activity-title-loading' : ''}`}>{item.text}</div>
                                                        <div className={`activity-subtitle ${isLoading ? 'activity-subtitle-loading' : isComplete ? 'activity-subtitle-complete' : ''}`}>{item.subtext}</div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Column: Text (30% - 4 cols) */}
                        <div className="flex flex-col justify-end items-start text-left xl:col-span-4 py-4">
                            <p className="agents-body-copy">
                                Plug Helixar into Slack or Telegram. It watches what your team is building, drafts across every channel, and gets sharper every week. By month two it sounds exactly like you.
                            </p>
                        </div>
                    </div>
                </section>

                {/* --- INTEGRATIONS SECTION (ID: integrations) --- */}
                <section
                    id="integrations"
                    ref={(el) => setRef(el, 'integrations')}
                    className="integrations-section px-6 md:px-8 lg:px-16 w-full flex flex-col items-center"
                >
                    <h3 className="section-heading text-center mb-4">
                        Lives inside your existing workflow
                    </h3>
                    <p className="section-subcopy text-center mb-12 md:mb-16">
                        Connects to where your team already works
                    </p>

                    <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
                        {[
                            { name: 'Slack', icon: SiYoutube, color: 'text-[#FF0000]', bg: 'bg-red-50' },
                            { name: 'Telegram', icon: SiTiktok, color: 'text-[#000000]', bg: 'bg-gray-50' },
                            { name: 'LinkedIn', icon: SiInstagram, color: 'text-[#E4405F]', bg: 'bg-pink-50' },
                            { name: 'X (Twitter)', icon: SiNotion, color: 'text-[#000000]', bg: 'bg-gray-50' },
                            { name: 'Reddit', icon: SiGoogledrive, color: 'text-[#4285F4]', bg: 'bg-blue-50' },
                            { name: 'Notion', icon: SiNotion, color: 'text-[#000000]', bg: 'bg-gray-50' },
                            { name: 'Google Drive', icon: SiDropbox, color: 'text-[#0061FF]', bg: 'bg-blue-50' },
                            { name: 'WordPress', icon: SiApple, color: 'text-[#000000]', bg: 'bg-gray-50' },
                            { name: 'Dropbox', icon: SiAdobepremierepro, color: 'text-[#9999FF]', bg: 'bg-indigo-50' },
                            { name: 'Google Search Console', icon: SiBytedance, color: 'text-[#000000]', bg: 'bg-gray-50' },
                            { name: ' ', icon: SiAdobe, color: 'text-[#FF0000]', bg: 'bg-red-50' },
                            { name: '  ', icon: SiVimeo, color: 'text-[#1AB7EA]', bg: 'bg-sky-50' },
                        ].map((tool) => (
                            <div key={tool.name} className="integration-tile group">
                                <tool.icon className={`w-8 h-8 ${tool.color} transition-transform group-hover:scale-110`} />
                                <span className="integration-label">{tool.name}</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* --- RESULTS SECTION (ID: results) --- */}
                <section
                    id="results"
                    ref={(el) => setRef(el, 'results')}
                    className="px-6 md:px-8 lg:px-16 py-24 md:py-32 border-t border-gray-100 max-w-[1400px] mx-auto w-full"
                >
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-16 md:gap-20">
                        {/* Stats */}
                        <div className="flex flex-col gap-10 md:gap-12">
                            <div>
                                <h4 className="stat-number">—</h4>
                                <p className="stat-label">posts published for founders (placeholder — to be updated)</p>
                            </div>
                            <div>
                                <h4 className="stat-number">20 min</h4>
                                <p className="stat-label">average daily review time per founder</p>
                            </div>
                        </div>

                        {/* Testimonial */}
                        <div className="testimonial-card flex flex-col justify-center">
                            <div className="flex items-center gap-4 mb-6 md:mb-8">
                                <div className="joseph-avatar">J</div>
                                <div>
                                    <div className="testimonial-name">Joseph</div>
                                    <div className="testimonial-title">Founder, Cognition</div>
                                </div>
                            </div>
                            <blockquote className="testimonial-quote">
                                &quot;I can&apos;t even tell if I wrote it or Helixar did.&quot;
                            </blockquote>
                        </div>
                    </div>
                </section>

                {/* --- BLOG SECTION (ID: blog) --- */}
                <section
                    id="blog"
                    ref={(el) => setRef(el, 'blog')}
                    className="px-6 md:px-8 lg:px-16 py-16 md:py-24 border-t border-gray-100 max-w-[1400px] mx-auto w-full"
                >
                    <h3 className="section-heading mb-10 md:mb-12">
                        Already running for the founders who couldn&apos;t wait.
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            { title: "From zero to consistent presence across LinkedIn and X in 3 weeks", author: "Joseph · Founder, Cognition", color: "bg-blue-500" },
                            { title: "White-labelled Helixar for their entire team", author: "Ziaf · Founder (company name coming)", color: "bg-green-700" },
                            { title: "Closed two inbound leads from content Helixar wrote", author: "Early access founder (placeholder — to be updated)", color: "bg-pink-300" }
                        ].map((post, idx) => (
                            <div key={idx} className="editorial-card group cursor-pointer">
                                <div className="editorial-image-placeholder">
                                </div>
                                <h4 className="editorial-card-title leading-tight group-hover:underline decoration-1 underline-offset-4">
                                    {post.title}
                                </h4>
                                <p className="editorial-card-byline">{post.author}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Footer */}
                <footer className="landing-footer px-6 md:px-8 lg:px-16 mt-12">
                    <div className="landing-footer-marquee" aria-hidden="true">
                        <div className="landing-footer-marquee-track">
                            <span>Helixar</span>
                            <span>Distribution that compounds</span>
                            <span>Founder voice</span>
                            <span>Every channel in sync</span>
                            <span>Helixar</span>
                            <span>Distribution that compounds</span>
                            <span>Founder voice</span>
                            <span>Every channel in sync</span>
                        </div>
                    </div>
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="text-center md:text-left">
                            © 2026 Helixar. All rights reserved.
                        </div>
                        <div className="flex gap-6">
                            <a href="#" className="text-gray-500 hover:text-black transition-colors"><Globe size={20} /></a>
                            <a href="#" className="text-gray-500 hover:text-black transition-colors"><Slack size={20} /></a>
                            <a href="#" className="text-gray-500 hover:text-black transition-colors"><Mail size={20} /></a>
                        </div>
                    </div>
                </footer>
            </div>
        </main>
    );
};

export default MainContent;
