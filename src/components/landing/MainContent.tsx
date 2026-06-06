import React, { useEffect, useRef, type ReactNode } from 'react';
import ChatDemo from './ChatDemo';
import {
    ArrowRight,
    CheckCircle2,
    FileText,
    Globe,
    MessageSquare,
    Send,
    Slack,
    type LucideIcon
} from 'lucide-react';
import Link from 'next/link';
import DistributionSystemBento from './DistributionSystemBento';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { BOOKING_URL, MARKETING_NAV_ITEMS } from '@/lib/marketing';

interface MainContentProps {
    onSectionChange: (sectionId: string) => void;
}

const activityRows = [
    {
        title: "Accounts connected",
        subtitle: "LinkedIn and X permissioned",
        status: "Ready",
        state: "done"
    },
    {
        title: "Brand voice loaded",
        subtitle: "Founder and team tones matched",
        status: "Loaded",
        state: "active"
    },
    {
        title: "Campaign brief added",
        subtitle: "Launch context is in",
        status: "Added",
        state: "next"
    },
    {
        title: "Reply rules set",
        subtitle: "Guardrails before work ships",
        status: "Rules",
        state: "next"
    },
    {
        title: "Approval flow ready",
        subtitle: "Sensitive actions wait",
        status: "Review",
        state: "next"
    },
    {
        title: "Distribution running",
        subtitle: "Posts and replies keep moving",
        status: "Live",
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
                            Campaign live
                        </p>
                        <p className="mt-1.5 text-xs leading-none text-white/45">
                            LinkedIn + X connected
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
                                : 'border border-white/12 bg-white/[0.09] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:bg-white/[0.065]'} ${index > 3 ? 'hidden sm:block' : ''}`}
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
                                            <span>Connected - rules applied</span>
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
                        <span className="font-medium text-white/78">Campaign coverage</span>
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
                        Approved work keeps moving.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

const integrationTools: Array<{ name: string; Icon?: LucideIcon; mark?: string }> = [
    { name: 'Slack', Icon: Slack },
    { name: 'Telegram', Icon: Send },
    { name: 'WhatsApp', Icon: MessageSquare },
    { name: 'Notion', mark: 'N' },
    { name: 'Google Drive', Icon: FileText },
    { name: 'X', mark: 'X' },
    { name: 'LinkedIn', mark: 'in' },
    { name: 'Site', Icon: Globe },
    { name: 'Linear', mark: 'L' },
    { name: 'CRM', mark: 'CRM' },
];

const dailyReviewRows = [
    { title: 'LinkedIn post', type: 'Post', status: 'Ready', ready: true },
    { title: 'X reply', type: 'Reply', status: 'Needs review', ready: false },
    { title: 'Quote post', type: 'Quote', status: 'Approved', ready: true },
    { title: 'Founder repost', type: 'Repost', status: 'Ready', ready: true },
    { title: 'Sales comment', type: 'Comment', status: 'Edit', ready: false },
    { title: 'DM draft', type: 'DM', status: 'Needs review', ready: false },
];

const liveReplyFlow = ['Post detected', 'Context pulled', 'Reply drafted', 'Review', 'Posted'];

const liveReplyRows = [
    {
        title: 'New post from target account',
        detail: 'Relevant conversation is moving now.',
        status: 'Live',
        active: true,
    },
    {
        title: 'Topic match: AI security',
        detail: 'Campaign context is pulled in.',
        status: 'Context',
        active: true,
    },
    {
        title: 'Tone: founder voice',
        detail: 'Voice and guardrails are matched.',
        status: 'Tone',
        active: true,
    },
    {
        title: 'Draft ready',
        detail: 'Reply is short, useful, and tied to the campaign.',
        status: 'Draft',
        active: true,
    },
    {
        title: 'Needs review',
        detail: 'Sensitive reply waits for the final pass.',
        status: 'Review',
        active: false,
    },
];

const campaignAccountCards = [
    { title: 'Brand', body: 'Main narrative.', state: 'Ready', offset: 'md:translate-y-5' },
    { title: 'Founder', body: 'Founder voice.', state: 'Live', offset: 'md:-translate-y-3' },
    { title: 'Team', body: 'Team proof.', state: 'Queued', offset: 'md:translate-y-7' },
    { title: 'Sales', body: 'Live comments.', state: 'Review', offset: 'md:-translate-y-2' },
    { title: 'Leaders', body: 'Approved angle.', state: 'Ready', offset: 'md:translate-y-4' },
    { title: 'Partners', body: 'Shared reach.', state: 'Queued', offset: 'md:-translate-y-4' },
];

const teamCards = [
    {
        title: 'For founders',
        body: 'Stay visible without living on LinkedIn and X.',
        meta: ['1-3 accounts', 'Voice active'],
    },
    {
        title: 'For teams',
        body: 'Run campaigns without chasing everyone manually.',
        meta: ['10-50 accounts', 'Campaign live'],
    },
    {
        title: 'For companies',
        body: 'Add approvals, account rules, and reporting as you scale.',
        meta: ['50+ accounts', 'Rules + reporting'],
    },
];

const connectionCards = [
    {
        title: 'Accounts',
        body: 'LinkedIn and X profiles connected with permission.',
    },
    {
        title: 'Context',
        body: 'Docs, notes, launches, and voice pulled in.',
    },
    {
        title: 'Rules',
        body: 'Approvals and guardrails set before anything ships.',
    },
];

const commandMetrics = [
    { label: 'Accounts active', value: '42' },
    { label: 'Replies drafted', value: '128' },
    { label: 'Approvals pending', value: '14' },
    { label: 'Posts queued', value: '36' },
    { label: 'Reposts ready', value: '22' },
    { label: 'Meetings influenced', value: '3' },
];

const ruleCards = [
    {
        title: 'Account permissions',
        body: 'Choose who can post, reply, repost, or only draft.',
    },
    {
        title: 'Approval paths',
        body: 'Route sensitive actions before they go live.',
    },
    {
        title: 'Voice control',
        body: 'Keep each account sounding like itself.',
    },
    {
        title: 'Audit trail',
        body: 'See what was drafted, approved, skipped, and posted.',
    },
];

const ruleRows = [
    'Auto-approve low-risk replies',
    'Review executive posts',
    'Block restricted topics',
    'Require approval for DMs',
    'Keep account voice',
];

const reportingMetrics = [
    { label: 'Reach', value: '8.4k' },
    { label: 'Replies', value: '84' },
    { label: 'Reposts', value: '22' },
    { label: 'Accounts active', value: '42' },
    { label: 'Profile visits', value: '310' },
    { label: 'Meetings', value: '3' },
    { label: 'Pipeline notes', value: '7' },
];

const useCaseCards = [
    {
        title: 'Product launches',
        body: 'Turn one launch into posts, replies, reposts, and team distribution.',
        dark: true,
    },
    {
        title: 'Category awareness',
        body: 'Show up in the conversations your market already follows.',
    },
    {
        title: 'Founder presence',
        body: 'Keep the founder voice active without daily manual posting.',
    },
    {
        title: 'Sales visibility',
        body: 'Help sellers engage around target accounts and live conversations.',
    },
    {
        title: 'Events',
        body: 'Coordinate pre-event, live-event, and post-event coverage.',
    },
    {
        title: 'Company announcements',
        body: 'Keep brand, leaders, and teams aligned around one message.',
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
        <div className="relative z-10 flex min-h-[112px] flex-col items-center justify-center rounded-[24px] border border-white/18 bg-white/[0.095] px-3 py-5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_18px_54px_rgba(0,0,0,0.18)] backdrop-blur-2xl">
            <div className="flex size-11 items-center justify-center rounded-2xl border border-white/18 bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
                {Icon ? (
                    <Icon size={19} strokeWidth={1.9} />
                ) : (
                    <span className="font-[var(--font-display)] text-sm font-medium tracking-[-0.02em]">
                        {mark}
                    </span>
                )}
            </div>
            <span className="mt-3 text-xs font-medium text-white/68">{name}</span>
        </div>
    );
}

function WorkflowDock() {
    const firstRow = integrationTools.slice(0, 5);
    const secondRow = integrationTools.slice(5);

    return (
        <div className="relative w-full overflow-hidden rounded-[36px] border border-white/16 bg-neutral-950/36 p-5 text-white shadow-[0_34px_110px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl md:p-8 lg:p-12">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.13),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.018)_48%,rgba(0,0,0,0.26))]"
            />
            <div
                aria-hidden
                className="absolute inset-x-[10%] top-1/2 h-px bg-gradient-to-r from-transparent via-white/28 to-transparent"
            />
            <div
                aria-hidden
                className="absolute inset-y-[14%] left-1/2 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent"
            />
            <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.08] blur-3xl"
            />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 md:gap-4">
                {firstRow.map((tool) => (
                    <IntegrationTile key={tool.name} {...tool} />
                ))}
            </div>

            <div className="relative my-8 flex justify-center md:my-10">
                <div className="relative z-20 flex min-w-[250px] items-center justify-center gap-4 rounded-[28px] border border-white/18 bg-black/88 px-6 py-5 text-white shadow-[0_30px_96px_rgba(0,0,0,0.42)] backdrop-blur-2xl">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-white/[0.12] font-[var(--font-display)] text-base font-medium">
                        H
                    </span>
                    <div>
                        <div className="text-base font-medium leading-none text-white/92">Helixar</div>
                        <div className="mt-2 text-xs leading-none text-white/52">Accounts connected</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5 md:gap-4">
                {secondRow.map((tool) => (
                    <IntegrationTile key={tool.name} {...tool} />
                ))}
            </div>
        </div>
    );
}

function LiveReplyFeed() {
    const reduceMotion = useReducedMotion();

    return (
        <div className="relative overflow-hidden rounded-[36px] border border-white/16 bg-neutral-950/32 p-3 text-white shadow-[0_30px_100px_rgba(0,0,0,0.32)] backdrop-blur-xl md:p-4">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_0%,rgba(255,255,255,0.16),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.035)_48%,rgba(0,0,0,0.26))]"
            />
            <div className="relative overflow-hidden rounded-[28px] border border-white/28 bg-white/[0.11] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_24px_70px_rgba(0,0,0,0.16)] backdrop-blur-2xl md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                            Live feed
                        </div>
                        <h4 className="mt-2 font-[var(--font-display)] text-[2rem] font-medium leading-[1.05] tracking-[-0.035em] text-white md:text-[2.65rem]">
                            Live reply window.
                        </h4>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                        {['LinkedIn', 'X', 'Live', 'Tone matched', 'Context pulled'].map((chip) => (
                            <span
                                key={chip}
                                className="rounded-full border border-white/24 bg-white/[0.12] px-3 py-1.5 text-xs font-medium text-white/78 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                            >
                                {chip}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="mt-7 flex flex-col gap-2 lg:flex-row lg:items-center">
                    {liveReplyFlow.map((step, index) => (
                        <React.Fragment key={step}>
                            <div className="flex min-h-[74px] flex-1 flex-col justify-between rounded-2xl border border-white/22 bg-white/[0.105] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
                                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/36">
                                    0{index + 1}
                                </span>
                                <span className="mt-3 text-sm font-medium leading-snug text-white/86">
                                    {step}
                                </span>
                            </div>
                            {index < liveReplyFlow.length - 1 ? (
                                <span className="hidden shrink-0 text-xs font-medium text-white/32 lg:block">
                                    -&gt;
                                </span>
                            ) : null}
                        </React.Fragment>
                    ))}
                </div>

                <div className="mt-5 space-y-3">
                    {liveReplyRows.map((row, index) => (
                        <motion.div
                            key={row.title}
                            className="rounded-2xl border border-white/22 bg-white/[0.105] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl"
                            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                            whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-80px' }}
                            transition={reduceMotion ? { duration: 0 } : { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className={cn('size-2 rounded-full', row.active ? 'bg-emerald-400' : 'bg-white/36')} />
                                        <p className="text-sm font-medium text-white/90">{row.title}</p>
                                    </div>
                                    <p className="mt-1.5 text-xs leading-5 text-white/50">{row.detail}</p>
                                </div>
                                <span className={cn(
                                    'shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium',
                                    row.active
                                        ? 'border-white/24 bg-white/[0.14] text-white/82'
                                        : 'border-white/18 bg-white/[0.10] text-white/56'
                                )}>
                                    {row.status}
                                </span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function CampaignAccountGrid() {
    return (
        <div className="relative">
            <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[120px] hidden h-[260px] w-[72%] -translate-x-1/2 rounded-full border border-[#111110]/10 md:block"
            />
            <div className="relative z-10 mx-auto max-w-[560px] rounded-[32px] border border-[#242421] bg-[#111110] p-5 text-white shadow-[0_30px_96px_rgba(17,17,16,0.26)] md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/42">
                            Campaign live
                        </div>
                        <h4 className="mt-3 font-[var(--font-display)] text-[2.2rem] font-medium leading-[1] tracking-[-0.04em] text-white md:text-[3rem]">
                            Launch narrative
                        </h4>
                    </div>
                    <span className="rounded-full border border-white/14 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/72">
                        Approved message
                    </span>
                </div>

                <div className="mt-6 flex flex-wrap gap-2">
                    {['LinkedIn + X', 'Brand voice', 'Replies', 'Approvals'].map((item) => (
                        <span
                            key={item}
                            className="rounded-full border border-white/12 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/68"
                        >
                            {item}
                        </span>
                    ))}
                </div>
            </div>

            <div aria-hidden className="mx-auto h-10 w-px bg-[#dededb]" />

            <div className="relative grid grid-cols-2 gap-4 md:grid-cols-3">
                <div
                    aria-hidden
                    className="pointer-events-none absolute left-[16%] right-[16%] top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[#111110]/14 to-transparent md:block"
                />
                {campaignAccountCards.map((card) => (
                    <div
                        key={card.title}
                        className={cn(
                            'relative z-10 rounded-[26px] border border-black/[0.08] bg-white/88 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_22px_64px_rgba(17,17,16,0.075)] backdrop-blur-xl md:p-6',
                            card.offset
                        )}
                    >
                        <div className="mb-4 inline-flex rounded-full border border-[#e6e6e2] bg-[#fbfbfa] px-2.5 py-1 text-[11px] font-medium text-[#77756f]">
                            {card.state}
                        </div>
                        <div className="font-[var(--font-display)] text-[1.7rem] font-medium leading-none tracking-[-0.035em] text-[#111110]">
                            {card.title}
                        </div>
                        <p className="mt-3 text-sm leading-6 text-[#6f6e69]">{card.body}</p>
                    </div>
                ))}
            </div>
        </div>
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
                        Review queue.
                    </h4>
                </div>
                <span className="rounded-full border border-[#deded9] bg-white/82 px-3 py-1.5 text-xs font-medium text-[#56544f]">
                    Final pass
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
                            <div className="min-w-0">
                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <span className="rounded-full border border-[#e6e6e2] bg-[#fbfbfa] px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#77756f]">
                                        {item.type}
                                    </span>
                                    <span className="truncate text-base font-medium text-[#111110]">
                                        {item.title}
                                    </span>
                                </div>
                            </div>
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
                <span className="inline-flex items-center justify-center rounded-full bg-[#111110] px-5 py-3 text-sm font-medium text-white">
                    Approve all
                </span>
                <span className="inline-flex items-center justify-center rounded-full border border-[#d8d8d2] bg-white/80 px-5 py-3 text-sm font-medium text-[#111110]">
                    Edit
                </span>
            </div>
        </FrostedCard>
    );
}

function TeamFitCards() {
    return (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {teamCards.map((card) => (
                <div
                    key={card.title}
                    className="relative overflow-hidden rounded-[28px] border border-black/[0.08] bg-white/86 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_22px_70px_rgba(0,0,0,0.07)] backdrop-blur-xl md:p-7"
                >
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-white"
                    />
                    <div className="mb-6 flex flex-wrap gap-2">
                        {card.meta.map((item) => (
                            <span
                                key={item}
                                className="rounded-full border border-[#e4e4df] bg-[#fbfbfa] px-3 py-1 text-[11px] font-medium text-[#77756f]"
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                    <h4 className="font-[var(--font-display)] text-[1.65rem] font-medium leading-[1.08] tracking-[-0.03em] text-[#111110]">
                        {card.title}
                    </h4>
                    <p className="mt-4 text-sm leading-6 text-[#6f6e69]">{card.body}</p>
                </div>
            ))}
        </div>
    );
}

function CommandCenterPanel() {
    return (
        <div className="relative overflow-hidden rounded-[38px] border border-white/20 bg-neutral-950/34 p-4 text-white shadow-[0_34px_120px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl md:p-6 lg:p-8">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.18),transparent_34%),linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.025)_48%,rgba(0,0,0,0.28))]"
            />
            <div className="relative grid gap-4 lg:grid-cols-12 lg:gap-5">
                <div className="rounded-[30px] border border-white/24 bg-white/[0.105] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_22px_70px_rgba(0,0,0,0.18)] backdrop-blur-2xl md:p-6 lg:col-span-5">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/42">
                                Campaign
                            </div>
                            <h4 className="mt-3 font-[var(--font-display)] text-[2.35rem] font-medium leading-[1] tracking-[-0.04em] text-white md:text-[3.25rem]">
                                Launch week
                            </h4>
                        </div>
                        <span className="rounded-full border border-white/24 bg-white/[0.12] px-3 py-1.5 text-xs font-medium text-white/82">
                            Running
                        </span>
                    </div>

                    <div className="mt-7 grid gap-3 sm:grid-cols-2">
                        {['Channels: LinkedIn + X', 'Status: running', 'Approval queue: 14', 'Live replies: on'].map((item) => (
                            <div
                                key={item}
                                className="rounded-2xl border border-white/18 bg-white/[0.10] px-4 py-3 text-sm font-medium text-white/76 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                            >
                                {item}
                            </div>
                        ))}
                    </div>

                    <div className="mt-7 rounded-2xl border border-white/14 bg-black/28 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <div className="flex items-center justify-between gap-4 text-xs text-white/44">
                            <span>Campaign coverage</span>
                            <span>68%</span>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full w-[68%] rounded-full bg-white/70" />
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                    {commandMetrics.map((metric, index) => (
                        <div
                            key={metric.label}
                            className={cn(
                                'rounded-[26px] border border-white/18 bg-white/[0.095] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_18px_58px_rgba(0,0,0,0.16)] backdrop-blur-2xl',
                                index === 1 || index === 2 ? 'sm:bg-white/[0.13]' : ''
                            )}
                        >
                            <div className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/38">
                                {metric.label}
                            </div>
                            <div className="mt-4 font-[var(--font-display)] text-[2.4rem] font-medium leading-none tracking-[-0.045em] text-white">
                                {metric.value}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function ConnectionDetailCards() {
    return (
        <div className="mt-7 grid w-full gap-3">
            {connectionCards.map((card) => (
                <div
                    key={card.title}
                    className="rounded-[22px] border border-black/[0.08] bg-white/78 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.86),0_14px_40px_rgba(17,17,16,0.055)] backdrop-blur-xl"
                >
                    <div className="text-sm font-medium text-[#111110]">{card.title}</div>
                    <p className="mt-1.5 text-sm leading-6 text-[#6f6e69]">{card.body}</p>
                </div>
            ))}
        </div>
    );
}

function RulesAutomationPanel() {
    return (
        <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12 lg:gap-6">
            <div className="relative overflow-hidden rounded-[34px] border border-[#242421] bg-[#111110] p-5 text-white shadow-[0_30px_96px_rgba(17,17,16,0.24)] md:p-7 lg:col-span-5">
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_45%_0%,rgba(255,255,255,0.13),transparent_38%)]"
                />
                <div className="relative">
                    <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/42">
                        Rules panel
                    </div>
                    <h4 className="mt-3 font-[var(--font-display)] text-[2.15rem] font-medium leading-[1.02] tracking-[-0.04em] text-white md:text-[2.75rem]">
                        Control before anything moves.
                    </h4>
                    <div className="mt-7 space-y-3">
                        {ruleRows.map((row, index) => (
                            <div
                                key={row}
                                className="flex items-center justify-between gap-4 rounded-2xl border border-white/12 bg-white/[0.08] px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                            >
                                <span className="text-sm font-medium text-white/78">{row}</span>
                                <span className={cn('size-2 rounded-full', index < 2 ? 'bg-white/75' : 'bg-white/34')} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {ruleCards.map((card) => (
                    <div
                        key={card.title}
                        className="rounded-[28px] border border-black/[0.08] bg-white/84 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_60px_rgba(17,17,16,0.065)] backdrop-blur-xl md:p-6"
                    >
                        <h4 className="font-[var(--font-display)] text-[1.6rem] font-medium leading-[1.08] tracking-[-0.035em] text-[#111110]">
                            {card.title}
                        </h4>
                        <p className="mt-3 text-sm leading-6 text-[#6f6e69]">{card.body}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function ReportingDashboard() {
    return (
        <div className="relative overflow-hidden rounded-[36px] border border-black/[0.08] bg-[#f1f1ee] p-4 shadow-[0_28px_90px_rgba(17,17,16,0.09)] md:p-6 lg:p-8">
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_0%,rgba(17,17,16,0.08),transparent_34%),linear-gradient(180deg,rgba(255,255,255,0.72),rgba(255,255,255,0.22))]"
            />
            <div className="relative rounded-[30px] border border-black/[0.08] bg-white/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-xl md:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b8984]">
                            Campaign dashboard
                        </div>
                        <h4 className="mt-3 font-[var(--font-display)] text-[2.2rem] font-medium leading-[1] tracking-[-0.04em] text-[#111110] md:text-[3rem]">
                            Momentum view
                        </h4>
                    </div>
                    <span className="rounded-full border border-[#d8d8d2] bg-[#111110] px-3 py-1.5 text-xs font-medium text-white">
                        LinkedIn + X
                    </span>
                </div>

                <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {reportingMetrics.map((metric, index) => (
                        <div
                            key={metric.label}
                            className={cn(
                                'rounded-[22px] border border-black/[0.07] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.86)]',
                                index === 0 || index === 6 ? 'bg-[#111110] text-white' : 'bg-white/84 text-[#111110]'
                            )}
                        >
                            <div className={cn('text-[11px] font-medium uppercase tracking-[0.13em]', index === 0 || index === 6 ? 'text-white/42' : 'text-[#8b8984]')}>
                                {metric.label}
                            </div>
                            <div className="mt-3 font-[var(--font-display)] text-[2rem] font-medium leading-none tracking-[-0.04em]">
                                {metric.value}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="mt-6 grid gap-3 lg:grid-cols-3">
                    {['Account coverage', 'Reply rate', 'Campaign momentum'].map((item, index) => (
                        <div key={item} className="rounded-2xl border border-black/[0.06] bg-[#fbfbfa]/88 p-4">
                            <div className="flex items-center justify-between gap-4 text-xs font-medium text-[#77756f]">
                                <span>{item}</span>
                                <span>{[68, 42, 74][index]}%</span>
                            </div>
                            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e2e2de]">
                                <div
                                    className="h-full rounded-full bg-[#111110]"
                                    style={{ width: `${[68, 42, 74][index]}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function UseCasesBento() {
    return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
            {useCaseCards.map((card, index) => (
                <div
                    key={card.title}
                    className={cn(
                        'rounded-[28px] border p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_20px_64px_rgba(17,17,16,0.06)] backdrop-blur-xl',
                        card.dark
                            ? 'border-[#242421] bg-[#111110] text-white md:col-span-3 md:row-span-2'
                            : 'border-black/[0.08] bg-white/84 text-[#111110] md:col-span-3 lg:col-span-2',
                        index === 1 ? 'lg:col-span-3' : '',
                        index === 2 ? 'lg:col-span-3' : ''
                    )}
                >
                    <div className={cn('mb-5 inline-flex rounded-full border px-3 py-1 text-[11px] font-medium', card.dark ? 'border-white/12 bg-white/[0.08] text-white/54' : 'border-[#e6e6e2] bg-[#fbfbfa] text-[#77756f]')}>
                        {index === 0 ? 'Launch' : 'Use case'}
                    </div>
                    <h4 className={cn('font-[var(--font-display)] font-medium leading-[1.08] tracking-[-0.035em]', card.dark ? 'text-[2.25rem] text-white md:text-[3rem]' : 'text-[1.55rem] text-[#111110] md:text-[1.85rem]')}>
                        {card.title}
                    </h4>
                    <p className={cn('mt-3 text-sm leading-6', card.dark ? 'max-w-[28rem] text-white/56' : 'text-[#6f6e69]')}>
                        {card.body}
                    </p>
                </div>
            ))}
        </div>
    );
}

