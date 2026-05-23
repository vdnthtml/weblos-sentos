/**
 * API Interceptor with automatic token refresh on 401
 */

import { tokenRefreshManager } from './tokenRefresh';

/**
 * Enhanced fetch with automatic token refresh on 401
 */
export async function fetchWithAuth(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  // ⚠️ TEMPORARY FIX: Use cookies only, not localStorage tokens
  // The backend sets an 'auth_token' cookie that works
  // But localStorage has Cognito tokens that the backend rejects as INVALID_TOKEN
  // Solution: Let cookies handle ALL authentication
  
  // COMMENTED OUT: Don't add Cognito tokens from localStorage
  // const token = localStorage.getItem('idToken') || localStorage.getItem('accessToken');
  // if (token) {
  //   options.headers = {
  //     ...options.headers,
  //     'Authorization': `Bearer ${token}`
  //   };
  // }

  console.log('🔐 Making authenticated request to:', url, '(using cookies only)');

  // Make the request with cookies only
  let response = await fetch(url, {
    ...options,
    credentials: 'include'  // This sends the auth_token cookie
  });

  // If 401, the cookie might be expired
  if (response.status === 401) {
    console.log('🔄 Got 401, attempting token refresh...');
    
    const refreshed = await tokenRefreshManager.refreshTokens();
    
    if (refreshed) {
      // Retry the request - cookies will be automatically included
      // Don't add Authorization header (using cookies only)
      response = await fetch(url, {
        ...options,
        credentials: 'include'
      });
      
      if (response.ok) {
        console.log('✅ Request succeeded after token refresh');
      } else {
        console.error('❌ Request still failing after refresh, triggering session expired');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('auth-failure'));
        }
      }
    } else {
      // Refresh failed, trigger session expired
      console.error('❌ Token refresh failed, session expired');
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('auth-failure'));
      }
    }
  }

  return response;
}

/**
 * Helper for JSON API calls with auth
 */
export async function fetchJSON<T = any>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetchWithAuth(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message || 'Request failed');
  }

  return response.json();
}



