'use client';

import React, { type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { motion, useReducedMotion, type MotionProps } from 'framer-motion';

import { cn } from '@/lib/utils';

const outputCards = [
  {
    label: 'LinkedIn post',
    detail: 'Launch copy ready',
    status: 'Ready',
  },
  {
    label: 'X reply',
    detail: 'Conversation is live',
    status: 'Live',
    dark: true,
  },
  {
    label: 'Quote post',
    detail: 'Approved angle',
    status: 'Queued',
  },
  {
    label: 'Repost',
    detail: 'Founder account',
    status: 'Ready',
  },
  {
    label: 'DM',
    detail: 'Needs permission',
    status: 'Review',
    dark: true,
  },
  {
    label: 'Needs review',
    detail: 'Sensitive reply',
    status: 'Hold',
  },
];

const reviewRows = [
  { title: 'LinkedIn launch post', status: 'Ready', active: true },
  { title: 'X reply', status: 'Needs review', active: false },
  { title: 'Founder repost', status: 'Ready', active: true },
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
    <div className="min-w-0 rounded-[28px] border border-white/55 bg-white/60 p-5 shadow-[0_24px_70px_rgba(17,17,16,0.16),inset_0_1px_0_rgba(255,255,255,0.78)] backdrop-blur-2xl xl:p-6">
      <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b8984]">
        Campaign brief
      </div>
      <div className="mt-4 font-[var(--font-display)] text-[1.9rem] font-medium leading-[1.05] tracking-[-0.035em] text-[#111110] xl:text-[2.25rem]">
        Product launch
      </div>
      <p className="mt-3 text-sm leading-6 text-[#6f6e69]">
        Launch this across LinkedIn and X.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <MiniPill className="border-white/60 bg-white/54 text-[#56544f] backdrop-blur-xl">Accounts</MiniPill>
        <MiniPill className="border-white/60 bg-white/54 text-[#56544f] backdrop-blur-xl">Voice</MiniPill>
        <MiniPill className="border-white/60 bg-white/54 text-[#56544f] backdrop-blur-xl">Rules</MiniPill>
      </div>
    </div>
  );
}

function HelixarNode() {
  return (
    <div className="relative mx-auto flex h-[7rem] w-[7rem] shrink-0 flex-col items-center justify-center rounded-[30px] border border-white/18 bg-neutral-950/90 text-white shadow-[0_30px_90px_rgba(17,17,16,0.36)] backdrop-blur-2xl xl:h-32 xl:w-32 xl:rounded-[34px]">
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.16),transparent_48%)]"
      />
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 text-sm font-medium xl:h-11 xl:w-11 xl:text-base">
        H
      </div>
      <div className="relative mt-2 text-sm font-medium tracking-[-0.01em] xl:mt-3 xl:text-[15px]">Helixar</div>
      <div className="relative mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-white/42">running</div>
    </div>
  );
}

