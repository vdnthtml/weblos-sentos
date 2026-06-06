import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MessageSquare, ShieldCheck, UsersRound } from 'lucide-react';

import {
  MarketingCard,
  MarketingHero,
  MarketingShell,
} from '@/components/landing/MarketingPageShell';
import { CONTACT_EMAIL } from '@/lib/marketing';

export const metadata: Metadata = {
  title: 'Book a Meeting - Helixar',
  description: 'Book a Helixar meeting to map LinkedIn and X campaigns, accounts, approvals, and workflows.',
};

const meetingCards = [
  {
    title: 'What to send',
    body: 'Name, work email, company, team size, main use case, and message.',
    Icon: MessageSquare,
    meta: 'Details',
  },
  {
    title: 'Use cases',
    body: 'Founder presence, launches, team campaigns, sales visibility, events, and replies.',
    Icon: ShieldCheck,
    meta: 'Focus',
  },
  {
    title: 'What happens next',
    body: 'We map accounts, approvals, workflows, and reporting for LinkedIn and X.',
    Icon: UsersRound,
    meta: 'Plan',
  },
];

export default function BookPage() {
  // TODO: Replace this mailto fallback with a real booking integration when scheduling is ready.
  const mailtoBody = [
    'Name:',
    'Work email:',
    'Company:',
    'Team size:',
    'Main use case: Founder presence / Product launch / Team campaign / Sales visibility / Event campaign / LinkedIn + X replies / Other',
    'Message:',
  ].join('\n');
  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=Helixar meeting request&body=${encodeURIComponent(mailtoBody)}`;

  return (
    <MarketingShell>
      <MarketingHero
        eyebrow="Book a meeting"
        title="Show us your campaign."
        body="We'll show you how Helixar can keep it moving across LinkedIn and X."
      >
        <div className="relative overflow-hidden rounded-[34px] border border-[#242421] bg-[#111110] p-5 text-white shadow-[0_28px_90px_rgba(17,17,16,0.24)]">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.13),transparent_38%),linear-gradient(135deg,rgba(255,255,255,0.10),rgba(255,255,255,0.02)_48%,rgba(0,0,0,0.14))]"
          />
          <div className="relative z-10">
            <div className="mb-5 inline-flex rounded-full border border-white/14 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/64">
              Meeting request
            </div>
            <h2 className="font-[var(--font-display)] text-[2.4rem] font-medium leading-[1.03] tracking-[-0.04em] text-white md:text-[3.5rem]">
              Start with a quick note.
            </h2>
            <p className="mt-5 max-w-md text-sm leading-6 text-white/58">
              Email us and we will send meeting times with the right context already attached.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={mailtoHref}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[#111110] transition-colors hover:bg-white/86"
              >
                Book a meeting
                <ArrowRight size={16} strokeWidth={2.2} />
              </a>
              <Link
                href="/how-it-works"
                className="inline-flex items-center justify-center rounded-full border border-white/14 bg-white/[0.08] px-5 py-3 text-sm font-medium text-white/76 transition-colors hover:bg-white/[0.12]"
              >
                See how it works
              </Link>
            </div>
          </div>
        </div>
      </MarketingHero>

      <section className="border-y border-black/[0.08] bg-white py-16 md:py-20">
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-5 px-6 md:grid-cols-3 md:px-8 lg:px-10">
          {meetingCards.map((card) => (
            <MarketingCard key={card.title} {...card} />
          ))}
        </div>
      </section>
    </MarketingShell>
  );
}
