'use client';

import React from 'react';
import { Check } from 'lucide-react';
import Link from 'next/link';

import DitherShaderDemo from '@/components/dither-shader-demo';
import { BOOKING_URL, MARKETING_NAV_ITEMS } from '@/lib/marketing';

const pricingFaqs = [
  {
    question: "Can solo founders use it?",
    answer: "Yes. Start with founder presence, then add team accounts when the workflow grows."
  },
  {
    question: "How much review does it need?",
    answer: "You approve sensitive posts and replies. Routine approved work keeps moving."
  },
  {
    question: "How does setup work?",
    answer: "We connect accounts, docs, and team chat, then map review rules before anything goes live."
  }
];

export default function PricingPage() {
  return (
    <div className="relative isolate min-h-screen bg-white flex flex-col font-sans text-gray-900 overflow-x-hidden animate-in fade-in duration-500">
      <DitherShaderDemo className="fixed inset-0 z-0 opacity-[0.5]" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.25)_0%,rgba(255,255,255,0.48)_45%,rgba(255,255,255,0.78)_100%)]" aria-hidden="true" />

      {/* Header */}
      <header className="fixed top-4 left-1/2 w-[calc(100%-2rem)] md:w-[calc(100%-4rem)] max-w-[1200px] -translate-x-1/2 flex justify-between items-center py-3 px-5 md:px-6 lg:px-8 rounded-full bg-white/78 backdrop-blur-2xl border border-white/70 shadow-[0_12px_40px_rgba(17,17,16,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] z-50">
        <Link href="/" className="cursor-pointer hover:opacity-70 transition-opacity">
          <span className="text-[28px] font-serif tracking-tight text-gray-900">Helixar</span>
        </Link>

        <div className="flex items-center gap-4 md:gap-6">
          {MARKETING_NAV_ITEMS.map((item) => (
            <Link key={item.href} href={item.href} className="hidden md:block text-[15px] font-normal text-gray-900 hover:text-black transition-colors">
              {item.label}
            </Link>
          ))}
          <Link href={BOOKING_URL} className="text-[15px] font-medium bg-black text-white px-6 py-2.5 rounded-full hover:bg-gray-800 transition-colors shadow-sm hover:shadow-md whitespace-nowrap">
            Book a meeting
          </Link>
        </div>
      </header>

      <main id="main-content" className="relative z-10 flex-1 px-6 md:px-8 lg:px-16 pt-32 pb-12 md:pt-36 md:pb-20 max-w-[1200px] mx-auto w-full">
        <div className="pricing-page-intro">
          <h1 className="pricing-page-headline">Pick the workflow you need.</h1>
          <p className="pricing-page-subhead">Start with one account or coordinate the whole team.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <PricingCard
            tier="Solo"
            price="Custom"
            channels={["LinkedIn", "X"]}
            features={[
              "Founder presence",
              "Posts and replies",
              "Voice guardrails",
              "Final review"
            ]}
            buttonText="Book a meeting"
            href={BOOKING_URL}
          />

          <PricingCard
            tier="Team"
            price="Custom"
            isPopular={true}
            channels={["LinkedIn", "X", "Team accounts"]}
            features={[
              "Campaign workflows",
              "Replies and reposts",
              "Slack / Telegram / WhatsApp",
              "Campaign reporting"
            ]}
            buttonText="Book a meeting"
            href={BOOKING_URL}
          />

          <PricingCard
            tier="Larger teams"
            price="Custom"
            channels={["LinkedIn", "X", "Multiple accounts"]}
            features={[
              "Approval rules",
              "Account coverage",
              "Team permissions",
              "Reporting cadence"
            ]}
            buttonText="Book a meeting"
            href={BOOKING_URL}
          />
        </div>

        <p className="pricing-closing-line">
          Bring the campaign. We will map what should move.
        </p>

        <section className="pricing-faq">
          <div className="pricing-faq-label">Common questions</div>
          {pricingFaqs.map((faq) => (
            <div key={faq.question} className="pricing-faq-item">
              <h3 className="pricing-faq-question">{faq.question}</h3>
              <p className="pricing-faq-answer">{faq.answer}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="landing-footer relative z-10 px-6 md:px-8 lg:px-16 mt-auto">
        <div className="landing-footer-marquee" aria-hidden="true">
          <div className="landing-footer-marquee-track">
            <span>Helixar</span>
            <span>LinkedIn + X</span>
            <span>Campaigns moving</span>
            <span>Approvals ready</span>
            <span>Helixar</span>
            <span>LinkedIn + X</span>
            <span>Campaigns moving</span>
            <span>Approvals ready</span>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            &copy; 2026 Helixar. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link href="/" className="text-gray-500 hover:text-black transition-colors">Home</Link>
            <Link href={BOOKING_URL} className="text-gray-500 hover:text-black transition-colors">Book a meeting</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const PricingCard = ({ tier, price, period, channels, features, isPopular, buttonText, href }: any) => (
  <div className={isPopular ? 'pricing-card pricing-card-featured' : 'pricing-card'}>
    <div className="flex items-start justify-between gap-4">
      <div className="pricing-tier-label">{tier}</div>
      {isPopular && <div className="pricing-badge">Most popular</div>}
    </div>

    <div className="pricing-price-wrap">
      <span className="pricing-price">{price}</span>
      {period && <span className="pricing-period">{period}</span>}
    </div>

    <div className="pricing-channel-tags">
      {channels.map((channel: string) => (
        <span key={channel} className="pricing-channel-tag">{channel}</span>
      ))}
    </div>

    <div className="mb-6">
      {href ? (
        <Link
          href={href}
          className={isPopular ? 'pricing-cta pricing-cta-featured' : 'pricing-cta'}
        >
          {buttonText}
        </Link>
      ) : (
        <Link
          href={BOOKING_URL}
          className={isPopular ? 'pricing-cta pricing-cta-featured' : 'pricing-cta'}
        >
          {buttonText}
        </Link>
      )}
    </div>

    <ul className="flex-1">
      {features.map((feat: string, i: number) => (
        <li key={i} className="pricing-feature-row">
          <Check className="pricing-feature-icon" strokeWidth={2.5} />
          <span>{feat}</span>
        </li>
      ))}
    </ul>
  </div>
);
