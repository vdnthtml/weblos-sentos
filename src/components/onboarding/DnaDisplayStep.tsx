'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CreativeDnaDisplay } from '../dna/CreativeDnaDisplay';

interface DnaDisplayStepProps {
  connections: Array<{
    platform: 'youtube' | 'twitter' | 'linkedin';
    connected: boolean;
    skipped?: boolean;
    username?: string;
  }>;
  onDone: () => void;
  existingDna?: any;
  userName?: string; // User's display name from onboarding
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

export function DnaDisplayStep({ connections, onDone, existingDna, userName }: DnaDisplayStepProps) {
  const router = useRouter();
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [selectedPlatform, setSelectedPlatform] = useState<'youtube' | 'twitter' | 'linkedin'>('youtube');
  const [dnaMarkdown, setDnaMarkdown] = useState<{
    markdown: string;
    channelName: string;
    userName?: string;
    generatedAt: string;
    videosAnalyzed: number;
    avgViews: number;
  } | null>(null);
  const [twitterDna, setTwitterDna] = useState<any>(null);
  const [linkedinDna, setLinkedinDna] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Check which platforms are connected
  const hasYoutube = connections.some(c => c.platform === 'youtube' && c.connected && !c.skipped);
  const hasTwitter = connections.some(c => c.platform === 'twitter' && c.connected && !c.skipped);
  const hasLinkedin = connections.some(c => c.platform === 'linkedin' && c.connected && !c.skipped);

  // Progress stages for better UX
  const loadingStages = [
    { text: 'Fetching your YouTube videos...', duration: 3000 },
    { text: 'Analyzing your top video scene-by-scene...', duration: 30000 },
    { text: 'Identifying your editing patterns...', duration: 20000 },
    { text: 'Generating your personalized DNA...', duration: 30000 },
    { text: 'Almost there...', duration: 10000 },
  ];

  // Cycle through loading stages
  useEffect(() => {
    if (!isGenerating) {
      setLoadingStage(0);
      return;
    }
    
    let currentStage = 0;
    const advanceStage = () => {
      if (currentStage < loadingStages.length - 1) {
        currentStage++;
        setLoadingStage(currentStage);
        setTimeout(advanceStage, loadingStages[currentStage].duration);
      }
    };
    
    const timer = setTimeout(advanceStage, loadingStages[0].duration);
    return () => clearTimeout(timer);
  }, [isGenerating]);

  // Helper: Add auth header
  const getAuthHeaders = useCallback(() => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
    if (idToken) {
      headers['Authorization'] = 'Bearer ' + idToken;
    }
    return headers;
  }, []);

  // ✅ FIX: Use ref to track if DNA generation has been attempted
  // This prevents the useEffect from causing infinite loops
  const hasAttemptedDnaGeneration = useRef(false);

