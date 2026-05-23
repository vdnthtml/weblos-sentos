'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { WelcomeStep } from '@/components/onboarding/WelcomeStep';
import { OnboardingChatStep, ConnectionData } from '@/components/onboarding/OnboardingChatStep';
import { DnaDisplayStep } from '@/components/onboarding/DnaDisplayStep';

type OnboardingStep = 'welcome' | 'chat' | 'dna';

export interface SocialConnection {
  platform: 'twitter' | 'linkedin' | 'youtube';
  username?: string;
  profileUrl?: string;
  channelId?: string;
  connected: boolean;
  skipped?: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';

// ============================================
// 🚀 PRODUCTION-GRADE: localStorage cache keys
// ============================================
const CACHE_KEYS = {
  STEP: 'onboarding_step',
  CONNECTIONS: 'onboarding_connections',
  DNA: 'onboarding_dna',
  TIMESTAMP: 'onboarding_cache_timestamp'
};

// Cache duration: 24 hours (in milliseconds)
const CACHE_DURATION = 24 * 60 * 60 * 1000;

// Helper: Save state to localStorage
const saveToCache = (step: OnboardingStep, connections: SocialConnection[], dna: any) => {
  try {
    localStorage.setItem(CACHE_KEYS.STEP, step);
    localStorage.setItem(CACHE_KEYS.CONNECTIONS, JSON.stringify(connections));
    if (dna) localStorage.setItem(CACHE_KEYS.DNA, JSON.stringify(dna));
    localStorage.setItem(CACHE_KEYS.TIMESTAMP, Date.now().toString());
  } catch (e) {
    console.warn('Failed to save onboarding cache:', e);
  }
};

// Helper: Load state from localStorage (instant!)
const loadFromCache = (): { step: OnboardingStep; connections: SocialConnection[]; dna: any } | null => {
  try {
    const timestamp = localStorage.getItem(CACHE_KEYS.TIMESTAMP);
    if (!timestamp || Date.now() - parseInt(timestamp) > CACHE_DURATION) {
      return null; // Cache expired
    }
    
    const step = localStorage.getItem(CACHE_KEYS.STEP) as OnboardingStep;
    const connectionsStr = localStorage.getItem(CACHE_KEYS.CONNECTIONS);
    const dnaStr = localStorage.getItem(CACHE_KEYS.DNA);
    
    if (!step) return null;
    
    return {
      step,
      connections: connectionsStr ? JSON.parse(connectionsStr) : [],
      dna: dnaStr ? JSON.parse(dnaStr) : null
    };
  } catch (e) {
    return null;
  }
};

// Helper: Clear cache
const clearCache = () => {
  Object.values(CACHE_KEYS).forEach(key => localStorage.removeItem(key));
};

export default function OnboardingPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('welcome');
  const [connections, setConnections] = useState<SocialConnection[]>([
    { platform: 'youtube', connected: false },
    { platform: 'twitter', connected: false },
    { platform: 'linkedin', connected: false }
  ]);
  const [isLoadingExistingData, setIsLoadingExistingData] = useState(true);
  const [existingDna, setExistingDna] = useState<any>(null);
  const [onboardingProgress, setOnboardingProgress] = useState<'none' | 'partial' | 'dna_ready'>('none');
  const [isSyncingInBackground, setIsSyncingInBackground] = useState(false);
  const [connectionsValidated, setConnectionsValidated] = useState(false); // Backend confirmed connections
  const hasInitialized = useRef(false);

