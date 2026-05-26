'use client';

import React, { useState } from 'react';
import { Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { initializePaddle, Paddle } from '@paddle/paddle-js';

import { useAuth } from '@/contexts/AuthContext';
import DitherShaderDemo from '@/components/dither-shader-demo';

const pricingFaqs = [
  {
    question: "Won't it sound like AI?",
    answer: "Only if it doesn't work. Our first user's words: \"I can't even tell if I wrote it or Helixar did.\" The product fails if it doesn't sound like you — so that's the only thing we obsess over."
  },
  {
    question: "How much time does it actually take?",
    answer: "20 minutes a day to review and approve. That's it."
  },
  {
    question: "How fast does setup take?",
    answer: "One onboarding call. Live within 48 hours."
  }
];

export default function PricingPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleCheckout = async (priceId: string) => {
    if (!user) {
      window.location.href = '/auth/sign-in?redirect=/pricing';
      return;
    }

    try {
      setIsLoading(true);
      const paddle = await initializePaddle({
        token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN!,
        environment: (process.env.NEXT_PUBLIC_PADDLE_ENV as 'sandbox' | 'production') || 'sandbox'
      });

      if (paddle) {
        paddle.Checkout.open({
          items: [{ priceId, quantity: 1 }],
          customData: {
            userId: user.userId,
            email: user.email
          },
          settings: {
            displayMode: 'overlay',
            theme: 'light',
            locale: 'en'
          }
        });
      }
    } catch (error) {
      console.error('Paddle checkout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative isolate min-h-screen bg-white flex flex-col font-sans text-gray-900 overflow-x-hidden animate-in fade-in duration-500">
      <DitherShaderDemo className="fixed inset-0 z-0 opacity-[0.5]" />
      <div className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.25)_0%,rgba(255,255,255,0.48)_45%,rgba(255,255,255,0.78)_100%)]" aria-hidden="true" />

      {/* Header */}
      <header className="fixed top-4 left-1/2 w-[calc(100%-2rem)] md:w-[calc(100%-4rem)] max-w-[1200px] -translate-x-1/2 flex justify-between items-center py-3 px-5 md:px-6 lg:px-8 rounded-full bg-white/78 backdrop-blur-2xl border border-white/70 shadow-[0_12px_40px_rgba(17,17,16,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] z-50">
        <Link href="/" className="cursor-pointer hover:opacity-70 transition-opacity">
          <h1 className="text-[28px] font-serif tracking-tight text-gray-900">Helixar</h1>
        </Link>

        <div className="flex items-center gap-4 md:gap-6">
          <Link href="/pricing" className="text-[15px] font-normal text-gray-900 transition-colors">Pricing</Link>
          {user ? (
            <Link href="/chat" className="text-[15px] font-medium bg-black text-white px-6 py-2.5 rounded-full hover:bg-gray-800 transition-colors shadow-sm hover:shadow-md whitespace-nowrap">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/auth/sign-in" className="hidden md:block text-[15px] font-normal text-gray-900 hover:text-black transition-colors">How it works</Link>
              <Link href="/auth/sign-up" className="text-[15px] font-medium bg-black text-white px-6 py-2.5 rounded-full hover:bg-gray-800 transition-colors shadow-sm hover:shadow-md whitespace-nowrap">
                Get early access
              </Link>
            </>
          )}
        </div>
      </header>

      <div className="relative z-10 flex-1 px-6 md:px-8 lg:px-16 pt-32 pb-12 md:pt-36 md:pb-20 max-w-[1200px] mx-auto w-full">
        <div className="pricing-page-intro">
          <h2 className="pricing-page-headline">One channel or all of them.</h2>
          <p className="pricing-page-subhead">No hidden fees. No long-term contracts. Cancel any time.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <PricingCard
            tier="Solo"
            price="$19.99"
            period="/mo"
            channels={["LinkedIn"]}
            features={[
              "Voice training",
              "AI drafts",
              "20-min daily review",
              "Slack / Telegram integration"
            ]}
            buttonText="Get early access"
            disabled={true}
          />

          <PricingCard
            tier="Growth"
            price="$99.99"
            period="/mo"
            isPopular={true}
            channels={["LinkedIn", "X"]}
            features={[
              "Everything in Solo",
              "Cross-channel content loop",
              "Compounding content engine",
              "Priority support"
            ]}
            buttonText={isLoading ? "Loading..." : "Get early access"}
            onCheckout={() => handleCheckout(process.env.NEXT_PUBLIC_PADDLE_PRICE_ID_PRO || 'pri_01ke84n7c6kytf2hjyvps0maq2')}
            isLoading={isLoading}
          />

          <PricingCard
            tier="Full Stack"
            price="$199.99"
            period="/mo"
            channels={["LinkedIn", "X", "Reddit", "SEO", "GEO"]}
            features={[
              "Everything in Growth",
              "SEO layer",
              "GEO + LLM citation building",
              "Priority onboarding"
            ]}
            buttonText="Get early access"
            href="mailto:sales@helixar.pro"
          />
        </div>

        <p className="pricing-closing-line">
          One inbound deal covers a year of the full stack. The manual grind doesn&apos;t.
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
      </div>

      <footer className="landing-footer relative z-10 px-6 md:px-8 lg:px-16 mt-auto">
        <div className="landing-footer-marquee" aria-hidden="true">
          <div className="landing-footer-marquee-track">
            <span>Helixar</span>
            <span>Distribution that compounds</span>
            <span>Founder voice</span>
            <span>Every channel in sync</span>
            <span>Helixar</span>
            <span>Distribution that compounds</span>
            <span>Founder voice</span>
            <span>Every channel in sync</span>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            © 2026 Helixar. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link href="/" className="text-gray-500 hover:text-black transition-colors">Home</Link>
            <Link href="/pricing" className="text-gray-500 hover:text-black transition-colors">Pricing</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

const PricingCard = ({ tier, price, period, channels, features, isPopular, buttonText, onCheckout, href, disabled, isLoading }: any) => (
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
        <a
          href={href}
          className={isPopular ? 'pricing-cta pricing-cta-featured' : 'pricing-cta'}
        >
          {buttonText}
        </a>
      ) : (
        <button
          onClick={onCheckout}
          disabled={disabled || isLoading}
          className={isPopular ? 'pricing-cta pricing-cta-featured flex items-center justify-center gap-2' : 'pricing-cta flex items-center justify-center gap-2'}
        >
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          {buttonText}
        </button>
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
