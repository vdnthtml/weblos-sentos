'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/stores';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

function OAuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing authentication...');

  const setUser = useAuthStore((state) => state.setUser);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Check for backend's redirect with tokens
        const authSuccess = searchParams.get('auth_success');
        const userParam = searchParams.get('user');
        const tokensParam = searchParams.get('tokens');
        const error = searchParams.get('error');

        console.log('🔍 OAuth Callback - URL Parameters:', {
          authSuccess,
          hasUser: !!userParam,
          hasTokens: !!tokensParam,
          error
        });

        if (error) {
          console.error('❌ OAuth Error:', error);
          setStatus('error');
          setMessage(`Authentication failed: ${error}`);
          setTimeout(() => router.push('/auth/sign-in'), 3000);
          return;
        }

        // Handle backend's redirect flow (with auth_success, user, tokens)
        if (authSuccess === 'true' && userParam && tokensParam) {
          setMessage('Verifying authentication...');

          try {
            const user = JSON.parse(decodeURIComponent(userParam));
            const tokens = JSON.parse(decodeURIComponent(tokensParam));

            console.log('✅ Parsed user and tokens from backend redirect');

            // Store tokens in localStorage (matching AuthContext expectations)
            if (tokens.accessToken) {
              localStorage.setItem('accessToken', tokens.accessToken);
            }
            if (tokens.idToken) {
              localStorage.setItem('idToken', tokens.idToken);
            }
            if (tokens.refreshToken) {
              localStorage.setItem('refreshToken', tokens.refreshToken);
            }
            
            // Store user data
            localStorage.setItem('oauth_user', JSON.stringify(user));

            // Update Zustand store
            setUser({
              userId: user.userId || user.sub,
              email: user.email,
              name: user.name || user.email.split('@')[0],
              tier: 'free' as const,
              createdAt: new Date().toISOString(),
            });

            setStatus('success');
            setMessage('Successfully signed in! Redirecting...');

            // Check for pending redirect
            const redirectUrl = sessionStorage.getItem('auth_redirect');
            if (redirectUrl) {
              sessionStorage.removeItem('auth_redirect');
              setTimeout(() => router.push(redirectUrl), 1500);
            } else {
              setTimeout(() => router.push('/dashboard'), 1500);
            }
          } catch (parseError) {
            console.error('❌ Failed to parse user/tokens:', parseError);
            setStatus('error');
            setMessage('Failed to process authentication data');
            setTimeout(() => router.push('/auth/sign-in'), 3000);
          }
          return;
        }

        // If no backend redirect params, show error
        console.error('❌ No valid authentication parameters found');
        setStatus('error');
        setMessage('Invalid authentication response');
        setTimeout(() => router.push('/auth/sign-in'), 3000);

      } catch (err) {
        console.error('❌ OAuth callback error:', err);
        setStatus('error');
        setMessage('Authentication failed. Please try again.');
        setTimeout(() => router.push('/auth/sign-in'), 3000);
      }
    };

    handleCallback();
  }, [searchParams, setUser, router]);

  return (
    <div className="h-full flex items-center justify-center bg-gray-50">
      <div className="text-center max-w-md px-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-sm mb-4">
          {status === 'loading' && <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />}
          {status === 'success' && <CheckCircle className="w-8 h-8 text-green-500" />}
          {status === 'error' && <AlertCircle className="w-8 h-8 text-red-500" />}
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {status === 'loading' && 'Signing you in...'}
          {status === 'success' && 'Welcome to Helixar!'}
          {status === 'error' && 'Oops!'}
        </h2>

        <p className="text-gray-600">
          {message}
        </p>
      </div>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-brand-500" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <OAuthCallbackContent />
    </Suspense>
  );
}




