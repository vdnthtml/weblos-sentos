'use client';

import React, { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { motion, useReducedMotion, type MotionProps } from 'framer-motion';

import { cn } from '@/lib/utils';

const outputCards = [
  {
    channel: 'LinkedIn',
    title: 'Build story',
    detail: 'Founder-led launch post',
  },
  {
    channel: 'X',
    title: 'Milestone thread',
    detail: 'Short launch sequence',
  },
  {
    channel: 'Reddit',
    title: 'Discussion prompt',
    detail: 'Community-first angle',
  },
];

const reviewRows = [
  { title: 'LinkedIn build story', status: 'Ready', active: true },
  { title: 'X milestone thread', status: 'Needs review', active: false },
  { title: 'Reddit prompt', status: 'Ready', active: true },
];

type BentoCardProps = ComponentPropsWithoutRef<'article'> & {
  title: string;
  body: string;
  children: ReactNode;
  eyebrow?: string;
  dominant?: boolean;
};

function useReveal(index = 0): MotionProps {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return {};
  }

  return {
    initial: { opacity: 0, y: 8, scale: 0.99 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, margin: '-80px' },
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      delay: index * 0.08,
    },
  };
}

function Reveal({
  children,
  className,
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  index?: number;
}) {
  const animation = useReveal(index);

  return (
    <motion.div {...animation} className={className}>
      {children}
    </motion.div>
  );
}

function MiniPill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-[#e6e6e2] bg-white/80 px-3 py-1 text-[11px] font-medium text-[#6f6e69] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]',
        className
      )}
    >
      {children}
    </span>
  );
}

function BentoCard({
  title,
  body,
  children,
  eyebrow,
  dominant = false,
  className,
  ...props
}: BentoCardProps) {
  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-[32px] border border-black/[0.08] bg-white shadow-[0_24px_80px_rgba(0,0,0,0.08)]',
        'before:pointer-events-none before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-white',
        'after:pointer-events-none after:absolute after:inset-0 after:bg-[radial-gradient(circle_at_50%_0%,rgba(17,17,16,0.045),transparent_42%)]',
        dominant ? 'p-7 md:p-10' : 'p-6 md:p-7',
        className
      )}
      {...props}
    >
      <div className="relative z-10 flex h-full flex-col">
        <div className={cn(dominant ? 'max-w-[36rem]' : 'max-w-[26rem]')}>
          {eyebrow ? (
            <div className="mb-3 text-[11px] font-medium uppercase tracking-[0.16em] text-[#b0aeaa]">
              {eyebrow}
            </div>
          ) : null}
          <h3
            className={cn(
              'font-[var(--font-display)] font-medium leading-[1.05] tracking-[-0.025em] text-[#111110]',
              dominant ? 'text-[2.25rem] md:text-[3rem]' : 'text-[1.65rem] md:text-[2rem]'
            )}
          >
            {title}
          </h3>
          <p
            className={cn(
              'mt-3 leading-[1.65] text-[#6f6e69]',
              dominant ? 'max-w-[38rem] text-[1.05rem] md:text-[1.12rem]' : 'text-[1rem]'
            )}
          >
            {body}
          </p>
        </div>

        {children}
      </div>
    </article>
  );
}

function Connector({ vertical = false }: { vertical?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex items-center justify-center',
        vertical ? 'mx-auto h-10 w-px self-center bg-[#dededb]' : 'h-px w-full bg-[#dededb]'
      )}
    >
      <span
        className={cn(
          'absolute rounded-full bg-[#111110]',
          vertical ? 'bottom-0 h-1.5 w-1.5' : 'right-0 h-1.5 w-1.5'
        )}
      />
    </div>
  );
}

function InputCard() {
  return (
    <div className="min-w-0 rounded-[26px] border border-black/[0.08] bg-white p-5 shadow-[0_18px_46px_rgba(17,17,16,0.08)] backdrop-blur xl:p-6">
      <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#b0aeaa]">
        Input
      </div>
      <div className="mt-4 font-[var(--font-display)] text-[1.9rem] font-medium leading-[1.05] tracking-[-0.035em] text-[#111110] xl:text-[2.25rem]">
        Waitlist shipped
      </div>
      <p className="mt-3 text-sm leading-6 text-[#6f6e69]">
        One update from the work your team already did.
      </p>
    </div>
  );
}

function HelixarNode() {
  return (
    <div className="mx-auto flex h-[6rem] w-[6rem] shrink-0 flex-col items-center justify-center rounded-[28px] border border-[#242421] bg-[#111110] text-white shadow-[0_28px_80px_rgba(17,17,16,0.24)] xl:h-28 xl:w-28 xl:rounded-[32px]">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-sm font-medium xl:h-11 xl:w-11 xl:text-base">
        H
      </div>
      <div className="mt-2 text-sm font-medium tracking-[-0.01em] xl:mt-3 xl:text-[15px]">Helixar</div>
    </div>
  );
}

function OutputCard({
  channel,
  title,
  detail,
  index,
}: {
  channel: string;
  title: string;
  detail: string;
  index: number;
}) {
  return (
    <Reveal index={index}>
      <div className="min-w-0 rounded-[24px] border border-black/[0.075] bg-white p-4 shadow-[0_16px_42px_rgba(17,17,16,0.065)] backdrop-blur xl:p-5">
        <div className="flex items-center justify-between gap-3">
          <MiniPill className="bg-[#f7f7f5]">{channel}</MiniPill>
          <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
        </div>
        <div className="mt-3 text-[1.04rem] font-medium leading-6 tracking-[-0.01em] text-[#111110] xl:mt-4 xl:text-[1.12rem]">
          {title}
        </div>
        <p className="mt-1 text-sm leading-5 text-[#8b8984]">{detail}</p>
      </div>
    </Reveal>
  );
}

