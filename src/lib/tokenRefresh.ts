/**
 * Token Refresh Manager
 * Automatically refreshes tokens before they expire
 */

interface TokenInfo {
  token: string;
  expiresAt: number; // Unix timestamp in seconds
}

class TokenRefreshManager {
  private refreshTimer: NodeJS.Timeout | null = null;
  private isRefreshing = false;
  private refreshPromise: Promise<boolean> | null = null;
  private lastRefreshTime: number = 0;
  private refreshFailureCount: number = 0;
  private readonly MIN_REFRESH_INTERVAL = 60 * 1000; // Minimum 1 minute between refreshes
  private readonly MAX_REFRESH_FAILURES = 3; // Stop after 3 consecutive failures
  private readonly EXPIRATION_THRESHOLD = 5 * 60; // 5 minutes before expiration

  /**
   * Start monitoring token expiration and auto-refresh
   */
  start() {
    console.log('🔄 Token refresh manager started');
    this.scheduleNextRefresh();

    // Also listen for visibility changes to refresh when tab becomes active
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  /**
   * Stop monitoring
   */
  stop() {
    console.log('⏹️ Token refresh manager stopped');
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    // Reset counters
    this.lastRefreshTime = 0;
    this.refreshFailureCount = 0;
    this.isRefreshing = false;
    this.refreshPromise = null;

    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  /**
   * Handle tab visibility changes
   */
  private handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      // Tab became visible, check if token needs refresh
      this.checkAndRefresh();
    }
  };

