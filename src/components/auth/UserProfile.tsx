'use client';

import { useAuth } from '@/contexts/AuthContext';

interface UserProfileProps {
  showLogout?: boolean;
  className?: string;
}

export function UserProfile({ showLogout = true, className = '' }: UserProfileProps) {
  const { user, logout, isLoading } = useAuth();

  if (isLoading || !user) {
    return (
      <div className={`animate-pulse ${className}`}>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
          <div className="space-y-1">
            <div className="h-4 bg-gray-300 rounded w-24"></div>
            <div className="h-3 bg-gray-300 rounded w-16"></div>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    if (confirm('Are you sure you want to log out?')) {
      await logout();
    }
  };

  const handleSwitchAccount = async () => {
    if (confirm('Switch to a different Google account? You will be logged out and redirected to account selection.')) {
      await logout();
      // The logout will redirect to the login page where they can sign in with a different account
    }
  };

  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      {/* User Avatar */}
      <div className="flex-shrink-0">
        {user.picture ? (
          <img
            className="w-8 h-8 rounded-full"
            src={user.picture}
            alt={user.name || user.email}
          />
        ) : (
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">
              {(user.name || user.email).charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* User Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {user.name || user.email.split('@')[0]}
        </p>
        <p className="text-xs text-gray-500 truncate">
          {user.email}
        </p>
      </div>

      {/* Action Buttons */}
      {showLogout && (
        <div className="flex items-center space-x-2">
          {/* Switch Account Button */}
          <button
            onClick={handleSwitchAccount}
            className="flex-shrink-0 text-xs text-gray-500 hover:text-blue-600 transition-colors"
            title="Switch Google account"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
              />
            </svg>
          </button>
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex-shrink-0 text-xs text-gray-500 hover:text-red-600 transition-colors"
            title="Sign out"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}