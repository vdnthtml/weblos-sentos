'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown } from 'lucide-react';
import { CreativeDnaDisplay } from '../dna/CreativeDnaDisplay';
import { useAuth } from '@/contexts/AuthContext';

interface DnaCardProps {
  dna?: any;
  connections?: any[];
  onRefresh?: () => void;
  onEdit?: (updatedDna: any) => void;
  userName?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

/**
 * Clean any broken HTML/CSS class names that may have leaked into text
 */
function cleanText(text: string | undefined | null): string {
  if (!text) return '';
  return text
    .replace(/\d+\s*font-serif">/g, '')
    .replace(/"text-white[^"]*">/g, '')
    .replace(/<[^>]*>/g, '') // Remove any HTML tags
    .replace(/class="[^"]*"/g, '')
    .replace(/style="[^"]*"/g, '')
    .trim();
}

// Simple in-memory cache for DNA data
const dnaCache: {
  data: any | null;
  timestamp: number;
  CACHE_DURATION: number;
} = {
  data: null,
  timestamp: 0,
  CACHE_DURATION: 5 * 60 * 1000, // 5 minutes
};

export default function DnaCard({ dna, connections = [], onRefresh, onEdit, userName }: DnaCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<'youtube' | 'twitter' | 'linkedin'>('youtube');
  
  // Check if user has Pro tier
  const isPro = user?.tier === 'pro';
  const [markdownDna, setMarkdownDna] = useState<{
    markdown: string;
    channelName: string;
    userName?: string;
    generatedAt: string;
    videosAnalyzed: number;
    avgViews: number;
  } | null>(null);
  const [hasAttemptedLoad, setHasAttemptedLoad] = useState(false);
  const hasFetched = useRef(false);

  // Helper: Add auth header
  const getAuthHeaders = () => {
    const headers: any = { 'Content-Type': 'application/json' };
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
    if (idToken) {
      headers['Authorization'] = 'Bearer ' + idToken;
    }
    return headers;
  };

  // Check cache on mount
  useEffect(() => {
    if (dnaCache.data && Date.now() - dnaCache.timestamp < dnaCache.CACHE_DURATION) {
      setMarkdownDna(dnaCache.data);
      setHasAttemptedLoad(true);
    }
  }, []);

  // Lazy load: Fetch DNA only when expanded (and not already cached)
  useEffect(() => {
    if (isExpanded && !markdownDna && !hasFetched.current && !isLoading) {
      fetchMarkdownDna();
    }
  }, [isExpanded]);

  const fetchMarkdownDna = async () => {
    // Check cache first
    if (dnaCache.data && Date.now() - dnaCache.timestamp < dnaCache.CACHE_DURATION) {
      setMarkdownDna(dnaCache.data);
      setHasAttemptedLoad(true);
      return;
    }

    hasFetched.current = true;
    setIsLoading(true);
    
    try {
      const response = await fetch(`${API_URL}/api/personalization/dna-markdown`, {
        credentials: 'include',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        if (data.dna) {
          setMarkdownDna(data.dna);
          // Update cache
          dnaCache.data = data.dna;
          dnaCache.timestamp = Date.now();
        }
      }
    } catch (error) {
      console.log('No markdown DNA found');
    } finally {
      setIsLoading(false);
      setHasAttemptedLoad(true);
    }
  };

  const handleGetStarted = () => {
    sessionStorage.setItem('intentional_onboarding', 'true');
    sessionStorage.removeItem('onboarding_complete');
    sessionStorage.removeItem('onboarding_last_check');
    router.push('/onboarding');
  };

  const handleGenerateDna = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch(`${API_URL}/api/personalization/generate-dna-markdown`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ userName })
      });

