import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface VideoHistoryItem {
  videoId: string;
  title: string;
  duration: number;
  fileSize: number;
  status: string;
  createdAt: string;
  completedAt?: string;
  analysisCount: number;
  analysisTypes: string[];
}

interface HistoryCacheStore {
  cachedHistory: VideoHistoryItem[];
  lastFetchTime: number | null;
  isPreloaded: boolean;
  
  setCachedHistory: (history: VideoHistoryItem[]) => void;
  getCachedHistory: () => VideoHistoryItem[];
  setPreloaded: (preloaded: boolean) => void;
  clearCache: () => void;
}

export const useHistoryCache = create<HistoryCacheStore>()(
  persist(
    (set, get) => ({
      cachedHistory: [],
      lastFetchTime: null,
      isPreloaded: false,

      setCachedHistory: (history: VideoHistoryItem[]) => {
        set({
          cachedHistory: history,
          lastFetchTime: Date.now(),
          isPreloaded: true,
        });
      },

      getCachedHistory: () => {
        return get().cachedHistory;
      },

      setPreloaded: (preloaded: boolean) => {
        set({ isPreloaded: preloaded });
      },

      clearCache: () => {
        set({
          cachedHistory: [],
          lastFetchTime: null,
          isPreloaded: false,
        });
      },
    }),
    {
      name: 'helixar-history-cache',
      partialize: (state) => ({
        cachedHistory: state.cachedHistory,
        lastFetchTime: state.lastFetchTime,
        isPreloaded: state.isPreloaded,
      }),
    }
  )
);


