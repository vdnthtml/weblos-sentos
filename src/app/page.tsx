"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Sidebar from '@/components/landing/Sidebar';
import MainContent from '@/components/landing/MainContent';
import { Menu, X } from 'lucide-react';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user, isLoading, logout, login } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('cofounder');

  // Debug auth state
  console.log('🏠 HomePage render - Auth state:', {
    isAuthenticated,
    isLoading,
    hasUser: !!user,
    userName: user?.name,
    userEmail: user?.email
  });

  // Handle OAuth callback with tokens in URL
  useEffect(() => {
    const handleOAuthCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const authSuccess = urlParams.get('auth');
      const tokensParam = urlParams.get('tokens');

      if (authSuccess === 'success' && tokensParam) {
        try {
          console.log('🔐 Processing OAuth tokens from URL...');

          // Decode tokens from URL (browser-compatible base64 decoding)
          const decodedString = atob(decodeURIComponent(tokensParam));
          const tokenData = JSON.parse(decodedString);

          console.log('✅ Tokens decoded successfully');

          // Store tokens in localStorage
          if (tokenData.accessToken) {
            localStorage.setItem('accessToken', tokenData.accessToken);
            localStorage.setItem('idToken', tokenData.idToken);
            localStorage.setItem('refreshToken', tokenData.refreshToken);
          }

          if (tokenData.user) {
            localStorage.setItem('user', JSON.stringify(tokenData.user));
            localStorage.setItem('isAuth', 'true');
          }

          console.log('✅ OAuth login complete - user:', tokenData.user?.email);

          // Trigger auth context login
          if (tokenData.accessToken) {
            await login({
              accessToken: tokenData.accessToken,
              idToken: tokenData.idToken,
              refreshToken: tokenData.refreshToken
            });
          }

          // Immediate redirect to upload page after successful OAuth login
          console.log('🚀 Redirecting to /chat immediately...');
          window.location.href = '/chat';

          console.log('✅ OAuth callback handled successfully');
        } catch (error) {
          console.error('❌ Error processing OAuth tokens:', error);
        }
      }
    };

    handleOAuthCallback();
  }, [login, router]);

  // Redirect authenticated users to upload page immediately
  useEffect(() => {
    // Don't redirect if we're handling OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    const isOAuthCallback = urlParams.get('auth') === 'success';

    if (!isLoading && isAuthenticated && !isOAuthCallback) {
      console.log('✅ User is authenticated, redirecting to /chat immediately');
      window.location.href = '/chat';
    }
  }, [isAuthenticated, isLoading]);

  // Close mobile menu on resize if screen becomes large
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleSectionChange = (sectionId: string) => {
    setActiveSection(sectionId);
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      // Find the main scroll container
      const container = document.querySelector('main');
      if (container) {
        const top = element.offsetTop;
        container.scrollTo({
          top: top,
          behavior: 'smooth'
        });
      }
      setActiveSection(sectionId);
    }
    setIsMobileMenuOpen(false);
  };

  const handleOpenPricing = () => {
    router.push('/pricing');
  };

  return (
    <div className="flex h-screen bg-white text-gray-900 overflow-hidden font-sans selection:bg-yellow-200 selection:text-black">

      {/* Desktop Sidebar */}
      <div className="hidden md:block">
        <Sidebar activeSection={activeSection} onNavigate={scrollToSection} />
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-white z-40 md:hidden flex flex-col p-8">
          <button
            onClick={() => setIsMobileMenuOpen(false)}
            className="absolute top-8 right-8 text-gray-900"
          >
            <X size={24} />
          </button>
          <div className="mt-12 h-full overflow-y-auto">
            <Sidebar activeSection={activeSection} onNavigate={scrollToSection} />
          </div>
        </div>
      )}

      {/* Mobile Header Toggle (Only visible on small screens) */}
      <div className="md:hidden fixed top-0 left-0 p-6 z-30 pointer-events-none">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="pointer-events-auto bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-sm border border-gray-200"
        >
          <Menu size={24} />
        </button>
      </div>

      {/* Main Content Area */}
      <MainContent
        onSectionChange={handleSectionChange}
        onOpenPricing={handleOpenPricing}
      />
    </div>
  );
}