import { useState, useEffect } from 'react';

/**
 * Hook to detect mobile viewport (< 768px)
 * Uses window resize listener to update reactively
 * 
 * ✅ SSR-safe: Returns false on server, then hydrates correctly on client
 */
export const useIsMobile = () => {
    // ✅ FIX: Initialize with a function to handle SSR correctly
    // This prevents hydration mismatch by starting with the actual window width
    const [isMobile, setIsMobile] = useState(() => {
        // Server-side: default to false (desktop layout)
        if (typeof window === 'undefined') return false;
        // Client-side: check actual window width immediately
        return window.innerWidth < 768;
    });

    useEffect(() => {
        // Only run on client
        if (typeof window === 'undefined') return;

        const checkMobile = () => {
            setIsMobile(window.innerWidth < 768);
        };

        // Re-check on mount (in case SSR guess was wrong)
        checkMobile();

        // Listen for resize with debounce for performance
        let timeoutId: NodeJS.Timeout;
        const debouncedCheck = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(checkMobile, 100);
        };

        window.addEventListener('resize', debouncedCheck);

        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', debouncedCheck);
        };
    }, []);

    return isMobile;
};

export default useIsMobile;