  // Helper: Add auth header for development
  const getAuthHeaders = useCallback(() => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
    if (idToken) {
      headers['Authorization'] = 'Bearer ' + idToken;
    }
    return headers;
  }, []);

  // ============================================
  // 🚀 INSTANT LOAD: Use cached state first
  // ============================================
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    document.body.style.backgroundColor = '#050505';
    document.documentElement.style.backgroundColor = '#050505';

    // 🚀 STEP 1: Try to load from cache INSTANTLY (no network!)
    const cached = loadFromCache();
    if (cached) {
      console.log('⚡ Loaded from cache instantly:', cached.step);
      setCurrentStep(cached.step);
      if (cached.connections.length > 0) {
        setConnections(cached.connections);
      }
      if (cached.dna) {
        setExistingDna(cached.dna);
      }
      setIsLoadingExistingData(false); // Show UI immediately!
      setIsSyncingInBackground(true); // Mark that we're syncing
    }

    // 🚀 STEP 2: Fetch fresh data in background (or foreground if no cache)
    const loadExistingState = async () => {
      // ✅ FIX: Get initial connections to avoid stale closure
      const initialConnections: SocialConnection[] = [
        { platform: 'youtube', connected: false },
        { platform: 'twitter', connected: false },
        { platform: 'linkedin', connected: false }
      ];
      
      try {
        console.log('📊 Fetching fresh onboarding state...');
        
        // Parallel fetch all 3 APIs at once (much faster!)
        const [statusResponse, connectionsResponse, dnaResponse] = await Promise.all([
          fetch(`${API_URL}/api/personalization/onboarding-status`, {
            credentials: 'include',
            headers: getAuthHeaders(),
            cache: 'no-store'
          }).catch(err => ({ ok: false, error: err })),
          fetch(`${API_URL}/api/personalization/connections`, {
            credentials: 'include',
            headers: getAuthHeaders(),
            cache: 'no-store'
          }).catch(err => ({ ok: false, error: err })),
          fetch(`${API_URL}/api/personalization/dna`, {
            credentials: 'include',
            headers: getAuthHeaders(),
            cache: 'no-store'
          }).catch(err => ({ ok: false, error: err }))
        ]);
        
        // Process status
        let onboardingStatus = null;
        if (statusResponse.ok) {
          try {
            const { status } = await (statusResponse as Response).json();
            onboardingStatus = status;
            
            const intentionalOnboarding = sessionStorage.getItem('intentional_onboarding');
            
            if ((status === 'completed' || status === 'skipped') && intentionalOnboarding !== 'true') {
              console.log('✅ Onboarding already complete, redirecting to chat...');
              clearCache();
              router.replace('/chat');
              return;
            }
            
            if (intentionalOnboarding === 'true') {
              sessionStorage.removeItem('intentional_onboarding');
            }
          } catch (e) {
            console.warn('Failed to parse status response');
          }
        }
        
        // Process connections
        let existingConnectionsData: SocialConnection[] = [];
        if (connectionsResponse.ok) {
          try {
            const { connections: existingConnections } = await (connectionsResponse as Response).json();
            existingConnectionsData = existingConnections || [];
            console.log(`✅ Found ${existingConnectionsData.length} existing connections`);
            
            // ✅ FIX: Use initialConnections instead of stale closure
            const updatedConnections = initialConnections.map(conn => {
              const existing = existingConnectionsData.find((ec: any) => ec.platform === conn.platform);
              if (existing) {
                return {
                  ...conn,
                  connected: true,
                  username: existing.username,
                  profileUrl: existing.profileUrl,
                  channelId: existing.channelId
                };
              }
              return {
                ...conn,
                connected: false,
                username: undefined,
                profileUrl: undefined,
                channelId: undefined
              };
            });
            setConnections(updatedConnections);
            setConnectionsValidated(true);
            
            if (existingConnectionsData.length === 0 && cached) {
              console.log('🔄 Clearing stale cache - no connections on backend');
              clearCache();
            }
          } catch (e) {
            console.warn('Failed to parse connections response');
          }
        } else {
          // ✅ FIX: Still mark as validated even if API fails (use cache or defaults)
          setConnectionsValidated(true);
        }
        
        // Process DNA
        let hasDna = false;
        let dnaData = null;
        if (dnaResponse.ok) {
          try {
            const { dna } = await (dnaResponse as Response).json();
            if (dna && dna.platforms && Object.keys(dna.platforms).length > 0) {
              console.log('✅ Found existing DNA');
              setExistingDna(dna);
              dnaData = dna;
              hasDna = true;
            }
          } catch (e) {
            console.warn('Failed to parse DNA response');
          }
        }
        
        // Determine step
        const connectedPlatforms = existingConnectionsData
          .filter((c: any) => c.platform !== 'ONBOARDING')
          .map((c: any) => c.platform);
        
        let newStep: OnboardingStep = 'welcome';
        if (hasDna) {
          newStep = 'dna';
          setOnboardingProgress('dna_ready');
        } else if (connectedPlatforms.length > 0) {
          newStep = 'chat';
          setOnboardingProgress('partial');
        } else {
          setOnboardingProgress('none');
        }
        
        // Only update step if different from cache (avoid flicker)
        if (!cached || cached.step !== newStep) {
          console.log('📍 Step changed to:', newStep);
          setCurrentStep(newStep);
        }
        
        // 🚀 STEP 3: Save to cache for next time
        const finalConnections = existingConnectionsData.length > 0 
          ? initialConnections.map(conn => {
              const existing = existingConnectionsData.find((ec: any) => ec.platform === conn.platform);
              return existing ? { 
                platform: conn.platform, 
                connected: true, 
                username: existing.username,
                profileUrl: existing.profileUrl,
                channelId: existing.channelId
              } : conn;
            })
          : initialConnections;
        saveToCache(newStep, finalConnections, dnaData);
        
      } catch (error) {
        console.log('ℹ️ Error fetching state:', error);
        // ✅ FIX: Still allow UI to render even on error
        setConnectionsValidated(true);
      } finally {
        setIsLoadingExistingData(false);
        setIsSyncingInBackground(false);
      }
    };

    if (user) {
      loadExistingState();
    } else {
      setIsLoadingExistingData(false);
      // ✅ FIX: If no user, still allow render (AppInitializer will redirect)
      setConnectionsValidated(true);
    }

    return () => {
      document.body.style.backgroundColor = '';
      document.documentElement.style.backgroundColor = '';
    };
  // ✅ FIX: Remove 'connections' from dependencies - it was causing infinite loop!
  }, [user, router, getAuthHeaders]);

  const handleConnect = useCallback((platform: 'youtube' | 'twitter' | 'linkedin', data: ConnectionData) => {
    setConnections(prev => {
      const updated = prev.map(conn =>
        conn.platform === platform
          ? {
              ...conn,
              connected: !data.skipped,
              skipped: data.skipped || false,
              username: data.username,
              channelId: data.channelId
            }
          : conn
      );
      // 🚀 Save to cache immediately
      saveToCache(currentStep, updated, existingDna);
      return updated;
    });
    // User explicitly connected - mark as validated
    setConnectionsValidated(true);
  }, [currentStep, existingDna]);

  const handleChatComplete = useCallback(() => {
    // Move to DNA display step
    setCurrentStep('dna');
    // 🚀 Save step to cache
    saveToCache('dna', connections, existingDna);
  }, [connections, existingDna]);

  const handleDone = useCallback(async () => {
    // Mark onboarding as complete
    try {
      await fetch(`${API_URL}/api/personalization/mark-complete`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include'
      });
      
      sessionStorage.setItem('onboarding_complete', 'true');
      sessionStorage.setItem('onboarding_last_check', Date.now().toString());
      clearCache(); // 🚀 Clear cache since onboarding is done
    } catch (error) {
      console.error('Failed to mark onboarding complete:', error);
    }
    
    router.replace('/chat');
  }, [router, getAuthHeaders]);

  const handleLogout = useCallback(async () => {
    clearCache(); // 🚀 Clear cache on logout
    await logout();
    router.push('/');
  }, [logout, router]);

  const handleSkip = useCallback(async () => {
    sessionStorage.setItem('onboarding_skipped', 'true');
    
    try {
      await fetch(`${API_URL}/api/personalization/mark-skipped`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include'
      });
      clearCache(); // 🚀 Clear cache since onboarding is done
    } catch (error) {
      console.error('Failed to mark onboarding skipped:', error);
    }
    
    router.replace('/chat');
  }, [router, getAuthHeaders]);

  // ✅ FIX: Show loading indicator while waiting for user
  // AppInitializer will redirect if user is not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col relative overflow-hidden font-sans">
      
      {/* Top Left: Log out */}
      <div className="absolute top-8 left-8 z-50">
        <button
          onClick={handleLogout}
          className="text-xs font-medium text-[#666] hover:text-white transition-colors tracking-wide"
        >
          Log out
        </button>
      </div>

      {/* Top Right: Skip */}
      {currentStep !== 'dna' && (
        <div className="absolute top-8 right-8 z-50">
          <button
            onClick={handleSkip}
            className="text-xs font-medium text-[#666] hover:text-white transition-colors tracking-wide"
          >
            Skip for now
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex items-center justify-center p-6">
        {isLoadingExistingData ? (
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-400">Loading your progress...</p>
          </div>
        ) : (
          <>
            {currentStep === 'welcome' && (
              <WelcomeStep onNext={() => {
                setCurrentStep('chat');
                saveToCache('chat', connections, existingDna);
              }} />
            )}
            
            {currentStep === 'chat' && (
              <OnboardingChatStep
                onConnect={handleConnect}
                onComplete={handleChatComplete}
                existingConnections={connections}
              />
            )}
            
            {currentStep === 'dna' && (
              connectionsValidated ? (
                <DnaDisplayStep
                  connections={connections}
                  onDone={handleDone}
                  existingDna={existingDna}
                  userName={user?.name || user?.email?.split('@')[0]}
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-white/60">Validating connections...</p>
                </div>
              )
            )}
          </>
        )}
      </main>
    </div>
  );
}

// Types for other components that may need them
export interface PlatformDna {
  platform: 'twitter' | 'youtube' | 'linkedin';
  username: string;
  writingStyle: string;
  contentThemes: Array<{ theme: string; percentage: number; examples: string[] }>;
  toneAndVoice: string;
  expertiseAreas: string[];
  goals: string;
  audience: string;
  contentPredictions: string;
  realExamples: {
    topContent: string[];
    signaturePhrases: string[];
    engagementPatterns: string;
  };
  metrics: {
    totalContent: number;
    avgEngagement: number;
    topPerformingTheme: string;
  };
}

export interface PersonalDna {
  platforms: {
    twitter?: PlatformDna;
    youtube?: PlatformDna;
    linkedin?: PlatformDna;
  };
  overallSummary: string;
  generatedAt?: string;
  rawAnalysis?: any;
}
