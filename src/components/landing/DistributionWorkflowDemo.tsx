'use client';

import React, { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { motion, useReducedMotion, type MotionProps } from 'framer-motion';

import { cn } from '@/lib/utils';

const workspaceItems = [
  { title: 'Waitlist announcement', detail: 'Launch context ready' },
  { title: 'Founder channels', detail: 'LinkedIn, X, Reddit' },
  { title: 'Review window', detail: '20 min daily pass' },
];

const generatedAssets = [
  {
    channel: 'LinkedIn',
    title: 'Build story',
    detail: 'Narrative post with founder context',
  },
  {
    channel: 'X',
    title: 'Milestone thread',
    detail: 'Short launch sequence',
  },
  {
    channel: 'Reddit',
    title: 'Discussion prompt',
    detail: 'Community-first question',
  },
  {
    channel: 'SEO',
    title: 'Launch note',
    detail: 'Search-ready summary',
    muted: true,
  },
  {
    channel: 'GEO',
    title: 'Answer snippet',
    detail: 'AI-search context',
    muted: true,
  },
];

function useReveal(index = 0): MotionProps {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return {};
  }

  return {
    initial: { opacity: 0, y: 8 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-80px' },
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
      delay: index * 0.06,
    },
  };
}

function Label({ children }: { children: ReactNode }) {
  return (
    <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#aaa8a3]">
      {children}
    </div>
  );
}

function FrostedPanel({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cn(
        'rounded-[28px] border border-black/[0.075] bg-white/72 backdrop-blur-xl',
        'shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_20px_60px_rgba(17,17,16,0.07)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function WorkspacePreview() {
  return (
    <FrostedPanel className="flex min-h-[360px] flex-col p-5 lg:min-h-0 lg:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label>Workspace</Label>
          <h4 className="mt-2 font-[var(--font-display)] text-[2rem] font-medium leading-[1.05] tracking-[-0.035em] text-[#111110]">
            Launch workspace
          </h4>
        </div>
        <span className="rounded-full border border-white/70 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-[#6f6e69] shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
          Live
        </span>
      </div>

      <div className="mt-7 space-y-3">
        {workspaceItems.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-black/[0.06] bg-white/82 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_28px_rgba(17,17,16,0.045)]"
          >
            <div className="text-[15px] font-medium text-[#111110]">{item.title}</div>
            <div className="mt-1 text-sm leading-5 text-[#6f6e69]">{item.detail}</div>
          </div>
        ))}
      </div>

      <div className="mt-auto pt-7">
        <div className="mb-2 flex items-center justify-between text-xs text-[#8b8984]">
          <span>Distribution plan</span>
          <span>Ready</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-black/10">
          <motion.div
            className="h-full rounded-full bg-[#111110]"
            initial={{ width: '24%' }}
            whileInView={{ width: '82%' }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </FrostedPanel>
  );
}

function AssetRow({
  channel,
  title,
  detail,
  muted,
  index,
}: {
  channel: string;
  title: string;
  detail: string;
  muted?: boolean;
  index: number;
}) {
  const animation = useReveal(index);

  return (
    <motion.div
      {...animation}
      className={cn(
        'rounded-2xl border border-black/[0.06] bg-white/84 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.78),0_10px_28px_rgba(17,17,16,0.045)]',
        muted && 'opacity-48'
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full border border-[#e7e7e3] bg-white/74 px-2.5 py-1 text-[11px] font-medium text-[#6f6e69]">
              {channel}
            </span>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#16A34A]" />
          </div>
          <div className="mt-3 text-[15px] font-medium leading-5 text-[#111110]">{title}</div>
          <div className="mt-1 text-sm leading-5 text-[#6f6e69]">{detail}</div>
        </div>
      </div>
    </motion.div>
  );
}

function OutputPreview() {
  return (
    <FrostedPanel className="relative flex min-h-[420px] flex-col overflow-hidden p-5 lg:min-h-0 lg:p-6">
      <div className="mb-5 shrink-0">
        <Label>Generated assets</Label>
        <h4 className="mt-2 font-[var(--font-display)] text-[1.85rem] font-medium leading-[1.08] tracking-[-0.035em] text-[#111110]">
          Distribution plan ready
        </h4>
      </div>

      <div className="space-y-3">
        {generatedAssets.map((asset, index) => (
          <AssetRow key={asset.title} {...asset} index={index} />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/72 via-white/36 to-transparent"
      />
    </FrostedPanel>
  );
}

export default function DistributionWorkflowDemo() {
  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-12%] -z-10 bg-[radial-gradient(circle_at_55%_35%,rgba(17,17,16,0.08),transparent_42%)] blur-2xl"
      />

      <div
        className={cn(
          'relative isolate overflow-hidden rounded-[34px] border border-black/[0.08] bg-white/72 backdrop-blur-2xl',
          'shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_30px_90px_rgba(17,17,16,0.1)]'
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.62),rgba(255,255,255,0.22)_46%,rgba(245,245,243,0.4))]"
        />

        <div className="relative z-10 flex h-14 items-center border-b border-black/[0.065] bg-white/48 px-5 backdrop-blur-xl">
          <div className="flex gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#111110]/18" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#111110]/18" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#111110]/18" />
          </div>
          <div className="ml-auto text-[11px] font-medium uppercase tracking-[0.16em] text-[#aaa8a3]">
            Live workflow
          </div>
        </div>

        <div className="relative z-10 grid min-h-[680px] grid-cols-1 gap-5 p-5 lg:min-h-[620px] lg:grid-cols-[0.9fr_1.1fr] lg:p-6 xl:p-7">
          <WorkspacePreview />
          <OutputPreview />
        </div>
      </div>
    </div>
  );
}