  /**
   * Schedule the next token refresh check
   */
  private scheduleNextRefresh() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
    }

    // Check if we've exceeded max failures - stop trying
    if (this.refreshFailureCount >= this.MAX_REFRESH_FAILURES) {
      console.error('❌ Max refresh failures reached, stopping auto-refresh');
      console.error('🔐 User needs to re-login');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth-failure'));
      }
      return;
    }

    const tokenInfo = this.getTokenInfo();
    if (!tokenInfo) {
      // No token in localStorage - check if user is authenticated via cookies
      const isAuth = typeof window !== 'undefined' && localStorage.getItem('isAuth') === 'true';
      if (isAuth) {
        // User is authenticated via cookies, tokens will be used from cookies
        console.log('ℹ️ No localStorage token, but user authenticated via cookies - API calls will use cookies');
        this.refreshTimer = setTimeout(() => this.scheduleNextRefresh(), 5 * 60 * 1000);
        return;
      }
      // Not authenticated at all
      console.log('⚠️ No token found, checking again in 5 minutes');
      this.refreshTimer = setTimeout(() => this.scheduleNextRefresh(), 5 * 60 * 1000);
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    const expiresIn = tokenInfo.expiresAt - now;

    // If token is already expired by more than 5 minutes, something is wrong
    if (expiresIn < -300) {
      console.error('❌ Token expired more than 5 minutes ago - stopping refresh loop');
      console.error('🔐 Token expired at:', new Date(tokenInfo.expiresAt * 1000).toISOString());
      console.error('🔐 Current time:', new Date(now * 1000).toISOString());

      // Increment failure count
      this.refreshFailureCount++;

      if (this.refreshFailureCount >= this.MAX_REFRESH_FAILURES) {
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth-failure'));
        }
        return;
      }

      // Try one more refresh after a delay
      this.refreshTimer = setTimeout(() => this.checkAndRefresh(), 60 * 1000);
      return;
    }

    // Calculate expiration in minutes (can be negative if already expired)
    const expiresInMinutes = Math.floor(expiresIn / 60);
    const expiresInHours = Math.floor(expiresInMinutes / 60);

    // Only log token expiration once per hour to reduce console spam
    const currentTimeMs = Date.now();
    const lastLogTime = (this as any).lastExpirationLogTime || 0;
    if (currentTimeMs - lastLogTime > 60 * 60 * 1000) { // Log once per hour
      if (expiresInHours > 0) {
        console.log(`⏰ Token expires in ${expiresInHours}h ${expiresInMinutes % 60}m`);
      } else {
        console.log(`⏰ Token expires in ${expiresInMinutes} minutes`);
      }
      (this as any).lastExpirationLogTime = currentTimeMs;
    }

    // Refresh 5 minutes before expiration
    // But if already expired, enforce cooldown period
    let refreshIn = expiresIn - this.EXPIRATION_THRESHOLD;

    // If token is already past refresh point, check cooldown
    if (refreshIn <= 0) {
      const timeSinceLastRefresh = Date.now() - this.lastRefreshTime;
      if (timeSinceLastRefresh < this.MIN_REFRESH_INTERVAL) {
        // Too soon since last refresh, wait for cooldown
        const cooldownRemaining = this.MIN_REFRESH_INTERVAL - timeSinceLastRefresh;
        // Only log cooldown if significant (>30s)
        if (cooldownRemaining > 30000) {
          console.log(`⏸️  Cooldown: waiting ${Math.floor(cooldownRemaining / 1000)}s before next refresh`);
        }
        refreshIn = Math.ceil(cooldownRemaining / 1000);
      } else {
        // Cooldown passed, can refresh now
        refreshIn = 0;
      }
    }

    const refreshInMs = Math.max(0, refreshIn * 1000);
    const refreshInMinutes = Math.floor(refreshIn / 60);

    // Only log refresh schedule if it's soon (< 30 minutes) or if we haven't logged in a while
    const lastScheduleLogTime = (this as any).lastScheduleLogTime || 0;
    const scheduleCheckTime = Date.now();
    if (refreshInMinutes < 30 || scheduleCheckTime - lastScheduleLogTime > 30 * 60 * 1000) {
      if (refreshInMinutes > 0) {
        console.log(`⏰ Next refresh scheduled in ${refreshInMinutes} minutes`);
      } else if (refreshIn > 0) {
        console.log(`⏰ Next refresh scheduled in ${Math.floor(refreshIn)} seconds`);
      } else {
        console.log(`⏰ Refresh needed now (respecting cooldown)`);
      }
      (this as any).lastScheduleLogTime = scheduleCheckTime;
    }

    this.refreshTimer = setTimeout(() => {
      this.checkAndRefresh();
    }, refreshInMs);
  }

  /**
   * Check if token needs refresh and refresh if necessary
   */
  private async checkAndRefresh() {
    // Enforce cooldown
    const timeSinceLastRefresh = Date.now() - this.lastRefreshTime;
    if (timeSinceLastRefresh < this.MIN_REFRESH_INTERVAL) {
      console.log(`⏸️  Skipping refresh - cooldown active (${Math.floor(timeSinceLastRefresh / 1000)}s since last)`);
      this.scheduleNextRefresh();
      return;
    }

    const tokenInfo = this.getTokenInfo();
    if (!tokenInfo) {
      // Check if user is authenticated via cookies
      const isAuth = typeof window !== 'undefined' && localStorage.getItem('isAuth') === 'true';
      if (isAuth) {
        console.log('ℹ️ No localStorage token, but user authenticated via cookies - skipping token refresh');
      } else {
        console.log('⚠️ No token found, skipping refresh');
      }
      this.scheduleNextRefresh();
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    const expiresIn = tokenInfo.expiresAt - now;

    // Refresh if token expires in less than 5 minutes or already expired
    if (expiresIn < this.EXPIRATION_THRESHOLD) {
      const expiresInMinutes = Math.floor(expiresIn / 60);

      if (expiresIn < 0) {
        console.log(`🔄 Token expired ${Math.abs(expiresInMinutes)} minutes ago, attempting refresh...`);
      } else {
        console.log(`🔄 Auto-refreshing token (expires in ${expiresInMinutes} minutes)`);
      }

      const success = await this.refreshTokens();

      if (success) {
        console.log('✅ Token refreshed automatically');
        this.refreshFailureCount = 0; // Reset failure counter on success
        this.lastRefreshTime = Date.now(); // Update last refresh time
      } else {
        console.error('❌ Failed to refresh token automatically');
        this.refreshFailureCount++;

        // If too many failures, trigger session expired
        if (this.refreshFailureCount >= this.MAX_REFRESH_FAILURES) {
          console.error('❌ Max refresh failures reached, logging out user');
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth-failure'));
          }
          return; // Don't schedule next refresh
        }
      }
    }

    // Schedule next check
    this.scheduleNextRefresh();
  }

  /**
   * Get token info from storage
   */
  private getTokenInfo(): TokenInfo | null {
    if (typeof window === 'undefined') return null;

    const idToken = localStorage.getItem('idToken');
    const accessToken = localStorage.getItem('accessToken');
    const token = idToken || accessToken;

    // ✅ FIX: If no token in localStorage but user is authenticated via cookies,
    // that's okay - cookies will be used for API calls
    if (!token) {
      // Check if user is authenticated (cookies might be working)
      const isAuth = localStorage.getItem('isAuth') === 'true';
      if (isAuth) {
        console.log('⚠️ No token in localStorage, but user is authenticated via cookies - this is okay');
        return null; // Return null but don't log error
      }
      return null;
    }

    try {
      // Decode JWT to get expiration
      const payload = JSON.parse(atob(token.split('.')[1]));

      if (!payload.exp) return null;

      return {
        token,
        expiresAt: payload.exp
      };
    } catch (error) {
      console.error('Failed to decode token:', error);
      return null;
    }
  }

  /**
   * Refresh tokens using refresh token
   */
  public async refreshTokens(): Promise<boolean> {
    // Prevent multiple simultaneous refresh attempts
    if (this.isRefreshing && this.refreshPromise) {
      console.log('⏸️  Refresh already in progress, waiting...');
      return this.refreshPromise;
    }

    // Enforce cooldown even for manual calls
    const timeSinceLastRefresh = Date.now() - this.lastRefreshTime;
    if (timeSinceLastRefresh < this.MIN_REFRESH_INTERVAL && this.lastRefreshTime > 0) {
      const cooldownRemaining = Math.ceil((this.MIN_REFRESH_INTERVAL - timeSinceLastRefresh) / 1000);
      console.log(`⏸️  Refresh cooldown active: ${cooldownRemaining}s remaining`);
      return false;
    }

    this.isRefreshing = true;
    this.refreshPromise = this._doRefresh();

    try {
      const result = await this.refreshPromise;
      if (result) {
        this.lastRefreshTime = Date.now();
      }
      return result;
    } finally {
      this.isRefreshing = false;
      this.refreshPromise = null;
    }
  }

  /**
   * Internal refresh implementation
   */
  private async _doRefresh(): Promise<boolean> {
    try {
      const refreshToken = localStorage.getItem('refreshToken');

      if (!refreshToken) {
        console.error('❌ No refresh token available');
        return false;
      }

      console.log('📡 Calling refresh endpoint...');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002'}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken })
      });

      if (!response.ok) {
        console.error('❌ Token refresh HTTP error:', response.status);

        // If 401, refresh token is invalid/expired
        if (response.status === 401) {
          console.error('❌ Refresh token expired - user needs to re-login');
          this.refreshFailureCount = this.MAX_REFRESH_FAILURES; // Force logout
        }

        return false;
      }

      const data = await response.json();

      if (!data.success) {
        console.error('❌ Token refresh failed:', data.message);
        return false;
      }

      // Store new tokens (if provided in response)
      if (data.tokens) {
        if (data.tokens.accessToken) {
          localStorage.setItem('accessToken', data.tokens.accessToken);
          console.log('✅ Access token updated');
        }
        if (data.tokens.idToken) {
          localStorage.setItem('idToken', data.tokens.idToken);
          console.log('✅ ID token updated');

          // Verify new token expiration
          try {
            const payload = JSON.parse(atob(data.tokens.idToken.split('.')[1]));
            const expiresAt = new Date(payload.exp * 1000);
            const expiresIn = Math.floor((payload.exp - Date.now() / 1000) / 60);
            console.log(`✅ New token expires at: ${expiresAt.toISOString()} (${expiresIn} minutes)`);
          } catch (e) {
            console.warn('⚠️ Could not parse new token expiration');
          }
        }
        if (data.tokens.refreshToken) {
          localStorage.setItem('refreshToken', data.tokens.refreshToken);
          console.log('✅ Refresh token updated');
        }
      } else {
        console.warn('⚠️ No tokens in refresh response');
      }

      // Update user data if provided
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      return true;
    } catch (error) {
      console.error('❌ Token refresh network error:', error);
      return false;
    }
  }
}

// Singleton instance
export const tokenRefreshManager = new TokenRefreshManager();

/**
 * Initialize token refresh manager
 */
export function initTokenRefresh() {
  if (typeof window !== 'undefined') {
    tokenRefreshManager.start();

    // Listen for logout to stop refresh manager
    window.addEventListener('auth:logout', () => {
      tokenRefreshManager.stop();
    });

    // Listen for login to start refresh manager
    window.addEventListener('auth:login', () => {
      tokenRefreshManager.start();
    });
  }
}

