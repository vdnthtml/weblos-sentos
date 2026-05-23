'use client';

import { useAuth } from '@/contexts/AuthContext';

interface WelcomeStepProps {
  onNext: () => void;
}

// Random pixel art images for variety
const PIXEL_ART_IMAGES = [
  'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1557683316-973673baf926?q=80&w=1000&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?q=80&w=1000&auto=format&fit=crop'
];

// Inspiring quotes for the card
const QUOTES = [
  "and the universe said I love you because you are love.",
  "create boldly, the world is waiting for your voice.",
  "every pixel of your content tells a story worth hearing.",
  "your creativity is the bridge between dreams and reality."
];

export function WelcomeStep({ onNext }: WelcomeStepProps) {
  const { user } = useAuth();
  
  // Get user's name from email if not available
  const userName = user?.name || user?.email?.split('@')[0] || 'Creator';
  
  // Pick random image and quote based on user id hash
  const hash = (userName || '').split('').reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0);
  const imageIndex = Math.abs(hash) % PIXEL_ART_IMAGES.length;
  const quoteIndex = Math.abs(hash) % QUOTES.length;

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 w-full max-w-5xl px-4 md:px-0 animate-in fade-in duration-700">
      
      {/* Left: Pixel Art Card - Hidden on very small screens, smaller on mobile */}
      <div className="relative group perspective-1000 hidden sm:block">
        <div className="relative w-[240px] h-[320px] md:w-[320px] md:h-[440px] bg-[#1a1a1a] rounded-2xl overflow-hidden shadow-2xl transition-transform duration-500 hover:scale-105 border border-white/5">
          {/* Gradient Background */}
          <div 
            className="absolute inset-0 bg-gradient-to-br from-purple-600/30 via-blue-600/20 to-pink-600/30"
            style={{ 
              backgroundImage: `url(${PIXEL_ART_IMAGES[imageIndex]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              imageRendering: 'auto'
            }}
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
          
          {/* User Name Tag */}
          <div className="absolute top-4 md:top-6 left-4 md:left-6">
            <div className="bg-black/40 backdrop-blur-md border border-white/20 text-white px-2.5 md:px-3 py-1 md:py-1.5 rounded-lg text-xs md:text-sm font-medium shadow-lg">
              {userName}
            </div>
          </div>
          
          {/* Quote */}
          <div className="absolute bottom-6 md:bottom-8 left-4 md:left-6 right-4 md:right-6">
            <p className="text-white/90 text-[10px] md:text-xs font-medium leading-relaxed font-mono">
              "{QUOTES[quoteIndex]}"
            </p>
          </div>
        </div>
      </div>
      
      {/* Right: Content */}
      <div className="flex flex-col items-center sm:items-start text-center sm:text-left space-y-4 md:space-y-6 max-w-md">
        <h1 className="text-4xl sm:text-5xl md:text-6xl text-white font-serif tracking-tight leading-tight">
          Welcome to <br />
          <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">Helixar</span>
        </h1>
        
        <p className="text-[#888] text-base md:text-lg leading-relaxed font-light">
          Your AI creative assistant that learns your unique style. Connect your accounts and we'll build your personalized Creative DNA.
        </p>
        
        <button
          onClick={onNext}
          className="group flex items-center gap-2 text-white text-sm font-medium mt-4 hover:text-purple-300 transition-colors"
        >
          <span>Begin</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="transition-transform group-hover:translate-x-1"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
      </div>
      
    </div>
  );
}
