import type { Metadata } from 'next';
import { CheckCircle2, FileText, Link2, RefreshCw, ShieldCheck } from 'lucide-react';

import {
  CheckList,
  MarketingCard,
  MarketingCtaBand,
  MarketingHero,
  MarketingShell,
} from '@/components/landing/MarketingPageShell';

export const metadata: Metadata = {
  title: 'How Helixar Works - LinkedIn and X Campaign Workflows',
  description: 'Connect accounts, add campaign context, review sensitive work, and keep LinkedIn and X moving from one workspace.',
};

const steps = [
  {
    title: 'Connect your accounts',
    body: 'Link LinkedIn, X, and the accounts your team needs active.',
    Icon: Link2,
    meta: 'Step 01',
  },
  {
    title: 'Add campaign context',
    body: 'Bring the launch, docs, voice notes, rules, and approvals.',
    Icon: FileText,
    meta: 'Step 02',
  },
  {
    title: 'Review what matters',
    body: 'Approve sensitive posts, replies, reposts, and comments.',
    Icon: ShieldCheck,
    meta: 'Step 03',
  },
  {
    title: 'Keep it moving',
    body: 'Routine work continues across connected accounts and campaigns.',
    Icon: RefreshCw,
    meta: 'Step 04',
  },
];

export default function HowItWorksPage() {
  return (
    <MarketingShell>
      <MarketingHero
        eyebrow="How it works"
        title="Launch once. Keep moving."
        body="Helixar turns campaign context into LinkedIn and X distribution with review, rules, and reporting built in."
      >
        <div className="relative overflow-hidden rounded-[34px] border border-[#242421] bg-[#111110] p-4 text-white shadow-[0_28px_90px_rgba(17,17,16,0.24)] md:p-5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_40%_0%,rgba(255,255,255,0.13),transparent_36%),linear-gradient(135deg,rgba(255,255,255,0.11),rgba(255,255,255,0.02)_50%,rgba(0,0,0,0.15))]"
          />
          <div className="relative z-10 rounded-[26px] border border-white/14 bg-white/[0.08] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/44">
                  Campaign command
                </div>
                <h2 className="mt-2 font-[var(--font-display)] text-[2.2rem] font-medium leading-none tracking-[-0.04em] text-white">
                  LinkedIn + X
                </h2>
              </div>
              <span className="rounded-full border border-white/14 bg-white/10 px-3 py-1.5 text-xs font-medium text-white/72">
                Live
              </span>
            </div>
            <CheckList
              items={[
                'Brief approved',
                'Replies live',
                'Review queue ready',
                'Report updated',
              ]}
            />
          </div>
        </div>
      </MarketingHero>

      <section className="border-y border-black/[0.08] bg-white py-16 md:py-20">
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-5 px-6 md:grid-cols-2 md:px-8 lg:grid-cols-4 lg:px-10">
          {steps.map((step) => (
            <MarketingCard key={step.title} {...step} />
          ))}
        </div>
      </section>

      <MarketingCtaBand />
    </MarketingShell>
  );
}
