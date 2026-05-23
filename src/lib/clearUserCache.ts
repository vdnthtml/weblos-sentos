/**
 * Utility to clear stale user cache from localStorage
 * Call this if you need to force refresh user data from backend
 */
export function clearUserCache() {
  console.log('🧹 Clearing user cache from localStorage...');
  localStorage.removeItem('user');
  localStorage.removeItem('isAuth');
  console.log('✅ User cache cleared. Reload the page to fetch fresh data.');
}

/**
 * Check if cached user data is stale (older than 5 minutes)
 */
export function isUserCacheStale(): boolean {
  const userData = localStorage.getItem('user');
  if (!userData) return true;
  
  try {
    const user = JSON.parse(userData);
    // If there's no timestamp, consider it stale
    if (!user._cachedAt) return true;
    
    const cacheAge = Date.now() - user._cachedAt;
    const fiveMinutes = 5 * 60 * 1000;
    return cacheAge > fiveMinutes;
  } catch {
    return true;
  }
}