const MainContent: React.FC<MainContentProps> = ({ onSectionChange }) => {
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
            id="main-content"
            ref={containerRef}
            className="flex-1 flex flex-col h-full overflow-y-auto custom-scrollbar relative bg-[#fbfbfa] scroll-smooth"
        >
            <header className="sticky top-4 z-50 mt-4 pl-[76px] pr-4 md:px-8 lg:px-10">
                <div className="mx-auto flex h-12 w-full max-w-[1240px] items-center justify-between rounded-full border border-black/10 bg-white/92 px-4 shadow-[0_12px_36px_rgba(17,17,16,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-2xl md:px-5">
                    <div className="helixar-logo-text">Helixar</div>

                    <div className="flex items-center gap-2 md:gap-3">
                        {MARKETING_NAV_ITEMS.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="hidden rounded-full border border-transparent px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-black/[0.08] hover:bg-white/70 hover:text-neutral-950 md:block"
                            >
                                {item.label}
                            </Link>
                        ))}
                        <Link href={BOOKING_URL} className="rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 whitespace-nowrap">
                            Book a meeting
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
                        <h1 className="hero-heading">
                            Be everywhere your market is talking.
                        </h1>

                        <div className="mt-8 flex flex-col gap-6">
                            <p className="hero-subcopy">
                                Helixar keeps LinkedIn and X moving for your team - posts, replies, reposts, approvals, and reporting from one workspace.
                            </p>

                            <div className="flex flex-wrap items-center gap-3">
                                <Link href={BOOKING_URL} className="inline-flex items-center justify-center rounded-full bg-[#111110] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2a2a27]">
                                    Book a meeting
                                </Link>
                                <Link href="/how-it-works" className="secondary-cta flex items-center gap-1.5 group w-max">
                                    See how it works
                                    <span className="group-hover:translate-x-1 transition-transform">&rsaquo;</span>
                                </Link>
                            </div>
                        </div>
                    </PageShell>

                    <div className="mt-14 border-t border-black/[0.08] bg-[#f3f3f1] py-5 md:mt-16 md:py-7">
                        <WideShell>
                        <ChatDemo imageVariant="pegasus" ctaHref={BOOKING_URL} />
                        </WideShell>
                    </div>
                </section>

                {/* --- USE CASES SECTION (ID: use-cases) --- */}
                <section
                    id="use-cases"
                    ref={(el) => setRef(el, 'use-cases')}
                    className="scroll-mt-28 border-b border-black/[0.08] bg-[#f7f7f5]/80 py-20 md:py-24 lg:py-28"
                >
                    <WideShell>
                        <DistributionSystemBento />
                    </WideShell>
                </section>

                {/* --- LIVE REPLIES SECTION (ID: live-replies) --- */}
                <section
                    id="live-replies"
                    ref={(el) => setRef(el, 'live-replies')}
                    className="relative overflow-hidden border-b border-white/10 bg-[#050504] py-20 text-white md:py-24 lg:py-28"
                    style={{
                        backgroundImage:
                            "linear-gradient(90deg,rgba(0,0,0,0.76),rgba(0,0,0,0.54) 42%,rgba(0,0,0,0.62)),url('/images/helixar-live-replies-horse.png')",
                        backgroundPosition: 'center',
                        backgroundSize: 'cover',
                    }}
                >
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_72%_50%,rgba(255,255,255,0.12),transparent_30%),linear-gradient(180deg,rgba(0,0,0,0.14),rgba(0,0,0,0.42))]"
                    />
                    <PageShell className="relative z-10">
                    <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(300px,0.8fr)_minmax(0,1.2fr)] lg:gap-14 xl:gap-16">
                        <div>
                            <h3 className="section-heading command-heading mb-6 text-white drop-shadow-[0_14px_36px_rgba(0,0,0,0.4)]">
                                Reply while the moment is live.
                            </h3>
                            <p className="section-subcopy max-w-[560px] text-white/74 drop-shadow-[0_10px_28px_rgba(0,0,0,0.48)]">
                                Helixar finds the right conversations and helps your team respond before attention moves on.
                            </p>
                        </div>

                        <LiveReplyFeed />
                    </div>
                    </PageShell>
                </section>

                {/* --- CAMPAIGNS SECTION (ID: campaigns) --- */}
                <section
                    id="campaigns"
                    ref={(el) => setRef(el, 'campaigns')}
                    className="border-b border-black/[0.08] bg-[#f3f3f1]/90 py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <SectionHeader
                        title="One campaign. Every account."
                        body="Keep brand, founder, team, and employee accounts on the same narrative without copy-paste coordination."
                    />

                    <div className="mt-12 md:mt-14">
                        <CampaignAccountGrid />
                    </div>
                    </PageShell>
                </section>

                {/* --- COMMAND CENTER SECTION (ID: command-center) --- */}
                <section
                    id="command-center"
                    ref={(el) => setRef(el, 'command-center')}
                    className="relative overflow-hidden border-b border-white/10 bg-[#070706] py-20 text-white md:py-24 lg:py-28"
                    style={{
                        backgroundImage:
                            "linear-gradient(180deg,rgba(0,0,0,0.58),rgba(0,0,0,0.72)),url('/images/helixar-command-clouds.jpg')",
                        backgroundPosition: 'center',
                        backgroundSize: 'cover',
                    }}
                >
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_48%_54%,rgba(255,255,255,0.14),transparent_34%),linear-gradient(90deg,rgba(0,0,0,0.34),rgba(0,0,0,0.08)_52%,rgba(0,0,0,0.34))]"
                    />
                    <WideShell className="relative z-10">
                    <div className="mb-12 grid grid-cols-1 items-end gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,0.65fr)]">
                        <h3 className="section-heading text-white drop-shadow-[0_18px_44px_rgba(0,0,0,0.42)]">
                            The command center for social distribution.
                        </h3>
                        <p className="section-subcopy text-white/82 drop-shadow-[0_10px_28px_rgba(0,0,0,0.42)]">
                            Plan the campaign, choose the accounts, review replies, and see what moved - all in one place.
                        </p>
                    </div>

                    <CommandCenterPanel />
                    </WideShell>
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
                    <p className="section-subcopy mx-auto -mt-8 mb-12 max-w-2xl text-center md:-mt-12 md:mb-16">
                        Plug in your accounts, docs, and team chat. Helixar turns the signal into distribution.
                    </p>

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
                                Connect Slack, Telegram, WhatsApp, LinkedIn, and X. Set the rules once, then review the work that needs a human pass.
                            </p>
                            <ConnectionDetailCards />
                        </div>
                    </div>
                    </WideShell>
                </section>

                {/* --- INTEGRATIONS SECTION (ID: integrations) --- */}
                <section
                    id="integrations"
                    ref={(el) => setRef(el, 'integrations')}
                    className="relative overflow-hidden border-b border-white/10 bg-[#080807] py-20 text-white md:py-24 lg:py-28"
                    style={{
                        backgroundImage:
                            "linear-gradient(180deg,rgba(0,0,0,0.42),rgba(0,0,0,0.64)),url('/images/helixar-workflow-starfield.jpg')",
                        backgroundPosition: 'center',
                        backgroundSize: 'cover',
                    }}
                >
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.18),transparent_34%),linear-gradient(90deg,rgba(0,0,0,0.36),rgba(0,0,0,0.08)_45%,rgba(0,0,0,0.38))]"
                    />
                    <PageShell className="relative z-10">
                    <div className="mx-auto max-w-3xl text-center">
                        <h3 className="section-heading text-white drop-shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
                            Lives inside your existing workflow.
                        </h3>
                        <p className="section-subcopy mx-auto mt-5 max-w-2xl text-white/70 drop-shadow-[0_10px_26px_rgba(0,0,0,0.32)]">
                            Launch, approve, and adjust campaigns from the tools your team already uses.
                        </p>
                    </div>

                    <div className="mt-12 md:mt-14">
                        <WorkflowDock />
                    </div>
                    </PageShell>
                </section>

                {/* --- RESULTS SECTION (ID: results) --- */}
                <section
                    id="results"
                    ref={(el) => setRef(el, 'results')}
                    className="border-b border-black/[0.08] bg-[#fbfbfa] py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <div className="grid grid-cols-1 items-center gap-12 rounded-[36px] border border-black/[0.08] bg-[#f3f3f1]/80 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.07)] md:p-10 lg:grid-cols-12 lg:gap-16 lg:p-12">
                        <div className="lg:col-span-6">
                            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#77756f]">
                                Final pass
                            </div>
                            <h3 className="section-heading mt-3 max-w-[560px]">
                                Your only job is the final pass.
                            </h3>
                            <p className="section-subcopy mt-5 max-w-[520px]">
                                Approve sensitive posts and replies. Let routine campaign work move on its own.
                            </p>
                            <p className="mt-4 inline-flex rounded-full border border-[#d9d9d3] bg-white/74 px-4 py-2 text-sm font-medium text-[#111110]">
                                Nothing ships outside your rules.
                            </p>

                            <div className="mt-12 md:mt-14">
                                <div className="font-[var(--font-display)] text-[5rem] font-medium leading-none tracking-[-0.06em] text-[#111110] md:text-[7rem]">
                                    20 min
                                </div>
                                <div className="mt-3 text-[1.15rem] font-medium tracking-[-0.02em] text-[#111110]">
                                    daily review
                                </div>
                                <p className="mt-4 max-w-[420px] text-sm leading-6 text-[#6f6e69]">
                                    Review what needs judgment. Let approved work keep moving.
                                </p>
                            </div>
                        </div>

                        <div className="lg:col-span-6">
                            <ReviewQueueCard />
                        </div>
                    </div>
                    </PageShell>
                </section>

                {/* --- RULES SECTION (ID: rules) --- */}
                <section
                    id="rules"
                    ref={(el) => setRef(el, 'rules')}
                    className="border-b border-black/[0.08] bg-[#f3f3f1]/90 py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <SectionHeader
                        title="Rules before automation."
                        body="You decide what can post, what needs review, and which accounts can act."
                    />

                    <div className="mt-12 md:mt-14">
                        <RulesAutomationPanel />
                    </div>
                    </PageShell>
                </section>

                {/* --- REPORTING SECTION (ID: reporting) --- */}
                <section
                    id="reporting"
                    ref={(el) => setRef(el, 'reporting')}
                    className="border-b border-black/[0.08] bg-[#fbfbfa] py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <SectionHeader
                        title="See what actually moved."
                        body="Track reach, replies, account activity, meetings, and campaign momentum from one dashboard."
                    />

                    <div className="mt-12 md:mt-14">
                        <ReportingDashboard />
                    </div>
                    </PageShell>
                </section>

                {/* --- TEAMS SECTION (ID: teams) --- */}
                <section
                    id="teams"
                    ref={(el) => setRef(el, 'teams')}
                    className="border-b border-black/[0.08] py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <SectionHeader
                        title="Built for teams that move fast."
                        body="Start with one account. Scale to a whole team when the channel starts working."
                    />

                    <div className="mt-10 md:mt-12">
                        <TeamFitCards />
                    </div>
                    </PageShell>
                </section>

                {/* --- MOMENTS SECTION (ID: moments) --- */}
                <section
                    id="moments"
                    ref={(el) => setRef(el, 'moments')}
                    className="border-b border-black/[0.08] bg-[#f3f3f1]/90 py-20 md:py-24 lg:py-28"
                >
                    <PageShell>
                    <SectionHeader
                        title="Built for the moments that need reach."
                        body="Launches, events, announcements, category conversations, and sales visibility."
                    />

                    <div className="mt-12 md:mt-14">
                        <UseCasesBento />
                    </div>
                    </PageShell>
                </section>

                <section
                    id="book"
                    ref={(el) => setRef(el, 'book')}
                    className="bg-[#fbfbfa] py-16 md:py-20 lg:py-24"
                >
                    <NarrowShell className="max-w-[1000px]">
                    <div className="relative overflow-hidden rounded-[36px] border border-[#242421] bg-[#111110] px-6 py-14 text-center text-white shadow-[0_30px_100px_rgba(17,17,16,0.24)] md:px-12 md:py-[4.5rem] lg:py-20">
                        <div
                            aria-hidden
                            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.13),transparent_38%),linear-gradient(135deg,rgba(255,255,255,0.10),rgba(255,255,255,0.02)_48%,rgba(0,0,0,0.14))]"
                        />
                        <div className="relative z-10">
                            <div className="mx-auto mb-5 flex w-max flex-wrap justify-center gap-2">
                                {['LinkedIn', 'X', 'Approvals', 'Live replies'].map((chip) => (
                                    <span
                                        key={chip}
                                        className="rounded-full border border-white/14 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/64"
                                    >
                                        {chip}
                                    </span>
                                ))}
                            </div>
                            <h3 className="mx-auto max-w-3xl font-[var(--font-display)] text-[2.4rem] font-medium leading-[1.05] tracking-[-0.035em] text-white md:text-[4rem]">
                                Stop managing distribution manually.
                            </h3>
                            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/62">
                                Bring the campaign. Helixar keeps it moving.
                            </p>
                            <div className="mt-8">
                                <Link
                                    href={BOOKING_URL}
                                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#111110] transition-colors hover:bg-white/86"
                                >
                                    Book a meeting
                                    <ArrowRight size={16} strokeWidth={2.2} />
                                </Link>
                            </div>
                        </div>
                    </div>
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
                            {MARKETING_NAV_ITEMS.map((item) => (
                                <Link key={item.href} href={item.href} className="transition-colors hover:text-[#111110]">
                                    {item.label}
                                </Link>
                            ))}
                            <Link href={BOOKING_URL} className="transition-colors hover:text-[#111110]">
                                Book a meeting
                            </Link>
                        </div>
                    </div>
                    <div className="mt-8 text-xs text-[#aaa8a3]">
                        &copy; 2026 Helixar. All rights reserved.
                    </div>
                    </PageShell>
                </footer>
            </div>
        </main>
    );
};

export default MainContent;
