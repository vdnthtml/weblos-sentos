import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AnalysisCacheItem {
  videoId: string;
  analysisText: string;
  fetchedAt: number;
}

interface AnalysisCacheStore {
  cache: Record<string, AnalysisCacheItem>;
  setAnalysis: (videoId: string, analysisText: string) => void;
  getAnalysis: (videoId: string) => string | null;
  clearAnalysis: (videoId: string) => void;
  clearAll: () => void;
}

export const useAnalysisCache = create<AnalysisCacheStore>()(
  persist(
    (set, get) => ({
      cache: {},
      
      setAnalysis: (videoId: string, analysisText: string) => {
        set((state) => ({
          cache: {
            ...state.cache,
            [videoId]: {
              videoId,
              analysisText,
              fetchedAt: Date.now(),
            },
          },
        }));
      },
      
      getAnalysis: (videoId: string) => {
        const item = get().cache[videoId];
        if (!item) return null;
        
        // Cache expires after 1 hour
        const isExpired = Date.now() - item.fetchedAt > 60 * 60 * 1000;
        if (isExpired) {
          get().clearAnalysis(videoId);
          return null;
        }
        
        return item.analysisText;
      },
      
      clearAnalysis: (videoId: string) => {
        set((state) => {
          const newCache = { ...state.cache };
          delete newCache[videoId];
          return { cache: newCache };
        });
      },
      
      clearAll: () => {
        set({ cache: {} });
      },
    }),
    {
      name: 'helixar-analysis-cache',
    }
  )
);