  // Generate markdown DNA
  useEffect(() => {
    // ✅ FIX: Only run once - use ref to track if we've already tried
    if (hasAttemptedDnaGeneration.current) return;
    
    const generateDna = async () => {
      // Check if YouTube is connected
      const youtubeConnected = connections.find(c => c.platform === 'youtube' && c.connected && !c.skipped);
      if (!youtubeConnected) {
        setError('Please connect your YouTube channel to generate your Creative DNA');
        return;
      }

      hasAttemptedDnaGeneration.current = true;
      setIsGenerating(true);
      setError(null);

      try {
        console.log('🧬 Generating high-quality markdown DNA...');
        
        const response = await fetch(`${API_URL}/api/personalization/generate-dna-markdown`, {
          method: 'POST',
          headers: getAuthHeaders(),
          credentials: 'include',
          body: JSON.stringify({ userName })
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to generate DNA');
        }

        const { dna } = await response.json();
        console.log('✅ Markdown DNA received');
        setDnaMarkdown(dna);
        
      } catch (err: any) {
        console.error('❌ DNA generation failed:', err);
        setError(err.message || 'Failed to generate Creative DNA');
        // ✅ Reset flag on error so user can retry
        hasAttemptedDnaGeneration.current = false;
      } finally {
        setIsGenerating(false);
      }
    };

    // Only generate if we don't have DNA yet
    if (!dnaMarkdown && !isGenerating && !error) {
      generateDna();
    }
  }, [connections, getAuthHeaders, userName]); // ✅ Removed dnaMarkdown, isGenerating, error from deps

  // Generate and fetch Twitter/LinkedIn DNA
  const [hasAttemptedPlatformDna, setHasAttemptedPlatformDna] = useState(false);
  
  useEffect(() => {
    const generateAndFetchPlatformDna = async () => {
      try {
        setHasAttemptedPlatformDna(true);
        
        // First, try to generate DNA for all platforms (including Twitter/LinkedIn)
        console.log('🧬 Generating DNA for all connected platforms...');
        
        const connectedPlatforms = connections
          .filter(c => c.connected && !c.skipped)
          .map(c => ({
            platform: c.platform,
            username: c.username
          }));
        
        console.log('📍 Connected platforms:', connectedPlatforms);
        
        if (connectedPlatforms.length > 0) {
          // Call generate-dna to create DNA for Twitter/LinkedIn
          // Skip Step Function wait since YouTube DNA is already generated separately
          console.log('📤 Calling /generate-dna with skipStepFunctionWait...');
          const generateResponse = await fetch(`${API_URL}/api/personalization/generate-dna`, {
            method: 'POST',
            headers: getAuthHeaders(),
            credentials: 'include',
            body: JSON.stringify({ 
              connections: connectedPlatforms,
              skipStepFunctionWait: true  // Don't wait for YouTube Step Functions
            })
          });
          
          if (generateResponse.ok) {
            const genResult = await generateResponse.json();
            console.log('✅ Platform DNA generated:', genResult);
          } else {
            const errorText = await generateResponse.text();
            console.error('❌ Generate DNA failed:', generateResponse.status, errorText);
          }
        }
        
        // Then fetch the generated DNA
        console.log('📥 Fetching /dna...');
        const response = await fetch(`${API_URL}/api/personalization/dna`, {
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        
        if (response.ok) {
          const { dna } = await response.json();
          console.log('📦 DNA response:', dna);
          if (dna?.platforms?.twitter) {
            console.log('✅ Twitter DNA loaded:', dna.platforms.twitter);
            setTwitterDna(dna.platforms.twitter);
          } else {
            console.log('⚠️ No Twitter DNA in response');
          }
          if (dna?.platforms?.linkedin) {
            console.log('✅ LinkedIn DNA loaded');
            setLinkedinDna(dna.platforms.linkedin);
          }
        } else {
          console.error('❌ Fetch DNA failed:', await response.text());
        }
      } catch (err) {
        console.error('Platform DNA generation/fetch error:', err);
      }
    };
    
    // Run when: Twitter/LinkedIn connected AND (YouTube DNA ready OR already attempted but no data yet)
    const shouldRun = (hasTwitter || hasLinkedin) && 
                      (dnaMarkdown || !hasAttemptedPlatformDna) && 
                      !twitterDna && !linkedinDna;
    
    if (shouldRun) {
      console.log('🔄 Running platform DNA fetch...', { hasTwitter, hasLinkedin, dnaMarkdown: !!dnaMarkdown });
      generateAndFetchPlatformDna();
    }
  }, [hasTwitter, hasLinkedin, getAuthHeaders, connections, dnaMarkdown, hasAttemptedPlatformDna, twitterDna, linkedinDna]);

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto px-4 py-8 animate-in fade-in duration-700">
      
      {/* Loading State - Classy matte black design */}
      {isGenerating && (
        <div className="flex flex-col md:flex-row items-center justify-center gap-12 min-h-[500px] w-full">
          
          {/* Left: Animated Card */}
          <div className="relative w-[280px] h-[380px] bg-[#1a1a1a] rounded-2xl overflow-hidden border border-white/5 shadow-2xl">
            {/* Animated gradient background */}
            <div 
              className="absolute inset-0 opacity-40 animate-pulse"
              style={{ 
                backgroundImage: 'url(https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
            
            {/* Scanning line animation */}
            <div className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-white/60 to-transparent animate-scan" />
            
            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-6">
              <span className="text-[#666] text-xs uppercase tracking-[0.2em] font-mono mb-2">
                Analyzing
              </span>
              <h3 className="text-white font-serif text-2xl tracking-tight">
                Your Creative DNA
              </h3>
            </div>
          </div>
          
          {/* Right: Status */}
          <div className="flex flex-col items-start max-w-sm">
            <h2 className="text-4xl text-white font-serif tracking-tight mb-4">
              Building your <br />
              <span className="text-[#888]">unique profile</span>
            </h2>
            
            <p className="text-[#666] leading-relaxed mb-8 font-light">
              {loadingStages[loadingStage]?.text || 'Processing...'}
            </p>
            
            {/* Progress dots */}
            <div className="flex items-center gap-3">
              {loadingStages.map((_, idx) => (
                <div 
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    idx <= loadingStage ? 'bg-white w-8' : 'bg-white/20 w-4'
                  }`}
                />
              ))}
            </div>
            
            <p className="text-[#444] text-xs font-mono mt-6">
              This may take up to 90 seconds
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !isGenerating && (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
          <div className="w-[200px] h-[200px] bg-[#1a1a1a] rounded-2xl border border-white/5 flex items-center justify-center">
            <span className="text-6xl opacity-60">⚠️</span>
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-serif text-white mb-2">Something went wrong</h3>
            <p className="text-[#666] max-w-md font-light">{error}</p>
          </div>
          <button
            onClick={() => {
              setError(null);
              setDnaMarkdown(null);
            }}
            className="mt-4 px-6 py-3 text-white text-sm font-medium bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all"
          >
            Try Again
          </button>
        </div>
      )}

      {/* DNA Display */}
      {dnaMarkdown && !isGenerating && (
        <>
          {/* Platform Tabs */}
          <div className="w-full max-w-4xl mx-auto mb-6">
            <div className="flex items-center gap-2 p-2 bg-[#0f0f0f] rounded-xl border border-white/5">
              {/* YouTube Tab */}
              <button
                onClick={() => setSelectedPlatform('youtube')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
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
                <span className="text-sm font-medium">YouTube</span>
              </button>
              
              {/* Twitter Tab */}
              <button
                onClick={() => setSelectedPlatform('twitter')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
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
                <span className="text-sm font-medium">X / Twitter</span>
                {!hasTwitter && <span className="text-xs text-[#555]">(not connected)</span>}
              </button>
              
              {/* LinkedIn Tab */}
              <button
                onClick={() => setSelectedPlatform('linkedin')}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition-all ${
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
                <span className="text-sm font-medium">LinkedIn</span>
                {!hasLinkedin && <span className="text-xs text-[#555]">(not connected)</span>}
              </button>
            </div>
          </div>

          {/* YouTube DNA Content */}
          {selectedPlatform === 'youtube' && (
            <CreativeDnaDisplay
              markdown={dnaMarkdown.markdown}
              channelName={dnaMarkdown.channelName}
              generatedAt={dnaMarkdown.generatedAt}
              videosAnalyzed={dnaMarkdown.videosAnalyzed}
              avgViews={dnaMarkdown.avgViews}
            />
          )}

          {/* Twitter DNA Content */}
          {selectedPlatform === 'twitter' && (
            <div className="w-full max-w-4xl mx-auto space-y-6">
              {twitterDna ? (
                <>
                  {/* Header */}
                  <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                    <h2 className="text-3xl font-serif text-white mb-2">
                      {userName || 'Your'} X / Twitter DNA
                    </h2>
                    <p className="text-[#666]">{twitterDna.username}</p>
                  </div>

                  {/* Writing Style */}
                  {twitterDna.writingStyle && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">02</h3>
                      <h3 className="text-xl font-serif text-white mb-4">Content Style</h3>
                      <p className="text-white/80 leading-relaxed">{twitterDna.writingStyle}</p>
                    </div>
                  )}
                  
                  {/* Content Themes */}
                  {twitterDna.contentThemes && twitterDna.contentThemes.length > 0 && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">04</h3>
                      <h3 className="text-xl font-serif text-white mb-6">Content Themes</h3>
                      <div className="space-y-6">
                        {twitterDna.contentThemes.map((theme: any, i: number) => (
                          <div key={i} className="border-l-2 border-white/10 pl-6">
                            <div className="flex items-center gap-4 mb-2">
                              <span className="text-white font-medium">{theme.theme}</span>
                              <span className="text-[#888] text-sm">{theme.percentage}%</span>
                            </div>
                            {theme.description && (
                              <p className="text-[#666] text-sm mb-3">{theme.description}</p>
                            )}
                            {theme.examples && theme.examples.length > 0 && (
                              <div className="space-y-2">
                                {theme.examples.slice(0, 2).map((ex: string, j: number) => (
                                  <p key={j} className="text-white/60 text-sm italic">
                                    "{ex.replace(/^["]+|["]+$/g, '').substring(0, 100)}..."
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Voice & Tone */}
                  {twitterDna.voice && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">06</h3>
                      <h3 className="text-xl font-serif text-white mb-4">Voice & Tone</h3>
                      
                      {twitterDna.voice.description && (
                        <p className="text-white/80 mb-6">{twitterDna.voice.description}</p>
                      )}
                      
                      {/* Tone Spectrum */}
                      {twitterDna.voice.toneSpectrum && (
                        <div className="mb-6">
                          <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-4">Tone Spectrum</p>
                          <div className="space-y-4">
                            {Object.entries(twitterDna.voice.toneSpectrum).map(([key, value]: [string, any]) => (
                              <div key={key} className="flex items-center gap-4">
                                <span className="text-[#888] text-sm w-20 capitalize">{key}</span>
                                <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-gradient-to-r from-white/40 to-white/60 rounded-full"
                                    style={{ width: typeof value === 'number' ? `${value}%` : '50%' }}
                                  />
                                </div>
                                <span className="text-white/60 text-xs w-32">{typeof value === 'string' ? value : ''}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Authentic Quotes */}
                      {twitterDna.voice.authenticQuotes && twitterDna.voice.authenticQuotes.length > 0 && (
                        <div>
                          <p className="text-[#666] text-xs font-mono uppercase tracking-wider mb-4">Authentic Quotes</p>
                          <div className="space-y-3">
                            {twitterDna.voice.authenticQuotes.map((quote: string, i: number) => (
                              <p key={i} className="text-white/70 italic border-l-2 border-white/20 pl-4 py-2 bg-white/5 rounded-r-lg">
                                "{quote.replace(/^["]+|["]+$/g, '').trim()}"
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Expertise Areas */}
                  {twitterDna.expertise && twitterDna.expertise.length > 0 && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">08</h3>
                      <h3 className="text-xl font-serif text-white mb-6">Expertise Areas</h3>
                      <div className="space-y-6">
                        {twitterDna.expertise.map((exp: any, i: number) => (
                          <div key={i} className="border-l-2 border-white/10 pl-6">
                            <h4 className="text-white font-medium mb-2">{exp.area || exp}</h4>
                            {exp.depth && <p className="text-[#888] text-sm mb-2"><strong>Depth:</strong> {exp.depth}</p>}
                            {exp.credibility && <p className="text-[#888] text-sm mb-2"><strong>Credibility:</strong> {exp.credibility}</p>}
                            {exp.evidence && (
                              <p className="text-white/60 text-sm italic mt-2">• {exp.evidence.substring(0, 200)}...</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Inferred Goals */}
                  {twitterDna.inferredGoals && (twitterDna.inferredGoals.primary || twitterDna.inferredGoals.secondary?.length > 0) && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">10</h3>
                      <h3 className="text-xl font-serif text-white mb-6">Inferred Goals</h3>
                      {twitterDna.inferredGoals.primary && (
                        <div className="mb-4">
                          <p className="text-[#888] text-xs font-mono uppercase mb-2">Primary Goal</p>
                          <p className="text-white">{twitterDna.inferredGoals.primary}</p>
                        </div>
                      )}
                      {twitterDna.inferredGoals.secondary && twitterDna.inferredGoals.secondary.length > 0 && (
                        <div className="mb-4">
                          <p className="text-[#888] text-xs font-mono uppercase mb-2">Secondary Goals</p>
                          <ul className="list-disc list-inside text-white/80 space-y-1">
                            {twitterDna.inferredGoals.secondary.map((goal: string, i: number) => (
                              <li key={i}>{goal}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {twitterDna.inferredGoals.evidence && (
                        <p className="text-[#666] text-sm italic">Evidence: {twitterDna.inferredGoals.evidence}</p>
                      )}
                    </div>
                  )}

                  {/* Audience Profile */}
                  {twitterDna.audience && (twitterDna.audience.whoTheyAre || twitterDna.audience.whyTheyFollow) && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">12</h3>
                      <h3 className="text-xl font-serif text-white mb-6">Audience Profile</h3>
                      {twitterDna.audience.whoTheyAre && (
                        <div className="mb-4">
                          <p className="text-[#888] text-xs font-mono uppercase mb-2">Who They Are</p>
                          <p className="text-white/80">{twitterDna.audience.whoTheyAre}</p>
                        </div>
                      )}
                      {twitterDna.audience.whyTheyFollow && (
                        <div className="mb-4">
                          <p className="text-[#888] text-xs font-mono uppercase mb-2">Why They Follow</p>
                          <p className="text-white/80">{twitterDna.audience.whyTheyFollow}</p>
                        </div>
                      )}
                      {twitterDna.audience.engagementPatterns && (
                        <div className="mb-4">
                          <p className="text-[#888] text-xs font-mono uppercase mb-2">Engagement Patterns</p>
                          <p className="text-white/80">{twitterDna.audience.engagementPatterns}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Signature Moves */}
                  {twitterDna.signatureMoves && twitterDna.signatureMoves.length > 0 && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">14</h3>
                      <h3 className="text-xl font-serif text-white mb-6">Signature Moves</h3>
                      <div className="space-y-6">
                        {twitterDna.signatureMoves.map((move: any, i: number) => (
                          <div key={i} className="border-l-2 border-white/10 pl-6">
                            <h4 className="text-white font-medium mb-2">{move.pattern || move.move || move}</h4>
                            {move.frequency && <p className="text-[#888] text-sm">Frequency: {move.frequency}</p>}
                            {move.impact && <p className="text-[#888] text-sm">Impact: {move.impact}</p>}
                            {move.examples && move.examples.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {move.examples.slice(0, 2).map((ex: string, j: number) => (
                                  <p key={j} className="text-white/60 text-sm italic">• {ex.substring(0, 80)}...</p>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Performance Patterns / What Works */}
                  {twitterDna.performancePatterns && (twitterDna.performancePatterns.topPerformers?.length > 0 || twitterDna.performancePatterns.commonThreads) && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">16</h3>
                      <h3 className="text-xl font-serif text-white mb-6">What Works For You</h3>
                      
                      {twitterDna.performancePatterns.topPerformers && twitterDna.performancePatterns.topPerformers.length > 0 && (
                        <div className="mb-6">
                          <p className="text-[#888] text-xs font-mono uppercase mb-4">Top Performers</p>
                          <div className="space-y-4">
                            {twitterDna.performancePatterns.topPerformers.map((perf: any, i: number) => (
                              <div key={i} className="bg-white/5 rounded-lg p-4">
                                <p className="text-white/80 italic mb-2">"{perf.content?.substring(0, 150) || perf.tweet?.substring(0, 150)}..."</p>
                                {(perf.likes || perf.engagement) && (
                                  <p className="text-[#666] text-sm">
                                    {perf.likes && `${perf.likes} likes`}
                                    {perf.retweets && `, ${perf.retweets} retweets`}
                                    {perf.replies && `, ${perf.replies} replies`}
                                  </p>
                                )}
                                {perf.whyItWorked && (
                                  <p className="text-[#888] text-sm mt-2">{perf.whyItWorked}</p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {twitterDna.performancePatterns.commonThreads && (
                        <div className="mb-4">
                          <p className="text-[#888] text-xs font-mono uppercase mb-2">Common Threads</p>
                          <p className="text-white/80">{twitterDna.performancePatterns.commonThreads}</p>
                        </div>
                      )}
                      
                      {twitterDna.performancePatterns.predictions && (
                        <div>
                          <p className="text-[#888] text-xs font-mono uppercase mb-2">Predictions</p>
                          <p className="text-white/80">{twitterDna.performancePatterns.predictions}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Metrics */}
                  {twitterDna.metrics && (
                    <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                      <h3 className="text-[#666] text-xs font-mono uppercase tracking-wider mb-1">18</h3>
                      <h3 className="text-xl font-serif text-white mb-6">Metrics</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        <div>
                          <p className="text-3xl font-serif text-white">{twitterDna.metrics.totalContent || 0}</p>
                          <p className="text-[#666] text-sm">Total Content</p>
                        </div>
                        <div>
                          <p className="text-3xl font-serif text-white">{twitterDna.metrics.avgEngagement || 0}</p>
                          <p className="text-[#666] text-sm">Avg Engagement</p>
                        </div>
                        <div>
                          <p className="text-white font-medium">{twitterDna.metrics.topPerformingTheme || 'N/A'}</p>
                          <p className="text-[#666] text-sm">Top Theme</p>
                        </div>
                        <div>
                          <p className="text-white font-medium">{twitterDna.metrics.consistencyScore || 'Regular'}</p>
                          <p className="text-[#666] text-sm">Consistency</p>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-12 text-center">
                  <span className="text-4xl mb-4 block">🐦</span>
                  <p className="text-[#666]">Twitter DNA will be generated from your tweets</p>
                  <p className="text-[#444] text-sm mt-2">This may take a moment...</p>
                </div>
              )}
            </div>
          )}

          {/* LinkedIn DNA Content */}
          {selectedPlatform === 'linkedin' && (
            <div className="w-full max-w-4xl mx-auto">
              {linkedinDna ? (
                <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-8">
                  <h2 className="text-2xl font-serif text-white mb-6">LinkedIn Professional DNA</h2>
                  
                  {linkedinDna.writingStyle && (
                    <div className="mb-6">
                      <h3 className="text-[#888] text-sm uppercase tracking-wider mb-2">Professional Style</h3>
                      <p className="text-white/80">{linkedinDna.writingStyle}</p>
                    </div>
                  )}
                  
                  {linkedinDna.expertise && linkedinDna.expertise.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-[#888] text-sm uppercase tracking-wider mb-2">Expertise Areas</h3>
                      <div className="flex flex-wrap gap-2">
                        {linkedinDna.expertise.map((exp: any, i: number) => (
                          <span key={i} className="px-3 py-1 bg-white/5 rounded-full text-white/70 text-sm">
                            {exp.area || exp}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {linkedinDna.inferredGoals?.primary && (
                    <div>
                      <h3 className="text-[#888] text-sm uppercase tracking-wider mb-2">Professional Goals</h3>
                      <p className="text-white/80">{linkedinDna.inferredGoals.primary}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-[#0f0f0f] rounded-2xl border border-white/5 p-12 text-center">
                  <span className="text-4xl mb-4 block">💼</span>
                  <p className="text-[#666]">LinkedIn DNA will be generated from your posts</p>
                </div>
              )}
            </div>
          )}

          {/* Done Button */}
          <div className="mt-12 text-center">
            <button
              onClick={onDone}
              className="group flex items-center gap-3 mx-auto px-8 py-4 text-white text-sm font-medium bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl transition-all"
            >
              <span>Continue to Chat</span>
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
            <p className="text-[#444] text-xs font-mono mt-4">
              You can always view and edit your DNA from the dashboard
            </p>
          </div>
        </>
      )}

      {/* No YouTube Connection */}
      {!isGenerating && !error && !dnaMarkdown && (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
          <div className="w-[200px] h-[200px] bg-[#1a1a1a] rounded-2xl border border-white/5 flex items-center justify-center">
            <span className="text-6xl opacity-60">🎬</span>
          </div>
          <div className="text-center">
            <h3 className="text-2xl font-serif text-white mb-2">Connect YouTube First</h3>
            <p className="text-[#666] max-w-md font-light">
              Connect your YouTube channel to generate your personalized Creative DNA
            </p>
          </div>
        </div>
      )}
      
      {/* Custom animation for scanning line */}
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