function OutputCard({
  label,
  detail,
  status,
  dark = false,
  index,
}: {
  label: string;
  detail: string;
  status: string;
  dark?: boolean;
  index: number;
}) {
  return (
    <Reveal index={index}>
      <div
        className={cn(
          'min-w-0 rounded-[24px] border p-4 shadow-[0_20px_58px_rgba(17,17,16,0.14)] backdrop-blur-2xl xl:p-5',
          dark
            ? 'border-white/20 bg-neutral-950/90 text-white shadow-[0_24px_70px_rgba(17,17,16,0.28)]'
            : 'border-white/58 bg-white/62 text-[#111110]'
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <span
            className={cn(
              'rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.1em]',
              dark ? 'border-white/22 bg-white/[0.12] text-white/72' : 'border-white/62 bg-white/48 text-[#77756f]'
            )}
          >
            {status}
          </span>
          <span className={cn('h-1.5 w-1.5 rounded-full', dark ? 'bg-white/70' : 'bg-[#111110]')} />
        </div>
        <div className={cn('mt-3 text-[1.04rem] font-medium leading-6 tracking-[-0.01em] xl:mt-4 xl:text-[1.12rem]', dark ? 'text-white/90' : 'text-[#111110]')}>
          {label}
        </div>
        <p className={cn('mt-1 text-sm leading-5', dark ? 'text-white/70' : 'text-[#8b8984]')}>{detail}</p>
      </div>
    </Reveal>
  );
}

function TransformationVisual() {
  return (
    <div
      className="relative mt-8 flex flex-1 flex-col justify-center overflow-hidden rounded-[34px] border border-black/[0.08] bg-[#f5f8fd] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_24px_70px_rgba(17,17,16,0.08)] md:mt-10 md:p-8 lg:p-10"
      style={{
        backgroundImage:
          "linear-gradient(180deg,rgba(255,255,255,0.42),rgba(255,255,255,0.68)),url('/images/helixar-distribution-halftone.jpg')",
        backgroundPosition: 'center',
        backgroundSize: 'cover',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(17,17,16,0.10),transparent_34%),radial-gradient(circle_at_12%_18%,rgba(255,255,255,0.36),transparent_28%),linear-gradient(90deg,rgba(255,255,255,0.38),rgba(255,255,255,0.08)_48%,rgba(255,255,255,0.30))]"
      />

      <div className="relative grid min-h-[520px] grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.9fr)_auto_minmax(0,1.35fr)] lg:gap-8 xl:gap-10">
        <div className="mx-auto w-full max-w-[360px] lg:max-w-none">
          <InputCard />
        </div>

        <div className="relative flex items-center justify-center">
          <div aria-hidden="true" className="absolute left-1/2 top-[-58px] hidden h-[52px] w-px -translate-x-1/2 bg-gradient-to-b from-transparent to-[#111110]/28 lg:block" />
          <div aria-hidden="true" className="absolute right-full top-1/2 hidden h-px w-16 -translate-y-1/2 bg-gradient-to-l from-[#111110]/30 to-transparent lg:block" />
          <div aria-hidden="true" className="absolute left-full top-1/2 hidden h-px w-16 -translate-y-1/2 bg-gradient-to-r from-[#111110]/30 to-transparent lg:block" />
          <HelixarNode />
        </div>

        <div className="lg:hidden">
          <Connector vertical />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {outputCards.map((output, index) => (
            <OutputCard key={output.label} {...output} index={index} />
          ))}
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap justify-center gap-2">
        <MiniPill className="border-white/62 bg-white/54 text-[#56544f] backdrop-blur-xl">Brief in</MiniPill>
        <MiniPill className="border-white/62 bg-white/54 text-[#56544f] backdrop-blur-xl">Rules applied</MiniPill>
        <MiniPill className="border-white/62 bg-white/54 text-[#56544f] backdrop-blur-xl">Distribution out</MiniPill>
      </div>
    </div>
  );
}

function MainTransformationCard() {
  return (
    <BentoCard
      dominant
      eyebrow="Posts"
      title="Posts"
      body="Turn updates, launches, and ideas into channel-ready posts."
      className="min-h-[740px]"
    >
      <TransformationVisual />
    </BentoCard>
  );
}

function VoiceProofCard() {
  return (
    <BentoCard
      eyebrow="Replies"
      title="Replies"
      body="Show up in the right conversations while they are still moving."
      className="min-h-[356px]"
    >
      <div className="mt-7 rounded-[26px] border border-black/[0.075] bg-[#fbfbfa]/95 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_40px_rgba(17,17,16,0.045)]">
        <blockquote className="font-[var(--font-display)] text-[2rem] font-medium leading-[1.08] tracking-[-0.03em] text-[#111110]">
          &quot;Right moment. Right voice.&quot;
        </blockquote>

        <div className="mt-5 flex flex-wrap gap-2">
          <MiniPill>Tone matched</MiniPill>
          <MiniPill>Campaign context</MiniPill>
        </div>

        <p className="mt-4 text-xs leading-5 text-[#9c9a95]">
          Uses team notes.
        </p>
      </div>
    </BentoCard>
  );
}

function ControlProofCard() {
  return (
    <BentoCard
      eyebrow="Approvals"
      title="Approvals"
      body="Review sensitive work. Let routine work keep moving."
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
          <p className="text-xs text-[#9c9a95]">Final review</p>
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
          One campaign brief becomes posts, replies, reposts, and approvals across every account you connect.
        </p>
      </div>

      <div className="mt-12">
        <Reveal>
          <article className="relative overflow-hidden rounded-[36px] border border-black/[0.08] bg-white/54 p-4 shadow-[0_28px_90px_rgba(17,17,16,0.09)] backdrop-blur-xl md:p-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(17,17,16,0.06),transparent_38%)]"
            />
            <div className="relative z-10">
              <TransformationVisual />
            </div>
          </article>
        </Reveal>
      </div>
    </div>
  );
}
