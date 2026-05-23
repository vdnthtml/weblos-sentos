import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthState } from '@/types';
import * as cognito from '@/lib/auth/cognito';

interface AuthStore extends AuthState {
  // State setters
  setUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;

  // Auth actions
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  confirmSignUp: (email: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  checkAuth: () => Promise<void>;

  // Helper
  getAccessToken: () => Promise<string | null>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // State setters
      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
        }),

      setLoading: (isLoading) => set({ isLoading }),

      // Sign In
      signIn: async (email: string, password: string) => {
        try {
          set({ isLoading: true });

          const session = await cognito.signIn({ email, password });
          const idToken = session.getIdToken();
          const payload = idToken.payload;

          const user: User = {
            userId: payload.sub as string,
            email: payload.email as string,
            name: payload.name as string || email.split('@')[0],
            tier: 'free' as const,
            createdAt: new Date().toISOString(),
          };

          set({
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // Sign Up
      signUp: async (email: string, password: string, name: string) => {
        try {
          set({ isLoading: true });
          await cognito.signUp({ email, password, name });
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // Confirm Sign Up
      confirmSignUp: async (email: string, code: string) => {
        try {
          set({ isLoading: true });
          await cognito.confirmSignUp(email, code);
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      // Sign Out
      signOut: async () => {
        try {
          await cognito.signOut();
          set({
            user: null,
            isAuthenticated: false,
          });
        } catch (error) {
          console.error('Sign out error:', error);
        }
      },

      // Check Auth (on app load)
      checkAuth: async () => {
        try {
          set({ isLoading: true });
          const cognitoUser = await cognito.getCurrentUser();

          if (cognitoUser) {
            const user: User = {
              userId: cognitoUser.sub,
              email: cognitoUser.email,
              name: cognitoUser.name || cognitoUser.email.split('@')[0],
              tier: 'free' as const,
              createdAt: new Date().toISOString(),
            };

            set({
              user,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } catch (error) {
          console.error('Check auth error:', error);
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },

      // Get Access Token
      getAccessToken: async () => {
        return cognito.getAccessToken();
      },
    }),
    {
      name: 'helixar-auth',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
