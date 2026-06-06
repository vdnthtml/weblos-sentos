import type { Metadata } from 'next';
import { Bell, Building2, CalendarDays, Megaphone, Rocket, UserRound } from 'lucide-react';

import {
  MarketingCard,
  MarketingCtaBand,
  MarketingHero,
  MarketingShell,
} from '@/components/landing/MarketingPageShell';

export const metadata: Metadata = {
  title: 'Helixar Use Cases - LinkedIn and X Distribution',
  description: 'Use Helixar for founder presence, launches, team campaigns, sales visibility, events, and company announcements.',
};

const useCases = [
  {
    title: 'Founder presence',
    body: 'Keep your voice active without living on LinkedIn.',
    Icon: UserRound,
    meta: 'Founder',
  },
  {
    title: 'Product launches',
    body: 'Turn one launch into posts, replies, reposts, and quotes.',
    Icon: Rocket,
    meta: 'Launch',
  },
  {
    title: 'Team campaigns',
    body: 'Keep every account on the same narrative.',
    Icon: Megaphone,
    meta: 'Team',
  },
  {
    title: 'Sales visibility',
    body: 'Show up in relevant conversations while they are live.',
    Icon: Bell,
    meta: 'Sales',
  },
  {
    title: 'Event amplification',
    body: 'Coordinate posts and replies before, during, and after.',
    Icon: CalendarDays,
    meta: 'Events',
  },
  {
    title: 'Company announcements',
    body: 'Ship approved updates across brand, founder, and team accounts.',
    Icon: Building2,
    meta: 'Company',
  },
];

export default function UseCasesPage() {
  return (
    <MarketingShell>
      <MarketingHero
        eyebrow="Use cases"
        title="Built for visible teams."
        body="Helixar helps solo founders, small teams, and growing companies keep LinkedIn and X active without manual coordination."
      >
        <div className="relative overflow-hidden rounded-[34px] border border-black/[0.08] bg-white/80 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.88),0_22px_70px_rgba(17,17,16,0.08)] backdrop-blur-xl">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.64),rgba(255,255,255,0.18)_46%,rgba(245,245,243,0.36))]"
          />
          <div className="relative z-10">
            <div className="mb-5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#8b8984]">
              Accounts covered
            </div>
            <div className="grid grid-cols-2 gap-3">
              {['Brand', 'Founder', 'Team', 'Sales', 'Leaders', 'Employees'].map((account) => (
                <div
                  key={account}
                  className="rounded-2xl border border-black/[0.06] bg-white/84 px-4 py-4 text-sm font-medium text-[#111110] shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]"
                >
                  {account}
                </div>
              ))}
            </div>
          </div>
        </div>
      </MarketingHero>

      <section className="border-y border-black/[0.08] bg-white py-16 md:py-20">
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-5 px-6 md:grid-cols-2 md:px-8 lg:grid-cols-3 lg:px-10">
          {useCases.map((useCase) => (
            <MarketingCard key={useCase.title} {...useCase} />
          ))}
        </div>
      </section>

      <MarketingCtaBand />
    </MarketingShell>
  );
}
