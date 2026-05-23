'use client';

import { useAuth } from '@/contexts/AuthContext';
import { User } from '@/types/auth';

export function useUser() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return {
    user,
    isAuthenticated,
    isLoading,
    // Computed properties
    isLoggedIn: isAuthenticated && !!user,
    userName: user?.name || user?.email?.split('@')[0] || '',
    userEmail: user?.email || '',
    userTier: user?.tier || 'free',
    userPicture: user?.picture,
    isTestUser: user?.isTestUser || false,
    // Helper functions
    hasPermission: (permission: string) => {
      if (!user) return false;
      // Basic permission system based on tier
      switch (permission) {
        case 'upload_video':
          return true; // All users can upload
        case 'premium_features':
          return user.tier === 'premium' || user.tier === 'enterprise';
        case 'enterprise_features':
          return user.tier === 'enterprise';
        default:
          return false;
      }
    },
    canUploadVideo: () => {
      return isAuthenticated && !!user;
    },
    getDisplayName: () => {
      if (!user) return '';
      return user.name || user.email.split('@')[0];
    },
    getInitials: () => {
      if (!user) return '';
      const name = user.name || user.email;
      return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    }
  };
}