function TransformationVisual() {
  return (
    <div className="relative mt-8 flex flex-1 flex-col justify-center overflow-hidden rounded-[32px] border border-black/[0.08] bg-[linear-gradient(180deg,#ffffff_0%,#f8f8f6_100%)] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] md:mt-10 md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(17,17,16,0.045),transparent_35%)]"
      />

      <div className="relative flex min-h-[500px] flex-col justify-center">
        <div className="mx-auto w-full max-w-[320px]">
          <InputCard />
        </div>
        <Connector vertical />
        <HelixarNode />

        <div aria-hidden="true" className="relative mx-auto my-5 hidden h-12 w-full max-w-[520px] sm:block">
          <div className="absolute left-1/2 top-0 h-12 w-px -translate-x-1/2 bg-[#dededb]" />
          <div className="absolute bottom-0 left-[16.666%] right-[16.666%] h-px bg-[#dededb]" />
          <span className="absolute bottom-[-3px] left-[16.666%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#111110]" />
          <span className="absolute bottom-[-3px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#111110]" />
          <span className="absolute bottom-[-3px] left-[83.333%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#111110]" />
        </div>

        <div className="my-5 sm:hidden">
          <Connector vertical />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {outputCards.map((output, index) => (
            <OutputCard key={output.title} {...output} index={index} />
          ))}
        </div>
      </div>

      <div className="relative mt-6 flex justify-center">
        <MiniPill>SEO + GEO queued</MiniPill>
      </div>
    </div>
  );
}

function MainTransformationCard() {
  return (
    <BentoCard
      dominant
      eyebrow="Transformation"
      title="One update becomes your distribution system."
      body="Give Helixar a build log, launch note, or customer insight. It turns it into channel-ready drafts across LinkedIn, X, Reddit, SEO, and GEO."
      className="min-h-[740px]"
    >
      <TransformationVisual />
    </BentoCard>
  );
}

function VoiceProofCard() {
  return (
    <BentoCard
      eyebrow="Voice"
      title="It still sounds like you."
      body="Helixar learns from your posts, notes, and team updates, so every draft keeps your phrasing, stance, and context."
      className="min-h-[356px]"
    >
      <div className="mt-7 rounded-[26px] border border-black/[0.075] bg-[#fbfbfa]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_40px_rgba(17,17,16,0.045)]">
        <blockquote className="font-[var(--font-display)] text-[2rem] font-medium leading-[1.08] tracking-[-0.03em] text-[#111110]">
          &quot;Sounds like us. Ship it.&quot;
        </blockquote>

        <div className="mt-5 flex flex-wrap gap-2">
          <MiniPill>Tone matched</MiniPill>
          <MiniPill>Context included</MiniPill>
        </div>

        <p className="mt-4 text-xs leading-5 text-[#9c9a95]">
          Learned from posts + team notes
        </p>
      </div>
    </BentoCard>
  );
}

function ControlProofCard() {
  return (
    <BentoCard
      eyebrow="Control"
      title="You approve what ships."
      body="Review what matters, approve what's ready, and stay focused on building."
      className="min-h-[356px]"
    >
      <div className="mt-7 rounded-[26px] border border-black/[0.075] bg-[#fbfbfa]/95 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_40px_rgba(17,17,16,0.045)]">
        <div className="space-y-2">
          {reviewRows.map((row) => (
            <div
              key={row.title}
              className="flex items-center justify-between gap-4 rounded-2xl border border-black/[0.06] bg-white px-3.5 py-3 shadow-[0_8px_22px_rgba(17,17,16,0.045)]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    'h-2 w-2 shrink-0 rounded-full',
                    row.active ? 'bg-[#16A34A]' : 'bg-[#b0aeaa]'
                  )}
                />
                <span className="truncate text-sm font-medium text-[#111110]">
                  {row.title}
                </span>
              </div>
              <span className="shrink-0 text-xs text-[#8b8984]">{row.status}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-xs text-[#9c9a95]">20 min daily pass</p>
          <div className="flex gap-2">
            <span className="rounded-full bg-[#111110] px-4 py-2 text-xs font-medium text-white">
              Approve
            </span>
            <span className="rounded-full border border-[#e5e5e2] bg-white px-4 py-2 text-xs font-medium text-[#6f6e69]">
              Edit
            </span>
          </div>
        </div>
      </div>
    </BentoCard>
  );
}

export default function DistributionSystemBento() {
  return (
    <div className="mx-auto w-full max-w-7xl">
      <div className="mx-auto max-w-3xl text-center">
        <h2 className="feature-section-heading mb-4">
          Everything running. Nothing manual.
        </h2>
        <p className="mx-auto max-w-[650px] text-[1rem] leading-[1.75] text-[var(--color-text-secondary)] md:text-[1.08rem]">
          Helixar turns the work your team already does into drafts, approvals, and
          distribution without turning you into a content manager.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Reveal className="lg:col-span-8">
          <MainTransformationCard />
        </Reveal>

        <div className="grid gap-6 lg:col-span-4">
          <Reveal index={1}>
            <VoiceProofCard />
          </Reveal>
          <Reveal index={2}>
            <ControlProofCard />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
