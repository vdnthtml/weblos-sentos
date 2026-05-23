'use client';

import { useEffect, useState } from 'react';
import { useAnnouncer } from '@/lib/accessibility';

interface KeyboardShortcut {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  description: string;
  action: () => void;
}

interface KeyboardNavigationProps {
  shortcuts?: KeyboardShortcut[];
  showHelp?: boolean;
}

export function KeyboardNavigation({ shortcuts = [], showHelp = true }: KeyboardNavigationProps) {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isKeyboardUser, setIsKeyboardUser] = useState(false);
  const { announce } = useAnnouncer();

  // Default shortcuts
  const defaultShortcuts: KeyboardShortcut[] = [
    {
      key: '?',
      description: 'Show keyboard shortcuts',
      action: () => setShowShortcuts(!showShortcuts)
    },
    {
      key: 'Escape',
      description: 'Close dialogs and menus',
      action: () => {
        setShowShortcuts(false);
        // Close any open modals or dropdowns
        const activeElement = document.activeElement as HTMLElement;
        activeElement?.blur();
      }
    },
    {
      key: 'h',
      altKey: true,
      description: 'Go to home page',
      action: () => {
        window.location.href = '/';
      }
    },
    {
      key: 'd',
      altKey: true,
      description: 'Go to dashboard',
      action: () => {
        window.location.href = '/dashboard';
      }
    },
    {
      key: 'u',
      altKey: true,
      description: 'Upload new video',
      action: () => {
        window.location.href = '/#upload';
      }
    }
  ];

  const allShortcuts = [...defaultShortcuts, ...shortcuts];

  useEffect(() => {
    // Detect keyboard usage
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setIsKeyboardUser(true);
        document.body.classList.add('keyboard-navigation');
      }

      // Handle shortcuts
      // Safety check: ensure e.key exists
      if (!e.key) return;
      
      const shortcut = allShortcuts.find(s => 
        s.key.toLowerCase() === e.key.toLowerCase() &&
        !!s.ctrlKey === e.ctrlKey &&
        !!s.altKey === e.altKey &&
        !!s.shiftKey === e.shiftKey
      );

      if (shortcut) {
        e.preventDefault();
        shortcut.action();
        announce(`Activated: ${shortcut.description}`);
      }
    };

    const handleMouseDown = () => {
      setIsKeyboardUser(false);
      document.body.classList.remove('keyboard-navigation');
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, [allShortcuts, announce]);

  if (!showHelp) return null;

  return (
    <>
      {/* Keyboard shortcuts help */}
      {showShortcuts && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortcuts-title"
        >
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-96 overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 id="shortcuts-title" className="text-lg font-semibold text-gray-900">
                  Keyboard Shortcuts
                </h2>
                <button
                  onClick={() => setShowShortcuts(false)}
                  className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
                  aria-label="Close shortcuts help"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-3">
                {allShortcuts.map((shortcut, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{shortcut.description}</span>
                    <div className="flex items-center space-x-1">
                      {shortcut.ctrlKey && (
                        <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
                          Ctrl
                        </kbd>
                      )}
                      {shortcut.altKey && (
                        <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
                          Alt
                        </kbd>
                      )}
                      {shortcut.shiftKey && (
                        <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
                          Shift
                        </kbd>
                      )}
                      <kbd className="px-2 py-1 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">
                        {shortcut.key === ' ' ? 'Space' : shortcut.key.toUpperCase()}
                      </kbd>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Press <kbd className="px-1 py-0.5 text-xs font-semibold text-gray-800 bg-gray-100 border border-gray-200 rounded">?</kbd> to toggle this help
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard navigation indicator */}
      {isKeyboardUser && (
        <div className="fixed top-4 right-4 z-40 bg-blue-600 text-white px-3 py-1 rounded-full text-sm">
          Keyboard navigation active
        </div>
      )}
    </>
  );
}

// Hook for managing keyboard shortcuts
export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  const { announce } = useAnnouncer();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const shortcut = shortcuts.find(s => 
        s.key.toLowerCase() === e.key.toLowerCase() &&
        !!s.ctrlKey === e.ctrlKey &&
        !!s.altKey === e.altKey &&
        !!s.shiftKey === e.shiftKey
      );

      if (shortcut) {
        e.preventDefault();
        shortcut.action();
        announce(`Activated: ${shortcut.description}`);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts, announce]);
}

// Focus management utilities
export function useFocusVisible() {
  const [isFocusVisible, setIsFocusVisible] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setIsFocusVisible(true);
      }
    };

    const handleMouseDown = () => {
      setIsFocusVisible(false);
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  return isFocusVisible;
}

// Roving tabindex for complex widgets
export function useRovingTabIndex(items: HTMLElement[], activeIndex: number) {
  useEffect(() => {
    items.forEach((item, index) => {
      if (index === activeIndex) {
        item.setAttribute('tabindex', '0');
        item.focus();
      } else {
        item.setAttribute('tabindex', '-1');
      }
    });
  }, [items, activeIndex]);
}