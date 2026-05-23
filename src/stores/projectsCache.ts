import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface CachedProject {
  id: string;
  name: string;
  description: string;
  icon: string;
  isExample?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ProjectsCacheStore {
  myProjects: CachedProject[];
  lastFetchTime: number | null;
  isHydrated: boolean;
  activeTab: 'my' | 'shared' | 'examples';

  setMyProjects: (projects: CachedProject[]) => void;
  addProject: (project: CachedProject) => void;
  removeProject: (id: string) => void;
  setActiveTab: (tab: 'my' | 'shared' | 'examples') => void;
  setHydrated: (hydrated: boolean) => void;
  clearCache: () => void;
}

export const useProjectsCache = create<ProjectsCacheStore>()(
  persist(
    (set, get) => ({
      myProjects: [],
      lastFetchTime: null,
      isHydrated: false,
      activeTab: 'my',

      setMyProjects: (projects: CachedProject[]) => {
        set({
          myProjects: projects,
          lastFetchTime: Date.now(),
          isHydrated: true,
        });
      },

      addProject: (project: CachedProject) => {
        set((state) => ({
          myProjects: [project, ...state.myProjects],
          lastFetchTime: Date.now(),
        }));
      },

      removeProject: (id: string) => {
        set((state) => ({
          myProjects: state.myProjects.filter((p) => p.id !== id),
          lastFetchTime: Date.now(),
        }));
      },

      setActiveTab: (tab) => {
        set({ activeTab: tab });
      },

      setHydrated: (hydrated: boolean) => {
        set({ isHydrated: hydrated });
      },

      clearCache: () => {
        set({
          myProjects: [],
          lastFetchTime: null,
          isHydrated: false,
          activeTab: 'my',
        });
      },
    }),
    {
      name: 'helixar-projects-cache',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        myProjects: state.myProjects,
        lastFetchTime: state.lastFetchTime,
        isHydrated: state.isHydrated,
        activeTab: state.activeTab,
      }),
    }
  )
);
