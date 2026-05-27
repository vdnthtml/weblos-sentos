import React, { useEffect, useRef, type ReactNode } from 'react';
import ChatDemo from './ChatDemo';
import {
    ArrowRight,
    CheckCircle2,
    FileText,
    Github,
    Globe,
    Mail,
    MessageSquare,
    Send,
    Slack,
    type LucideIcon
} from 'lucide-react';
import Link from 'next/link';
import DistributionWorkflowDemo from './DistributionWorkflowDemo';
import DistributionSystemBento from './DistributionSystemBento';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MainContentProps {
    onSectionChange: (sectionId: string) => void;
    onOpenPricing: () => void;
}

const activityRows = [
    {
        title: "Captured today's build update",
        subtitle: "Slack standup, launch context, customer quote",
        status: "Done",
        state: "done"
    },
    {
        title: "Drafting channel-ready assets",
        subtitle: "LinkedIn post, X thread, Reddit prompt, SEO note",
        status: "Building",
        state: "active"
    },
    {
        title: "Queued for founder review",
        subtitle: "Approve, edit, or skip before anything ships",
        status: "Next",
        state: "next"
    }
];

const SmokedActivityConsole = () => {
    const reduceMotion = useReducedMotion();

    return (
        <div
            className="absolute left-1/2 top-1/2 w-[min(720px,calc(100%-32px))] -translate-x-1/2 -translate-y-1/2 md:w-[min(720px,calc(100%-64px))] xl:top-[54%]"
        >
            <motion.div
                className="relative overflow-hidden rounded-[28px] border border-white/18 bg-neutral-950/48 p-3 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_28px_80px_rgba(0,0,0,0.45)] backdrop-blur-2xl backdrop-saturate-150 sm:bg-neutral-950/35 sm:p-4"
                initial={reduceMotion ? false : { opacity: 0, y: 10, scale: 0.99 }}
                whileInView={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.18),rgba(255,255,255,0.04)_38%,rgba(255,255,255,0.01)_70%)]"
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-6 top-0 h-px bg-white/30"
                />

                <div className="relative flex items-start justify-between gap-5">
                    <div>
                        <p className="text-sm font-medium leading-none text-white/90 sm:text-[15px]">
                            Helixar is building
                        </p>
                        <p className="mt-1.5 text-xs leading-none text-white/45">
                            Connected to Slack + Telegram
                        </p>
                    </div>

                    <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-medium text-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <span className="relative flex size-2">
                            {!reduceMotion ? (
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />
                            ) : null}
                            <span className="relative inline-flex size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.45)]" />
                        </span>
                        Live now
                    </div>
                </div>

                <div className="relative mt-4 space-y-2">
                    {activityRows.map((item, index) => (
                        <motion.div
                            key={item.title}
                            className={`relative overflow-hidden rounded-2xl px-3.5 py-2.5 sm:px-4 ${item.state === 'active'
                                ? 'border border-white/22 bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_10px_30px_rgba(0,0,0,0.18)] sm:bg-white/[0.11]'
                                : 'border border-white/12 bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:bg-white/[0.065]'} ${index === 2 ? 'hidden sm:block' : ''}`}
                            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={reduceMotion ? { duration: 0 } : { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: index * 0.12 }}
                        >
                            {item.state === 'active' && !reduceMotion ? (
                                <motion.div
                                    aria-hidden
                                    className="absolute inset-y-0 -left-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                                    animate={{ x: ["0%", "420%"] }}
                                    transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
                                />
                            ) : null}
                            <div className="relative flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <p className="text-[13px] font-medium leading-snug text-white/90 sm:text-sm">
                                        {item.title}
                                    </p>
                                    <p className="mt-1 text-[11px] leading-snug text-white/55 sm:text-xs sm:text-white/45">
                                        {item.subtitle}
                                    </p>
                                    {item.state === 'active' ? (
                                        <div className="mt-2 flex items-center gap-2 text-[11px] leading-none text-white/48">
                                            <span>Building · adapting founder voice</span>
                                            <span className="flex items-center gap-0.5" aria-hidden>
                                                {[0, 1, 2].map((dot) => (
                                                    <motion.span
                                                        key={dot}
                                                        className="size-1 rounded-full bg-white/45"
                                                        animate={reduceMotion ? { opacity: 0.55 } : { opacity: [0.25, 0.8, 0.25] }}
                                                        transition={reduceMotion ? { duration: 0 } : { duration: 1.2, repeat: Infinity, delay: dot * 0.16 }}
                                                    />
                                                ))}
                                            </span>
                                        </div>
                                    ) : null}
                                </div>
                                <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium leading-none ${item.state === 'active'
                                    ? 'border-white/15 bg-white/[0.12] text-white/80'
                                    : 'border-white/10 bg-white/[0.08] text-white/48'}`}>
                                    {item.status}
                                </span>
                            </div>
                            {item.state === 'active' ? (
                                <div className="relative mt-2.5 h-px overflow-hidden rounded-full bg-white/10">
                                    <motion.div
                                        className="h-full rounded-full bg-white/55"
                                        initial={reduceMotion ? { width: "68%" } : { width: "28%" }}
                                        animate={{ width: "68%" }}
                                        transition={reduceMotion ? { duration: 0 } : { duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                                    />
                                </div>
                            ) : null}
                        </motion.div>
                    ))}
                </div>

                <div className="relative mt-4 rounded-2xl border border-white/12 bg-white/[0.095] px-3.5 py-2.5 text-xs leading-snug text-white/68 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:bg-white/[0.07] sm:px-4">
                    <div className="flex items-center justify-between gap-4">
                        <span className="font-medium text-white/78">Building distribution plan</span>
                        <span className="text-white/42">68%</span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                        <motion.div
                            className="h-full rounded-full bg-white/55"
                            initial={reduceMotion ? { width: "68%" } : { width: "28%" }}
                            animate={{ width: "68%" }}
                            transition={reduceMotion ? { duration: 0 } : { duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.28 }}
                        />
                    </div>
                    <p className="mt-2 text-white/48">
                        No daily prompting. No manual channel work.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

const integrationTools: Array<{ name: string; Icon?: LucideIcon; mark?: string }> = [
    { name: 'Slack', Icon: Slack },
    { name: 'Telegram', Icon: Send },
    { name: 'Notion', mark: 'N' },
    { name: 'Google Drive', Icon: FileText },
    { name: 'Linear', mark: 'L' },
    { name: 'GitHub', Icon: Github },
    { name: 'X', mark: 'X' },
    { name: 'LinkedIn', mark: 'in' },
    { name: 'Reddit', Icon: MessageSquare },
    { name: 'Site', Icon: Globe },
];

const dailyReviewRows = [
    { title: 'LinkedIn build story', status: 'Ready', ready: true },
    { title: 'X thread', status: 'Needs edit', ready: false },
    { title: 'Reddit prompt', status: 'Ready', ready: true },
];

const testimonialCards = [
    {
        quote: 'Helixar turned our launch notes into a week of distribution before I opened a blank doc.',
        attribution: 'Founder, B2B SaaS',
    },
    {
        quote: "I can't even tell if I wrote it or Helixar did.",
        attribution: 'Joseph, Founder, Cognition',
    },
    {
        quote: 'We stopped treating distribution like a second job.',
        attribution: 'Early access founder',
    },
];

const pageShell = 'mx-auto w-full max-w-[1240px] px-6 md:px-8 lg:px-10';
const wideShell = 'mx-auto w-full max-w-[1320px] px-6 md:px-8 lg:px-10';
const narrowShell = 'mx-auto w-full max-w-[820px] px-6 md:px-8';

function PageShell({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn(pageShell, className)}>{children}</div>;
}

function WideShell({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn(wideShell, className)}>{children}</div>;
}

function NarrowShell({ children, className }: { children: ReactNode; className?: string }) {
    return <div className={cn(narrowShell, className)}>{children}</div>;
}

function SectionHeader({
    title,
    body,
    className,
}: {
    title: string;
    body?: string;
    className?: string;
}) {
    return (
        <div className={cn('mx-auto max-w-3xl text-center', className)}>
            <h3 className="section-heading">{title}</h3>
            {body ? (
                <p className="section-subcopy mx-auto mt-5 max-w-2xl">
                    {body}
                </p>
            ) : null}
        </div>
    );
}

function FrostedCard({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'relative overflow-hidden rounded-[32px] border border-black/[0.08] bg-white/72 backdrop-blur-xl',
                'shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_24px_80px_rgba(0,0,0,0.075)]',
                className
            )}
        >
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.62),rgba(255,255,255,0.16)_46%,rgba(245,245,243,0.34))]"
            />
            <div className="relative z-10">{children}</div>
        </div>
    );
}

function IntegrationTile({ name, Icon, mark }: { name: string; Icon?: LucideIcon; mark?: string }) {
    return (
        <div className="relative z-10 flex min-h-[112px] flex-col items-center justify-center rounded-[24px] border border-black/[0.075] bg-white/82 px-3 py-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_16px_44px_rgba(17,17,16,0.06)]">
            <div className="flex size-11 items-center justify-center rounded-2xl border border-[#deded9] bg-[#fbfbfa] text-[#111110]">
                {Icon ? (
                    <Icon size={19} strokeWidth={1.9} />
                ) : (
                    <span className="font-[var(--font-display)] text-sm font-medium tracking-[-0.02em]">
                        {mark}
                    </span>
                )}
            </div>
            <span className="mt-3 text-xs font-medium text-[#6f6e69]">{name}</span>
        </div>
    );
}

function WorkflowDock() {
    const firstRow = integrationTools.slice(0, 5);
    const secondRow = integrationTools.slice(5);

    return (
        <FrostedCard className="w-full p-5 md:p-8 lg:p-12">
            <div
                aria-hidden
                className="absolute inset-x-[12%] top-1/2 h-px bg-gradient-to-r from-transparent via-[#111110]/16 to-transparent"
            />
            <div
                aria-hidden
                className="absolute inset-y-[18%] left-1/2 w-px bg-gradient-to-b from-transparent via-[#111110]/12 to-transparent"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/[0.035] blur-3xl"
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 md:gap-4">
                {firstRow.map((tool) => (
                    <IntegrationTile key={tool.name} {...tool} />
                ))}
            </div>

            <div className="relative my-8 flex justify-center md:my-10">
                <div className="relative z-20 flex min-w-[250px] items-center justify-center gap-4 rounded-[28px] border border-[#242421] bg-[#111110] px-6 py-5 text-white shadow-[0_28px_90px_rgba(17,17,16,0.24)]">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-white/10 font-[var(--font-display)] text-base font-medium">
                        H
                    </span>
                    <div>
                        <div className="text-base font-medium leading-none text-white/92">Helixar</div>
                        <div className="mt-2 text-xs leading-none text-white/52">Connected operating layer</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 md:gap-4">
                {secondRow.map((tool) => (
                    <IntegrationTile key={tool.name} {...tool} />
                ))}
            </div>
        </FrostedCard>
    );
}

function ReviewQueueCard({ className }: { className?: string }) {
    return (
        <FrostedCard className={cn('p-5 md:p-7 lg:p-8', className)}>
            <div className="flex items-start justify-between gap-6">
                <div>
                    <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#77756f]">
                        Today&apos;s review
                    </div>
                    <h4 className="mt-3 font-[var(--font-display)] text-[2rem] font-medium leading-[1.05] tracking-[-0.035em] text-[#111110] md:text-[2.45rem]">
                        Ready when you are.
                    </h4>
                </div>
                <span className="rounded-full border border-[#deded9] bg-white/82 px-3 py-1.5 text-xs font-medium text-[#56544f]">
                    20 min pass
                </span>
            </div>

            <div className="mt-8 space-y-3">
                {dailyReviewRows.map((item) => (
                    <div
                        key={item.title}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white/86 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.82),0_10px_28px_rgba(17,17,16,0.04)]"
                    >
                        <div className="flex min-w-0 items-center gap-3">
                            <CheckCircle2
                                size={16}
                                className={item.ready ? 'text-[#111110]' : 'text-[#b0aeaa]'}
                                strokeWidth={2}
                            />
                            <span className="truncate text-base font-medium text-[#111110]">
                                {item.title}
                            </span>
                        </div>
                        <span className={cn(
                            'shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium',
                            item.ready
                                ? 'border-[#d9d9d5] bg-[#111110] text-white'
                                : 'border-[#e6e6e2] bg-white/74 text-[#6f6e69]'
                        )}>
                            {item.status}
                        </span>
                    </div>
                ))}
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
                <Link
                    href="/auth/sign-up"
                    className="inline-flex items-center justify-center rounded-full bg-[#111110] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2a2a27]"
                >
                    Approve all
                </Link>
                <Link
                    href="/auth/sign-in"
                    className="inline-flex items-center justify-center rounded-full border border-[#d8d8d2] bg-white/80 px-5 py-3 text-sm font-medium text-[#111110] transition-colors hover:border-[#111110]"
                >
                    Edit
                </Link>
            </div>
        </FrostedCard>
    );
}

function SocialProofCards() {
    return (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {testimonialCards.map((card) => (
                <div
                    key={card.quote}
                    className="rounded-[26px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_60px_rgba(0,0,0,0.06)] md:p-7"
                >
                    <blockquote className="font-[var(--font-display)] text-[1.35rem] font-medium leading-[1.28] tracking-[-0.028em] text-[#111110]">
                        &quot;{card.quote}&quot;
                    </blockquote>
                    <div className="mt-8 text-sm font-medium text-[#5f5d57]">
                        {card.attribution}
                    </div>
                </div>
            ))}
        </div>
    );
}

const MainContent: React.FC<MainContentProps> = ({ onSectionChange, onOpenPricing }) => {
    const containerRef = useRef<HTMLElement>(null);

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

    const setRef = (el: HTMLElement | null, id: string) => {
        sectionRefs.current[id] = el;
    };

    return (
        <main
            ref={containerRef}
            className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar relative bg-[#fbfbfa] scroll-smooth"
        >
            <header className="sticky top-4 z-50 mt-4 pl-[76px] pr-4 md:px-8 lg:px-10">
                <div className="mx-auto flex h-12 w-full max-w-[1240px] items-center justify-between rounded-full border border-black/10 bg-white/82 px-4 shadow-[0_12px_36px_rgba(17,17,16,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl md:px-5">
                    <h1 className="helixar-logo-text">Helixar</h1>

                    <div className="flex items-center gap-2 md:gap-3">
                        <button
                            type="button"
                            onClick={onOpenPricing}
                            className="hidden text-sm font-medium text-neutral-700 transition-colors hover:text-neutral-950 md:block"
                        >
                            Pricing
                        </button>
                        <Link href="#use-cases" className="hidden rounded-full border border-black/[0.08] bg-white/70 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-black/25 hover:text-neutral-950 md:block">How it works</Link>
                        <Link href="/auth/sign-up" className="rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 whitespace-nowrap">
                            Join the waitlist
                        </Link>
                    </div>
                </div>
            </header>

            {/* Animated content wrapper - everything except header */}
            <div className="main-content-animated">
                {/* --- HERO SECTION (ID: Helixar) --- */}
                <section
                    id="cofounder" // Changed to match Sidebar ID
                    ref={(el) => setRef(el, 'cofounder')}
                    className="relative flex w-full flex-col justify-start border-b border-black/[0.08] pb-0 pt-12 md:pt-16 lg:pt-20"
                >
                    <PageShell className="z-10">
                        <h2 className="hero-heading">
                            You didn&apos;t start a company to become a content creator.
                        </h2>

                        <div className="mt-8 flex flex-col gap-6">
                            <p className="hero-subcopy">
                                But distribution still decides who wins. Helixar turns what your team is already building into posts, threads, and search-ready assets.
                            </p>

                            <div className="flex flex-wrap items-center gap-3">
                                <Link href="/auth/sign-up" className="inline-flex items-center justify-center rounded-full bg-[#111110] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2a2a27]">
                                    Join the waitlist
                                </Link>
                                <Link href="#use-cases" className="secondary-cta flex items-center gap-1.5 group w-max">
                                    See how it works
                                    <span className="group-hover:translate-x-1 transition-transform">›</span>
                                </Link>
                            </div>
                        </div>
                    </PageShell>

                    <div className="mt-14 border-t border-black/[0.08] bg-white py-5 md:mt-16 md:py-7">
                        <WideShell>
                        <ChatDemo imageVariant="pegasus" />
                        </WideShell>
                    </div>
                </section>

                {/* --- USE CASES SECTION (ID: use-cases) --- */}
                <section
                    id="use-cases"
                    ref={(el) => setRef(el, 'use-cases')}
                    className="scroll-mt-28 border-b border-black/[0.08] py-20 md:py-24 lg:py-28"
                >
                    <WideShell>
                        <DistributionSystemBento />
                    </WideShell>
                </section>

                {/* --- PRODUCT SECTION (ID: product) --- */}
                <section
                    id="product"
                    ref={(el) => setRef(el, 'product')}
                    className="border-b border-black/[0.08] bg-white py-14 md:py-[4.5rem] lg:py-20"
                >
                    <WideShell className="max-w-[1180px]">
                        <ChatDemo imageVariant="snake" />
                    </WideShell>
                </section>

                {/* --- COMMAND CENTER SECTION (ID: command-center) --- */}
                <section
                    id="command-center"
                    ref={(el) => setRef(el, 'command-center')}
                    className="border-b border-black/[0.08] bg-[#f7f7f5]/70 py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(320px,0.75fr)_minmax(0,1.25fr)] lg:gap-12 xl:gap-16">
                        <div className="w-full">
                            <h3 className="section-heading command-heading mb-6">
                                Distribution is the new moat. And it&apos;s eating your calendar.
                            </h3>
                            <p className="section-subcopy mb-8 max-w-[520px]">
                                You write the posts. You do the threads. You manage the SEO. You stay on Reddit. While you should be closing deals, talking to users, and building.
                            </p>

                            <div className="live-demo-label">Live demo</div>
                        </div>

                        <div className="w-full">
                            <DistributionWorkflowDemo />
                        </div>
                    </div>
                    </PageShell>
                </section>

                {/* --- AGENTS SECTION (ID: agents) --- */}
                <section
                    id="agents"
                    ref={(el) => setRef(el, 'agents')}
                    className="border-b border-black/[0.08] py-20 md:py-24 lg:py-28"
                >
                    <WideShell>
                    <h3 className="section-heading mb-12 text-center md:mb-16">
                        Connect once. It runs from there.
                    </h3>

                    <div className="grid w-full grid-cols-1 items-center gap-10 xl:grid-cols-12 xl:gap-12">
                        {/* Left Column: Visual (70% - 8 cols) */}
                        <div className="agents-visual-card relative aspect-[16/10] min-h-[520px] w-full overflow-hidden rounded-[30px] border border-black/10 shadow-[0_30px_90px_rgba(0,0,0,0.16)] group md:aspect-[4/3] xl:col-span-7 xl:h-[720px] xl:min-h-0">
                            <img
                                src="/images/helixar-agents-cathedral.jpg"
                                alt="Dark cathedral workspace"
                                className="agents-visual-image absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
                            />
                            <div className="agents-visual-scrim" />

                            <div
                                aria-hidden
                                className="absolute inset-0 bg-[radial-gradient(circle_at_50%_52%,rgba(255,255,255,0.10),transparent_26%),radial-gradient(ellipse_at_center,transparent_48%,rgba(0,0,0,0.34)_100%),linear-gradient(to_bottom,rgba(0,0,0,0.08),rgba(0,0,0,0.36))]"
                            />

                            <div
                                aria-hidden
                                className="absolute left-1/2 top-1/2 h-[360px] w-[min(760px,calc(100%-48px))] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/30 blur-3xl xl:top-[54%]"
                            />

                            <SmokedActivityConsole />
                        </div>

                        {/* Right Column: Text (30% - 4 cols) */}
                        <div className="flex flex-col items-start justify-center text-left xl:col-span-5">
                            <p className="agents-body-copy">
                                Plug Helixar into Slack or Telegram. It watches what your team is building, drafts across every channel, and gets sharper every week. By month two it sounds exactly like you.
                            </p>
                        </div>
                    </div>
                    </WideShell>
                </section>

                {/* --- INTEGRATIONS SECTION (ID: integrations) --- */}
                <section
                    id="integrations"
                    ref={(el) => setRef(el, 'integrations')}
                    className="border-b border-black/[0.08] bg-[#f7f7f5]/70 py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <SectionHeader
                        title="Lives inside your existing workflow."
                        body="Connect the tools your team already uses. Helixar turns the signal into distribution."
                    />

                    <div className="mt-12 md:mt-14">
                        <WorkflowDock />
                    </div>
                    </PageShell>
                </section>

                {/* --- RESULTS SECTION (ID: results) --- */}
                <section
                    id="results"
                    ref={(el) => setRef(el, 'results')}
                    className="border-b border-black/[0.08] py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <div className="grid grid-cols-1 items-center gap-12 rounded-[36px] border border-black/[0.08] bg-white p-6 shadow-[0_24px_80px_rgba(0,0,0,0.06)] md:p-10 lg:grid-cols-12 lg:gap-16 lg:p-12">
                        <div className="lg:col-span-6">
                            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#77756f]">
                                Final pass
                            </div>
                            <h3 className="section-heading mt-3 max-w-[560px]">
                                Your only job is the final pass.
                            </h3>
                            <p className="section-subcopy mt-5 max-w-[520px]">
                                Helixar drafts the work. You approve what ships.
                            </p>

                            <div className="mt-12 md:mt-14">
                                <div className="font-[var(--font-display)] text-[5rem] font-medium leading-none tracking-[-0.06em] text-[#111110] md:text-[7rem]">
                                    20 min
                                </div>
                                <div className="mt-3 text-[1.15rem] font-medium tracking-[-0.02em] text-[#111110]">
                                    daily review
                                </div>
                                <p className="mt-4 max-w-[420px] text-sm leading-6 text-[#6f6e69]">
                                    Approve what&apos;s ready. Edit what matters. Skip the rest.
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <ReviewQueueCard />
                        </div>
                    </div>
                    </PageShell>
                </section>

                {/* --- BLOG SECTION (ID: blog) --- */}
                <section
                    id="blog"
                    ref={(el) => setRef(el, 'blog')}
                    className="border-b border-black/[0.08] py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <SectionHeader title="Already running for founders who couldn&apos;t wait." />

                    <div className="mt-10 md:mt-12">
                        <SocialProofCards />
                    </div>
                    </PageShell>
                </section>

                <section className="py-16 md:py-20 lg:py-24">
                    <NarrowShell className="max-w-[1000px]">
                    <FrostedCard className="px-6 py-14 text-center md:px-12 md:py-[4.5rem] lg:py-20">
                        <h3 className="mx-auto max-w-3xl font-[var(--font-display)] text-[2.4rem] font-medium leading-[1.05] tracking-[-0.035em] text-[#111110] md:text-[4rem]">
                            Stop managing distribution manually.
                        </h3>
                        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-[#6f6e69]">
                            Connect your workspace. Review the drafts. Let Helixar run the loop.
                        </p>
                        <div className="mt-8">
                            <Link
                                href="/auth/sign-up"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111110] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2a2a27]"
                            >
                                Join the waitlist
                                <ArrowRight size={16} strokeWidth={2.2} />
                            </Link>
                        </div>
                    </FrostedCard>
                    </NarrowShell>
                </section>

                {/* Footer */}
                <footer className="border-t border-black/[0.08] py-10">
                    <PageShell>
                    <div className="flex flex-col gap-6 text-sm text-[#8b8984] md:flex-row md:items-center md:justify-between">
                        <div className="font-[var(--font-display)] text-base font-medium tracking-[-0.02em] text-[#111110]">
                            Helixar
                        </div>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                            <Link href="/pricing" className="transition-colors hover:text-[#111110]">
                                Pricing
                            </Link>
                            <Link href="#use-cases" className="transition-colors hover:text-[#111110]">
                                How it works
                            </Link>
                            <Link href="/auth/sign-up" className="transition-colors hover:text-[#111110]">
                                Join the waitlist
                            </Link>
                        </div>
                        <div className="flex items-center gap-4">
                            <a href="#" className="transition-colors hover:text-[#111110]" aria-label="Website">
                                <Globe size={18} />
                            </a>
                            <a href="#" className="transition-colors hover:text-[#111110]" aria-label="Slack">
                                <Slack size={18} />
                            </a>
                            <a href="#" className="transition-colors hover:text-[#111110]" aria-label="Email">
                                <Mail size={18} />
                            </a>
                        </div>
                    </div>
                    <div className="mt-8 text-xs text-[#aaa8a3]">
                        © 2026 Helixar. All rights reserved.
                    </div>
                    </PageShell>
                </footer>
            </div>
        </main>
    );
};

export default MainContent;
