'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function UploadRedirectContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState('Processing login...');

    useEffect(() => {
        // 1. Get params
        const authSuccess = searchParams?.get('auth');
        const tokens = searchParams?.get('tokens');
        const error = searchParams?.get('error');

        // 2. Handle Errors
        if (error) {
            console.error('❌ OAuth Error:', error);
            router.replace(`/auth/sign-in?error=${error}`);
            return;
        }

        // 3. Handle Success
        if (authSuccess === 'success' && tokens) {
            try {
                console.log('🔐 Processing tokens from OAuth callback...');
                
                // Decode Base64
                const tokenData = JSON.parse(atob(tokens));

                // Validate structure
                if (!tokenData.accessToken || !tokenData.user) {
                    throw new Error('Invalid token structure - missing accessToken or user');
                }

                console.log('✅ Token structure valid:', {
                    hasAccessToken: !!tokenData.accessToken,
                    hasIdToken: !!tokenData.idToken,
                    hasRefreshToken: !!tokenData.refreshToken,
                    userEmail: tokenData.user?.email
                });

                // 4. Store in LocalStorage (Synchronous)
                localStorage.setItem('accessToken', tokenData.accessToken);
                if (tokenData.idToken) {
                    localStorage.setItem('idToken', tokenData.idToken);
                }
                if (tokenData.refreshToken) {
                    localStorage.setItem('refreshToken', tokenData.refreshToken);
                }
                localStorage.setItem('user', JSON.stringify(tokenData.user));
                localStorage.setItem('isAuth', 'true');

                console.log('✅ Tokens saved to LocalStorage');

                // 5. Dispatch Event for AuthContext
                window.dispatchEvent(new CustomEvent('auth:login'));
                console.log('✅ Dispatched auth:login event');

                // 6. Redirect ONLY after success
                setStatus('Login successful! Redirecting...');
                setTimeout(() => {
                    console.log('🔄 Redirecting to /chat');
                    router.replace('/chat');
                }, 100);

            } catch (err) {
                console.error('❌ Token parsing failed:', err);
                setStatus('Login failed. Redirecting to sign in...');
                setTimeout(() => {
                    router.replace('/auth/sign-in?error=token_parsing_failed');
                }, 2000);
            }
        } else {
            // Fallback for direct access without params
            console.log('ℹ️ No OAuth params, checking existing auth...');
            const isAuth = localStorage.getItem('isAuth');
            if (isAuth) {
                console.log('✅ User already authenticated, redirecting to chat');
                router.replace('/chat');
            } else {
                console.log('⚠️ No authentication found, redirecting to sign in');
                router.replace('/auth/sign-in');
            }
        }
    }, [router, searchParams]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-500" />
                <p className="text-gray-600">{status}</p>
            </div>
        </div>
    );
}

export default function UploadRedirectPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-8 h-8 animate-spin text-blue-500" /></div>}>
            <UploadRedirectContent />
        </Suspense>
    );
}