      if (response.ok) {
        const { dna } = await response.json();
        setMarkdownDna(dna);
        // Update cache
        dnaCache.data = dna;
        dnaCache.timestamp = Date.now();
      } else {
        alert('Failed to generate DNA. Please try again.');
      }
    } catch (error) {
      console.error('Error generating DNA:', error);
      alert('Failed to generate DNA. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  // Check which platforms are connected
  const hasYoutube = connections.some(c => c.platform === 'youtube');
  const hasTwitter = connections.some(c => c.platform === 'twitter');
  const hasLinkedin = connections.some(c => c.platform === 'linkedin');
  const hasDna = !!(markdownDna || dna?.platforms);
  const hasConnections = connections.length > 0;
  
  // Display name: use prop, then DNA userName, then channel name
  const displayName = userName || markdownDna?.userName || markdownDna?.channelName || 'Your';
  const generatedDate = markdownDna?.generatedAt || dna?.generatedAt;

  return (
    <div className="bg-[#1a1a1a] rounded-2xl border border-white/5 overflow-hidden">
      {/* Header - Always visible */}
      <button
        onClick={handleExpand}
        className="w-full flex items-center justify-between p-6 hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-4">
          {/* Thumbnail with gradient */}
          <div className="relative w-14 h-14 rounded-xl overflow-hidden">
            <div 
              className="absolute inset-0 opacity-60"
              style={{ 
                backgroundImage: 'url(https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=200&auto=format&fit=crop)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-black/40 to-black/80 flex items-center justify-center">
              <span className="text-white text-lg font-serif">DNA</span>
            </div>
          </div>
          
          <div className="text-left">
            <h3 className="text-lg font-serif text-white">Creative DNA</h3>
            <p className="text-[#666] text-sm">
              {displayName}{displayName !== 'Your' ? "'s" : ''} creative profile
              {generatedDate && <span className="font-mono"> • {new Date(generatedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {!hasDna && !hasConnections && (
            <span 
              onClick={(e) => { e.stopPropagation(); handleGetStarted(); }}
              className="px-4 py-2 text-sm text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg transition-all cursor-pointer"
            >
              Get Started
            </span>
          )}
          {!hasDna && hasConnections && (
            <span 
              onClick={(e) => { e.stopPropagation(); handleGenerateDna(); }}
              className="px-4 py-2 text-sm text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg transition-all cursor-pointer"
            >
              {isGenerating ? 'Generating...' : 'Generate'}
            </span>
          )}
          {(hasDna || hasConnections) && (
            <>
              <span className="text-[#444] text-sm hidden sm:block">
                {isExpanded ? 'Collapse' : 'View DNA'}
              </span>
              <motion.svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-[#666]"
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <path d="M6 9l6 6 6-6" />
              </motion.svg>
            </>
          )}
        </div>
      </button>

      {/* Expanded View */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/5">
              {/* Platform Tabs */}
              <div className="flex items-center gap-2 p-4 border-b border-white/5 bg-black/20">
                {/* YouTube Tab */}
                <button
                  onClick={() => setSelectedPlatform('youtube')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    selectedPlatform === 'youtube' 
                      ? 'bg-white/10 text-white' 
                      : hasYoutube 
                        ? 'text-[#888] hover:text-white hover:bg-white/5' 
                        : 'text-[#444] cursor-not-allowed'
                  }`}
                  disabled={!hasYoutube}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                  <span className="text-sm">YouTube</span>
                  {!hasYoutube && <span className="text-xs text-[#555]">(not connected)</span>}
                </button>
                
                {/* Twitter Tab */}
                <button
                  onClick={() => setSelectedPlatform('twitter')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    selectedPlatform === 'twitter' 
                      ? 'bg-white/10 text-white' 
                      : hasTwitter 
                        ? 'text-[#888] hover:text-white hover:bg-white/5' 
                        : 'text-[#444] cursor-not-allowed'
                  }`}
                  disabled={!hasTwitter}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                  <span className="text-sm">X / Twitter</span>
                  {!hasTwitter && <span className="text-xs text-[#555]">(not connected)</span>}
                </button>
                
                {/* LinkedIn Tab */}
                <button
                  onClick={() => setSelectedPlatform('linkedin')}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                    selectedPlatform === 'linkedin' 
                      ? 'bg-white/10 text-white' 
                      : hasLinkedin 
                        ? 'text-[#888] hover:text-white hover:bg-white/5' 
                        : 'text-[#444] cursor-not-allowed'
                  }`}
                  disabled={!hasLinkedin}
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  <span className="text-sm">LinkedIn</span>
                  {!hasLinkedin && <span className="text-xs text-[#555]">(not connected)</span>}
                </button>
              </div>

              {/* Loading State */}
              {isLoading && (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 border-2 border-white/10 rounded-full" />
                    <div className="absolute inset-0 w-12 h-12 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                  <p className="text-[#666] text-sm font-mono">Loading your DNA...</p>
                </div>
              )}

              {/* Generating State */}
              {isGenerating && (
                <div className="flex flex-col items-center justify-center py-16 gap-4">
                  <div className="relative w-[200px] h-[120px] bg-[#0f0f0f] rounded-xl overflow-hidden">
                    <div 
                      className="absolute inset-0 opacity-40 animate-pulse"
                      style={{ 
                        backgroundImage: 'url(https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
                    <div className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-white/60 to-transparent animate-scan" />
                  </div>
                  <div className="text-center">
                    <p className="text-white text-sm font-serif mb-1">Generating your DNA</p>
                    <p className="text-[#666] text-xs font-mono">This may take up to 90 seconds</p>
                  </div>
                </div>
              )}

              {/* YouTube DNA Content */}
              {!isLoading && !isGenerating && selectedPlatform === 'youtube' && (
                <>
                  {markdownDna ? (
                    <div className="p-6">
                      <CreativeDnaDisplay
                        markdown={markdownDna.markdown}
                        channelName={markdownDna.channelName}
                        userName={userName || markdownDna.userName}
                        generatedAt={markdownDna.generatedAt}
                        videosAnalyzed={markdownDna.videosAnalyzed}
                        avgViews={markdownDna.avgViews}
                      />
                    </div>
                  ) : hasYoutube ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                      <div className="w-16 h-16 bg-white/5 rounded-xl flex items-center justify-center">
                        <svg className="w-8 h-8 text-red-500/50" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                      </div>
                      <div className="text-center">
                        <p className="text-white text-sm font-serif mb-1">YouTube DNA not generated yet</p>
                        <p className="text-[#666] text-xs">Click generate to analyze your YouTube content</p>
                      </div>
                      <button
                        onClick={handleGenerateDna}
                        className="mt-2 px-5 py-2.5 text-sm text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all"
                      >
                        Generate YouTube DNA
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                      <p className="text-[#666]">Connect YouTube to generate DNA</p>
                      <button
                        onClick={handleGetStarted}
                        className="px-5 py-2.5 text-sm text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all"
                      >
                        Connect YouTube
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Twitter DNA Content */}
              {!isLoading && !isGenerating && selectedPlatform === 'twitter' && (
                <>
                  {hasTwitter && dna?.platforms?.twitter ? (
                    <div className="p-6">
                      <PlatformDnaDisplay 
                        platform="twitter" 
                        data={dna.platforms.twitter} 
                        userName={userName}
                      />
                    </div>
                  ) : hasTwitter ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                      <div className="w-16 h-16 bg-white/5 rounded-xl flex items-center justify-center">
                        <svg className="w-8 h-8 text-white/50" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                      </div>
                      <div className="text-center">
                        <p className="text-white text-sm font-serif mb-1">Twitter/X DNA not generated yet</p>
                        <p className="text-[#666] text-xs">Generate your DNA to analyze Twitter content</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                      <p className="text-[#666]">Connect Twitter/X to generate DNA</p>
                      <button
                        onClick={handleGetStarted}
                        className="px-5 py-2.5 text-sm text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all"
                      >
                        Connect Twitter/X
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* LinkedIn DNA Content */}
              {!isLoading && !isGenerating && selectedPlatform === 'linkedin' && (
                <>
                  {hasLinkedin && dna?.platforms?.linkedin ? (
                    <div className="p-6">
                      <PlatformDnaDisplay 
                        platform="linkedin" 
                        data={dna.platforms.linkedin} 
                        userName={userName}
                      />
                    </div>
                  ) : hasLinkedin ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                      <div className="w-16 h-16 bg-white/5 rounded-xl flex items-center justify-center">
                        <svg className="w-8 h-8 text-blue-500/50" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                      </div>
                      <div className="text-center">
                        <p className="text-white text-sm font-serif mb-1">LinkedIn DNA not generated yet</p>
                        <p className="text-[#666] text-xs">Generate your DNA to analyze LinkedIn content</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 gap-4">
                      <p className="text-[#666]">Connect LinkedIn to generate DNA</p>
                      <button
                        onClick={handleGetStarted}
                        className="px-5 py-2.5 text-sm text-white bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all"
                      >
                        Connect LinkedIn
                      </button>
                    </div>
                  )}
                </>
              )}
              
              {/* Actions Footer */}
              {(markdownDna || dna?.platforms) && !isLoading && !isGenerating && selectedPlatform === 'youtube' && (
                <div className="flex items-center justify-between px-6 py-4 border-t border-white/5 bg-black/20">
                  {isPro ? (
                    <button
                      onClick={handleGenerateDna}
                      disabled={isGenerating}
                      className="text-sm text-[#666] hover:text-white transition-colors disabled:opacity-50"
                    >
                      ↻ Regenerate DNA
                    </button>
                  ) : (
                    <button
                      onClick={() => router.push('/pricing')}
                      className="group flex items-center gap-2 text-sm text-[#666] hover:text-amber-400 transition-colors"
                    >
                      <Crown size={14} className="text-amber-500/70 group-hover:text-amber-400" />
                      <span>Regenerate DNA</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 border border-amber-500/30 font-medium">
                        PRO
                      </span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsExpanded(false)}
                    className="text-sm text-[#666] hover:text-white transition-colors"
                  >
                    Collapse
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Scan animation CSS */}
      <style jsx>{`
        @keyframes scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

/**
 * Display platform-specific DNA (Twitter, LinkedIn) with matte black design
 * Shows ALL available data fields
 */
function PlatformDnaDisplay({ platform, data, userName }: { platform: string; data: any; userName?: string }) {
  const platformName = platform === 'twitter' ? 'X / Twitter' : 'LinkedIn';
  const displayName = userName || data?.username?.replace('@', '') || 'Your';
  let sectionNum = 0;
  
  const SectionHeader = ({ title }: { title: string }) => {
    sectionNum++;
    return (
      <div className="flex items-center gap-3 mb-4">
        <span className="text-[#444] text-xs font-mono">{String(sectionNum).padStart(2, '0')}</span>
        <div className="w-8 h-[1px] bg-white/10" />
        <h3 className="text-xl font-serif text-white">{title}</h3>
      </div>
    );
  };
  
  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4 pb-6 border-b border-white/5">
        <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
          {platform === 'twitter' ? (
            <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          ) : (
            <svg className="w-6 h-6 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
          )}
        </div>
        <div>
          <h2 className="text-2xl font-serif text-white">{displayName}'s {platformName} DNA</h2>
          <p className="text-[#666] text-sm font-mono">
            {data?.username && (platform === 'twitter' ? (data.username.startsWith('@') ? data.username : `@${data.username}`) : data.username)}
          </p>
        </div>
      </div>

      {/* 1. Writing Style */}
      {data?.writingStyle && (
        <section>
          <SectionHeader title="Content Style" />
          <div className="pl-12 border-l border-white/5">
            <p className="text-[#888] leading-relaxed font-light">{cleanText(data.writingStyle)}</p>
          </div>
        </section>
      )}

      {/* 2. Content Themes */}
      {data?.contentThemes && (Array.isArray(data.contentThemes) ? data.contentThemes.length > 0 : Object.keys(data.contentThemes).length > 0) && (
        <section>
          <SectionHeader title="Content Themes" />
          <div className="pl-12 border-l border-white/5 space-y-4">
            {(Array.isArray(data.contentThemes)
              ? data.contentThemes
              : Object.entries(data.contentThemes).map(([theme, info]: [string, any]) => ({
                  theme,
                  percentage: typeof info === 'object' ? (info.percentage || 0) : 0,
                  evidence: typeof info === 'object' ? (info.evidence || info.dominance || '') : '',
                  examples: typeof info === 'object' ? (info.examples || []) : [],
                }))
            ).map((theme: any, i: number) => (
              <div key={i}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-white font-medium">{cleanText(theme.theme)}</span>
                  <span className="text-white font-mono text-sm">{theme.percentage}%</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-1.5 mb-2">
                  <div
                    className="bg-white/40 h-1.5 rounded-full transition-all"
                    style={{ width: `${Math.min(theme.percentage, 100)}%` }}
                  />
                </div>
                {theme.evidence && (
                  <p className="text-[#666] text-sm mb-2">{cleanText(theme.evidence)}</p>
                )}
                {theme.examples && theme.examples.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {theme.examples.slice(0, 2).map((ex: string, j: number) => {
                      const cleaned = cleanText(ex);
                      return (
                        <p key={j} className="text-[#555] text-xs pl-3 border-l border-white/10 truncate">
                          "{cleaned.length > 100 ? cleaned.substring(0, 100) + '...' : cleaned}"
                        </p>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Voice & Tone */}
      {data?.voice && (data.voice.description || data.voice.toneSpectrum || data.voice.authenticQuotes?.length > 0) && (
        <section>
          <SectionHeader title="Voice & Tone" />
          <div className="pl-12 border-l border-white/5 space-y-4">
            {data.voice.description && (
              <p className="text-[#888] leading-relaxed font-light">{cleanText(data.voice.description)}</p>
            )}
            
            {/* Tone Spectrum */}
            {data.voice.toneSpectrum && Object.keys(data.voice.toneSpectrum).length > 0 && (
              <div className="space-y-2">
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider">Tone Spectrum</p>
                <div className="grid grid-cols-1 gap-2">
                  {Object.entries(data.voice.toneSpectrum).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex justify-between items-center bg-white/5 rounded-lg px-3 py-2">
                      <span className="text-[#888] text-sm capitalize">{key}</span>
                      <span className="text-white/80 text-sm">{cleanText(String(value))}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Authentic Quotes */}
            {data.voice.authenticQuotes && data.voice.authenticQuotes.length > 0 && (
              <div className="space-y-3">
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider">Authentic Quotes</p>
                {data.voice.authenticQuotes.map((quote: string, i: number) => {
                  // Clean up the quote - remove extra quotes if present
                  const cleanQuote = cleanText(quote).replace(/^["]+|["]+$/g, '').trim();
                  return (
                    <div key={i} className="pl-4 border-l-2 border-white/20 py-2 bg-white/5 rounded-r-lg">
                      <p className="text-white/80 font-serif italic text-sm">"{cleanQuote}"</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 4. Expertise Areas */}
      {data?.expertise && data.expertise.length > 0 && (
        <section>
          <SectionHeader title="Expertise Areas" />
          <div className="pl-12 border-l border-white/5 space-y-4">
            {data.expertise.map((exp: any, i: number) => (
              <div key={i} className="bg-white/5 rounded-xl p-4">
                <p className="text-white font-medium mb-2">{cleanText(exp.area)}</p>
                {exp.depthIndicators && (
                  <p className="text-[#888] text-sm mb-1">
                    <span className="text-[#666]">Depth:</span> {cleanText(exp.depthIndicators)}
                  </p>
                )}
                {exp.credibilityMarkers && (
                  <p className="text-[#888] text-sm">
                    <span className="text-[#666]">Credibility:</span> {cleanText(exp.credibilityMarkers)}
                  </p>
                )}
                {exp.examples && exp.examples.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/5">
                    {exp.examples.slice(0, 2).map((ex: string, j: number) => (
                      <p key={j} className="text-[#555] text-xs truncate">• {cleanText(ex)}</p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Inferred Goals */}
      {data?.inferredGoals && (data.inferredGoals.primary || data.inferredGoals.secondary?.length > 0) && (
        <section>
          <SectionHeader title="Inferred Goals" />
          <div className="pl-12 border-l border-white/5 space-y-3">
            {data.inferredGoals.primary && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Primary Goal</p>
                <p className="text-white font-medium">{cleanText(data.inferredGoals.primary)}</p>
              </div>
            )}
            {data.inferredGoals.secondary && data.inferredGoals.secondary.length > 0 && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Secondary Goals</p>
                <ul className="space-y-1">
                  {data.inferredGoals.secondary.map((goal: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-[#888]">
                      <span className="w-1 h-1 rounded-full bg-white/30 mt-2 shrink-0" />
                      {cleanText(goal)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {data.inferredGoals.evidence && (
              <p className="text-[#555] text-sm italic">Evidence: {cleanText(data.inferredGoals.evidence)}</p>
            )}
          </div>
        </section>
      )}

      {/* 6. Audience */}
      {data?.audience && (data.audience.whoTheyAre || data.audience.whyTheyFollow) && (
        <section>
          <SectionHeader title="Audience Profile" />
          <div className="pl-12 border-l border-white/5 space-y-3">
            {data.audience.whoTheyAre && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Who They Are</p>
                <p className="text-[#888]">{cleanText(data.audience.whoTheyAre)}</p>
              </div>
            )}
            {data.audience.whyTheyFollow && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Why They Follow</p>
                <p className="text-[#888]">{cleanText(data.audience.whyTheyFollow)}</p>
              </div>
            )}
            {data.audience.engagementPatterns && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Engagement Patterns</p>
                <p className="text-[#888]">{cleanText(data.audience.engagementPatterns)}</p>
              </div>
            )}
            {data.audience.demographics && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Demographics</p>
                <p className="text-[#888]">{cleanText(data.audience.demographics)}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. Signature Moves */}
      {data?.signatureMoves && data.signatureMoves.length > 0 && (
        <section>
          <SectionHeader title="Signature Moves" />
          <div className="pl-12 border-l border-white/5 space-y-4">
            {data.signatureMoves.map((move: any, i: number) => (
              <div key={i} className="bg-white/5 rounded-xl p-4">
                <p className="text-white font-medium mb-1">{cleanText(move.pattern)}</p>
                <div className="flex gap-4 text-sm">
                  {move.frequency && <span className="text-[#666]">Frequency: <span className="text-[#888]">{cleanText(move.frequency)}</span></span>}
                  {move.impact && <span className="text-[#666]">Impact: <span className="text-[#888]">{cleanText(move.impact)}</span></span>}
                </div>
                {move.examples && move.examples.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/5">
                    {move.examples.slice(0, 2).map((ex: string, j: number) => (
                      <p key={j} className="text-[#555] text-xs truncate">• {cleanText(ex)}</p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Performance Patterns */}
      {data?.performancePatterns && (data.performancePatterns.topPerformers?.length > 0 || data.performancePatterns.commonThreads) && (
        <section>
          <SectionHeader title="What Works For You" />
          <div className="pl-12 border-l border-white/5 space-y-4">
            {/* Top Performers */}
            {data.performancePatterns.topPerformers && data.performancePatterns.topPerformers.length > 0 && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-3">Top Performers</p>
                <div className="space-y-3">
                  {data.performancePatterns.topPerformers.slice(0, 3).map((perf: any, i: number) => {
                    const content = typeof perf.content === 'string' ? cleanText(perf.content) : perf.content;
                    return (
                      <div key={i} className="bg-white/5 rounded-xl p-4">
                        <p className="text-white/90 text-sm mb-2">
                          "{content.length > 150 ? content.substring(0, 150) + '...' : content}"
                        </p>
                        {perf.metrics && <p className="text-[#666] text-xs">{cleanText(perf.metrics)}</p>}
                        {perf.whyItWorked && <p className="text-[#888] text-sm mt-1 italic">{cleanText(perf.whyItWorked)}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Common Threads */}
            {data.performancePatterns.commonThreads && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Common Threads</p>
                <p className="text-[#888]">{cleanText(data.performancePatterns.commonThreads)}</p>
              </div>
            )}
            
            {/* Predictions */}
            {data.performancePatterns.predictions && (
              <div>
                <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">Predictions</p>
                <p className="text-[#888]">{cleanText(data.performancePatterns.predictions)}</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 9. Metrics */}
      {data?.metrics && (
        <section>
          <SectionHeader title="Metrics" />
          <div className="pl-12 border-l border-white/5">
            <div className="grid grid-cols-2 gap-3">
              {data.metrics.totalContent !== undefined && (
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="text-2xl text-white font-serif">{data.metrics.totalContent}</div>
                  <div className="text-[#666] text-xs font-mono mt-1">Total Content</div>
                </div>
              )}
              {data.metrics.avgEngagement !== undefined && (
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="text-2xl text-white font-serif">{data.metrics.avgEngagement?.toLocaleString()}</div>
                  <div className="text-[#666] text-xs font-mono mt-1">Avg Engagement</div>
                </div>
              )}
              {data.metrics.topPerformingTheme && (
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="text-lg text-white font-serif">{cleanText(data.metrics.topPerformingTheme)}</div>
                  <div className="text-[#666] text-xs font-mono mt-1">Top Theme</div>
                </div>
              )}
              {data.metrics.consistencyScore && (
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="text-lg text-white font-serif">{cleanText(String(data.metrics.consistencyScore))}</div>
                  <div className="text-[#666] text-xs font-mono mt-1">Consistency</div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <div className="pt-6 border-t border-white/5">
        <p className="text-[#444] text-xs font-mono text-center">
          {sectionNum} sections displayed • All available data shown
        </p>
      </div>
    </div>
  );
}
