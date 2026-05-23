'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { GoogleSignInButton } from '@/components/auth';
import { User, LogOut } from 'lucide-react';

export function TopBar() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-end px-6">
      <div className="flex items-center gap-3">
        {!mounted ? (
          <div className="w-32 h-8 bg-gray-100 rounded animate-pulse" />
        ) : isAuthenticated && user ? (
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-700">
              {user.name || user.email}
            </div>
            <button
              onClick={logout}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <GoogleSignInButton />
          </div>
        )}
      </div>
    </div>
  );
}
