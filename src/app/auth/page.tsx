'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { authService } from '@/lib/auth';
import './auth.css';

export default function AuthPage() {
  const router = useRouter();
  const { login, checkAuth } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState('');

  const showMessage = useCallback((text: string, type: 'error' | 'success') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  }, []);

  // Check if user is already authenticated or handle OAuth callback
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check for OAuth callback
        const urlParams = new URLSearchParams(window.location.search);
        const authSuccess = urlParams.get('auth');
        const error = urlParams.get('error');
        
        if (authSuccess === 'success') {
          // OAuth successful - check for tokens in URL (fallback for cookie issues)
          const tokensParam = urlParams.get('tokens');
          
          if (tokensParam) {
            try {
              // Decode tokens from URL (browser-compatible base64 decoding)
              const decodedString = atob(decodeURIComponent(tokensParam));
              const tokenData = JSON.parse(decodedString);
              
              // Store tokens in localStorage
              if (tokenData.accessToken) localStorage.setItem('accessToken', tokenData.accessToken);
              if (tokenData.idToken) localStorage.setItem('idToken', tokenData.idToken);
              if (tokenData.refreshToken) localStorage.setItem('refreshToken', tokenData.refreshToken);
              if (tokenData.user) {
                localStorage.setItem('user', JSON.stringify(tokenData.user));
                localStorage.setItem('isAuth', 'true');
              }
              
              console.log('✅ OAuth tokens stored from URL');
              
              // Trigger auth:login event
              window.dispatchEvent(new CustomEvent('auth:login'));
              
              // Clean URL and redirect
              window.history.replaceState({}, document.title, '/');
              router.push('/');
              return;
            } catch (error) {
              console.error('Error parsing OAuth tokens:', error);
            }
          }
          
          // Fallback: Try to verify with backend using cookies
          try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002'}/api/auth/me`, {
              credentials: 'include',
            });
            
            if (response.ok) {
              const data = await response.json();
              if (data.success && data.user) {
                // Sync to localStorage
                localStorage.setItem('isAuth', 'true');
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Trigger auth:login event
                window.dispatchEvent(new CustomEvent('auth:login'));
              }
            }
          } catch (error) {
            console.error('OAuth verification error:', error);
          }
          
          // Clean URL and instant redirect
          window.history.replaceState({}, document.title, '/');
          router.push('/');
          return;
        }
        
        if (error) {
          showMessage(`Authentication failed: ${error}`, 'error');
          // Clean URL
          window.history.replaceState({}, document.title, '/auth');
          return;
        }
        
        // Check if already authenticated
        const token = localStorage.getItem('accessToken');
        if (token) {
          router.push('/');
        }
      } catch (error) {
        // User not authenticated, stay on page
      }
    };
    checkAuth();
  }, [router, showMessage]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    try {
      const response = await authService.signIn(email, password);
      
      if (response && response.tokens) {
        // Use context login function
        await login(response.tokens);
        
        // Instant redirect - no delay
        router.push('/');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      showMessage(error.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    const agreeTerms = formData.get('agreeTerms') === 'on';

    // Validation
    if (password !== confirmPassword) {
      showMessage('Passwords do not match', 'error');
      setIsLoading(false);
      return;
    }

    if (!agreeTerms) {
      showMessage('You must agree to the Terms of Service', 'error');
      setIsLoading(false);
      return;
    }

    try {
      const result = await authService.signUp(email, password, name);
      showMessage(result.message || 'Account created successfully!', 'success');
      
      // Auto switch to login tab instantly
      setActiveTab('login');
    } catch (error: any) {
      console.error('Registration error:', error);
      showMessage(error.message || 'Registration failed. Please try again.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    try {
      // Redirect to AWS Cognito Google OAuth (original working setup)
      // Using the backend callback URL as configured in Cognito
      const cognitoDomain = 'helixar-drag-users.auth.us-east-1.amazoncognito.com';
      const clientId = '6eumvhcmmcforg70u720olkf92';
      // Use env variable - MUST be set at build time for production
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      const redirectUri = `${apiUrl}/api/auth/callback`; // Backend handles OAuth callback
      const state = Math.random().toString(36).substring(7);
      
      // Store state for verification after callback
      sessionStorage.setItem('oauth_state', state);
      
      const googleAuthUrl = `https://${cognitoDomain}/oauth2/authorize?` +
        `identity_provider=Google&` +
        `response_type=code&` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `scope=email+openid+profile&` +
        `state=${state}`;
      
      console.log('Redirecting to Google OAuth:', googleAuthUrl);
      window.location.href = googleAuthUrl;
    } catch (error: any) {
      console.error('Google sign-in error:', error);
      showMessage(error.message || 'Google sign-in failed', 'error');
    }
  };

  const handleForgotPassword = async (e: React.MouseEvent) => {
    e.preventDefault();
    const email = prompt('Enter your email address:');
    if (email) {
      try {
        await authService.forgotPassword(email);
        showMessage('Password reset link sent to your email', 'success');
      } catch (error: any) {
        console.error('Forgot password error:', error);
        showMessage(error.message || 'Failed to send reset link', 'error');
      }
    }
  };

  const checkPasswordStrength = (password: string) => {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[$@#&!]+/)) strength++;
    
    if (password.length === 0) return '';
    if (strength <= 2) return 'weak';
    if (strength <= 4) return 'medium';
    return 'strong';
  };

  return (
    <div className="auth-background">
      <header className="auth-header">
        <div className="logo-container">
          <div className="logo">Helixar</div>
          <div className="tagline">AI - Powered Video Scene Analysis</div>
        </div>
      </header>

      <main className="auth-main">
        <div className="auth-container">
          <div className="auth-tabs">
            <div 
              className={`auth-tab ${activeTab === 'login' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('login');
                setMessage(null);
              }}
            >
              Sign In
            </div>
            <div 
              className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('register');
                setMessage(null);
              }}
            >
              Sign Up
            </div>
          </div>

          {message && (
            <div className={`form-message ${message.type}`}>
              {message.text}
            </div>
          )}

          {/* Login Form */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="login-email">Email</label>
                <div className="input-icon">
                  <input 
                    type="email" 
                    id="login-email" 
                    name="email"
                    className="form-control" 
                    placeholder="your@email.com" 
                    required 
                    disabled={isLoading}
                  />
                  <i className="fas fa-envelope"></i>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="login-password">Password</label>
                <div className="input-icon">
                  <input 
                    type="password" 
                    id="login-password" 
                    name="password"
                    className="form-control" 
                    placeholder="Enter your password" 
                    required 
                    disabled={isLoading}
                  />
                  <i className="fas fa-lock"></i>
                </div>
              </div>

              <div className="form-options">
                <div className="checkbox-group">
                  <input type="checkbox" id="remember-me" />
                  <label htmlFor="remember-me">Remember me</label>
                </div>
                <a href="#" className="forgot-password" onClick={handleForgotPassword}>
                  Forgot password?
                </a>
              </div>

              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          )}

          {/* Register Form */}
          {activeTab === 'register' && (
            <form onSubmit={handleRegister}>
              <div className="form-group">
                <label htmlFor="register-name">Full Name</label>
                <div className="input-icon">
                  <input 
                    type="text" 
                    id="register-name" 
                    name="name"
                    className="form-control" 
                    placeholder="John Doe" 
                    required 
                    disabled={isLoading}
                  />
                  <i className="fas fa-user"></i>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="register-email">Email</label>
                <div className="input-icon">
                  <input 
                    type="email" 
                    id="register-email" 
                    name="email"
                    className="form-control" 
                    placeholder="your@email.com" 
                    required 
                    disabled={isLoading}
                  />
                  <i className="fas fa-envelope"></i>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="register-password">Password</label>
                <div className="input-icon">
                  <input 
                    type="password" 
                    id="register-password" 
                    name="password"
                    className="form-control" 
                    placeholder="Create a strong password" 
                    required 
                    disabled={isLoading}
                    onChange={(e) => setPasswordStrength(checkPasswordStrength(e.target.value))}
                  />
                  <i className="fas fa-lock"></i>
                </div>
                <div className="password-strength">
                  <div className={`password-strength-bar ${passwordStrength}`}></div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="confirm-password">Confirm Password</label>
                <div className="input-icon">
                  <input 
                    type="password" 
                    id="confirm-password" 
                    name="confirmPassword"
                    className="form-control" 
                    placeholder="Confirm your password" 
                    required 
                    disabled={isLoading}
                  />
                  <i className="fas fa-lock"></i>
                </div>
              </div>

              <div className="form-options">
                <div className="checkbox-group">
                  <input type="checkbox" id="agree-terms" name="agreeTerms" required />
                  <label htmlFor="agree-terms">I agree to the Terms of Service</label>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          <div className="divider">
            <span>OR</span>
          </div>

          <div className="social-login">
            <button type="button" className="google-btn" onClick={handleGoogleSignIn} disabled={isLoading}>
              <svg className="google-logo" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Continue with Google</span>
            </button>
          </div>

          <div className="brand-logo">H</div>
        </div>
      </main>
    </div>
  );
}
