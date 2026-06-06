import Link from 'next/link';
import { ArrowRight, CheckCircle2, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

import { BOOKING_URL, MARKETING_NAV_ITEMS } from '@/lib/marketing';
import { cn } from '@/lib/utils';

type MarketingShellProps = {
  children: ReactNode;
};

type MarketingHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  children?: ReactNode;
};

type MarketingCardProps = {
  title: string;
  body: string;
  Icon?: LucideIcon;
  meta?: string;
  dark?: boolean;
};

export function MarketingShell({ children }: MarketingShellProps) {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fbfbfa] text-[#111110]">
      <MarketingHeader />
      <main id="main-content">{children}</main>
      <MarketingFooter />
    </div>
  );
}

export function MarketingHeader() {
  return (
    <header className="sticky top-4 z-50 mx-auto mt-4 w-[calc(100%-2rem)] max-w-[1240px] rounded-full border border-black/10 bg-white/82 px-4 shadow-[0_12px_36px_rgba(17,17,16,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl md:px-5">
      <div className="flex h-12 items-center justify-between gap-4">
        <Link href="/" className="helixar-logo-text transition-opacity hover:opacity-70">
          Helixar
        </Link>

        <nav className="flex items-center gap-2 md:gap-3">
          {MARKETING_NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="hidden rounded-full border border-transparent px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-black/[0.08] hover:bg-white/70 hover:text-neutral-950 md:block"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={BOOKING_URL}
            className="rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-neutral-800 whitespace-nowrap"
          >
            Book a meeting
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function MarketingHero({ eyebrow, title, body, children }: MarketingHeroProps) {
  return (
    <section className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-10 px-6 pb-16 pt-16 md:px-8 md:pb-20 md:pt-20 lg:grid-cols-[minmax(0,0.95fr)_minmax(320px,0.75fr)] lg:items-end lg:px-10">
      <div>
        <div className="mb-5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b8984]">
          {eyebrow}
        </div>
        <h1 className="font-[var(--font-display)] text-[3.35rem] font-medium leading-[0.98] tracking-[-0.045em] text-[#111110] md:text-[5.4rem] lg:text-[6.2rem]">
          {title}
        </h1>
        <p className="mt-7 max-w-[640px] text-[1.06rem] leading-7 text-[#56544f]">
          {body}
        </p>
      </div>
      {children ? <div>{children}</div> : null}
    </section>
  );
}

export function MarketingCard({ title, body, Icon, meta, dark = false }: MarketingCardProps) {
  return (
    <article
      className={cn(
        'relative overflow-hidden rounded-[28px] border p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_18px_60px_rgba(17,17,16,0.06)] backdrop-blur-xl md:p-7',
        dark
          ? 'border-white/14 bg-white/[0.08] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_22px_70px_rgba(0,0,0,0.22)]'
          : 'border-black/[0.08] bg-white/82 text-[#111110]'
      )}
    >
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0',
          dark
            ? 'bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.03)_48%,rgba(0,0,0,0.12))]'
            : 'bg-[linear-gradient(135deg,rgba(255,255,255,0.64),rgba(255,255,255,0.16)_48%,rgba(245,245,243,0.34))]'
        )}
      />
      <div className="relative z-10">
        <div className="mb-7 flex items-center justify-between gap-4">
          {Icon ? (
            <span
              className={cn(
                'flex size-11 items-center justify-center rounded-2xl border',
                dark ? 'border-white/14 bg-white/10 text-white' : 'border-[#deded9] bg-[#fbfbfa] text-[#111110]'
              )}
            >
              <Icon size={19} strokeWidth={1.9} />
            </span>
          ) : <span />}
          {meta ? (
            <span
              className={cn(
                'rounded-full border px-2.5 py-1 text-[11px] font-medium',
                dark ? 'border-white/12 bg-white/[0.08] text-white/58' : 'border-[#e6e6e2] bg-[#fbfbfa] text-[#77756f]'
              )}
            >
              {meta}
            </span>
          ) : null}
        </div>
        <h2 className={cn('font-[var(--font-display)] text-[1.8rem] font-medium leading-none tracking-[-0.035em]', dark ? 'text-white' : 'text-[#111110]')}>
          {title}
        </h2>
        <p className={cn('mt-4 text-sm leading-6', dark ? 'text-white/58' : 'text-[#6f6e69]')}>
          {body}
        </p>
      </div>
    </article>
  );
}

export function MarketingCtaBand({
  title = 'Stop managing distribution manually.',
  body = 'Bring the campaign. Helixar keeps it moving.',
}: {
  title?: string;
  body?: string;
}) {
  return (
    <section className="mx-auto w-full max-w-[1000px] px-6 py-16 md:px-8 md:py-20 lg:px-10">
      <div className="relative overflow-hidden rounded-[36px] border border-[#242421] bg-[#111110] px-6 py-14 text-center text-white shadow-[0_30px_100px_rgba(17,17,16,0.24)] md:px-12 md:py-[4.5rem]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.13),transparent_38%),linear-gradient(135deg,rgba(255,255,255,0.10),rgba(255,255,255,0.02)_48%,rgba(0,0,0,0.14))]"
        />
        <div className="relative z-10">
          <div className="mx-auto mb-5 inline-flex rounded-full border border-white/14 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/64">
            Campaign ready
          </div>
          <h2 className="mx-auto max-w-3xl font-[var(--font-display)] text-[2.4rem] font-medium leading-[1.05] tracking-[-0.035em] text-white md:text-[4rem]">
            {title}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-white/62">
            {body}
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
    </section>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <div key={item} className="flex items-center gap-3 rounded-2xl border border-black/[0.06] bg-white/84 px-4 py-3 text-sm font-medium text-[#111110] shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
          <CheckCircle2 size={16} strokeWidth={2.1} />
          <span>{item}</span>
        </div>
      ))}
    </div>
  );
}

function MarketingFooter() {
  return (
    <footer className="border-t border-black/[0.08] py-10">
      <div className="mx-auto flex w-full max-w-[1240px] flex-col gap-6 px-6 text-sm text-[#8b8984] md:flex-row md:items-center md:justify-between md:px-8 lg:px-10">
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
    </footer>
  );
}
