"use client";
import React, { useState, useEffect } from "react";
import { SignupFormDemo } from "@/components/aceternity/signup-form";

// ============================================
// 🚀 Auth redirects are handled by AppInitializer
// This page only handles rendering the sign-in form
// ============================================

export default function SignInPage() {
  const [mainBgLoaded, setMainBgLoaded] = useState(false);
  const [overlayBgLoaded, setOverlayBgLoaded] = useState(false);

  // Preload critical background image immediately with multiple strategies
  useEffect(() => {
    // Strategy 1: Add preload link to head (highest priority)
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = '/main-auth-background.png';
    link.fetchPriority = 'high';
    document.head.appendChild(link);

    // Strategy 2: Preload using Image object (browser cache)
    const mainImg = new window.Image();
    mainImg.onload = () => {
      setMainBgLoaded(true);
      // Start loading overlay image immediately after main loads
      const overlayImg = new window.Image();
      overlayImg.onload = () => setOverlayBgLoaded(true);
      overlayImg.src = '/auth-background.png';
    };
    mainImg.onerror = () => {
      console.warn('Main background image failed to load');
      setMainBgLoaded(true); // Show content anyway
    };
    mainImg.src = '/main-auth-background.png';

    return () => {
      // Cleanup preload link on unmount
      const existingLink = document.querySelector('link[href="/main-auth-background.png"]');
      if (existingLink && existingLink.parentNode) {
        existingLink.parentNode.removeChild(existingLink);
      }
    };
  }, []);

  // Overlay image loading is now handled in the main image onload callback
  // This ensures sequential loading and better performance

  return (
    <div className="h-screen w-full relative flex items-center overflow-hidden">
      {/* Gradient background fallback - Shows immediately while images load */}
      <div 
        className="absolute inset-0 w-full h-full bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900"
        aria-hidden="true"
      />

      {/* Full-screen stretched background image (cropped 10% from left) - Priority load */}
      <div
        className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
          mainBgLoaded ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          backgroundImage: mainBgLoaded ? "url('/main-auth-background.png')" : 'none',
          backgroundSize: 'cover',
          backgroundPosition: '10% center',
          backgroundRepeat: 'no-repeat',
          willChange: 'opacity'
        }}
        aria-hidden="true"
      />

      {/* Previous background image layer on top - Lazy loaded */}
      {overlayBgLoaded && (
        <div
          className="absolute inset-0 w-full h-full bg-no-repeat animate-in fade-in duration-700"
          style={{
            backgroundImage: "url('/auth-background.png')",
            backgroundSize: 'auto 100%',
            backgroundPosition: 'calc(100% - 3rem) calc(50% + 2rem)',
            clipPath: 'inset(3rem 3rem 3rem 3rem round 3rem)'
          }}
          aria-hidden="true"
        />
      )}

      {/* Content - Show immediately (no waiting for images) */}
      <div className="relative z-10 ml-[15%] animate-in fade-in duration-300">
        <SignupFormDemo isLogin={true} />
      </div>
    </div>
  );
}
