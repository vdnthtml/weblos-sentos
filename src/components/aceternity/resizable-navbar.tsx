"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { BOOKING_URL } from "@/lib/marketing";

export const ResizableNavbar = ({
  navItems,
  className,
  isAuthenticated,
  user,
  logout,
}: {
  navItems: {
    name: string;
    link: string;
    icon?: React.ReactNode;
  }[];
  className?: string;
  isAuthenticated?: boolean;
  user?: any;
  logout?: () => void;
}) => {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div
      className={`fixed top-0 inset-x-0 z-50 bg-transparent ${className}`}
      style={{
        height: 'clamp(60px, 10vh, 80px)', // 10% of viewport height, min 60px, max 80px
      }}
    >
      <div 
        className="relative flex items-center justify-between bg-transparent mx-auto"
        style={{
          paddingLeft: 'clamp(16px, 5vw, 80px)', // 5% of viewport width, min 16px, max 80px
          paddingRight: 'clamp(16px, 5vw, 80px)', // 5% of viewport width, min 16px, max 80px
          paddingTop: 'clamp(12px, 3vh, 30px)', // 3% of viewport height, min 12px, max 30px
          paddingBottom: 'clamp(12px, 1.5vh, 24px)', // 1.5% of viewport height, min 12px, max 24px
          maxWidth: '1920px', // Constraint for ultra-wide monitors
          width: '100%',
        }}
      >
        {/* Logo/Brand - Left */}
        <Link 
          href="/" 
          className="flex items-center"
          style={{
            width: 'clamp(90px, 6.5vw, 160px)', // 6.5% of viewport width, min 90px, max 160px
          }}
        >
          <span 
            className="font-black text-white tracking-tight"
            style={{
              fontSize: 'clamp(1.125rem, 1.6vw, 1.75rem)', // Scales with viewport, min 1.125rem, max 1.75rem
            }}
          >
            HELIXAR
          </span>
        </Link>

        {/* Navigation Items - Center (Absolutely Positioned) */}
        <div 
          className="hidden md:flex items-center justify-center"
          style={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            gap: 'clamp(4px, 0.6vw, 10px)', // 0.6% of viewport width between items
          }}
        >
          {/* Glassy Background - Only extends partially beyond Features and Pricing */}
          <div 
            className="absolute inset-0 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full shadow-md -z-10"
            style={{
              left: 'clamp(-20px, -2vw, -30px)', // Extends some to the left of Features
              right: 'clamp(-20px, -2vw, -30px)', // Extends some to the right of Pricing
              top: 'clamp(-4px, -0.8vh, -8px)',
              bottom: 'clamp(-4px, -0.8vh, -8px)',
            }}
          />
          
          {navItems.map((navItem, idx) => (
            <Link
              key={`link-${idx}`}
              href={navItem.link}
              className="relative z-10"
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
            >
              <motion.div
                className="flex items-center rounded-full font-medium text-white/70 hover:text-white transition-colors"
                style={{
                  padding: `clamp(6px, 0.6vh, 10px) clamp(14px, 1.3vw, 22px)`, // Vertical: 0.6vh, Horizontal: 1.3vw
                  fontSize: 'clamp(0.8rem, 1.05vw, 1rem)', // Scales with viewport, slightly larger for better readability
                  gap: 'clamp(4px, 0.4vw, 8px)', // Gap between icon and text
                }}
                animate={{
                  scale: hovered === idx ? 1.05 : 1,
                }}
                transition={{ duration: 0.2 }}
              >
                {navItem.icon && (
                  <span className="text-white/70" style={{ fontSize: 'clamp(0.875rem, 1.1vw, 1.125rem)' }}>
                    {navItem.icon}
                  </span>
                )}
                <span>{navItem.name}</span>
              </motion.div>
              <AnimatePresence>
                {hovered === idx && (
                  <motion.div
                    className="absolute inset-0 bg-white/10 rounded-full -z-10"
                    layoutId="hovered"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  />
                )}
              </AnimatePresence>
            </Link>
          ))}
        </div>

        {/* Auth Buttons - Right */}
        <div 
          className="flex items-center"
          style={{
            gap: 'clamp(12px, 1.8vw, 20px)', // 1.8% of viewport width between buttons for better spacing
            width: 'clamp(160px, 20vw, 280px)', // 20% of viewport width, min 160px, max 280px
            justifyContent: 'flex-end',
          }}
        >
          {isAuthenticated ? (
            <>
              {user && (
                <span 
                  className="hidden lg:inline text-white/80 truncate"
                  style={{
                    fontSize: 'clamp(0.75rem, 0.9vw, 0.875rem)',
                    paddingRight: 'clamp(8px, 1vw, 12px)',
                    maxWidth: 'clamp(100px, 12vw, 150px)',
                  }}
                >
                  {user.name || user.email}
                </span>
              )}
              <button
                onClick={logout}
                className="rounded-full bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold hover:shadow-lg hover:scale-105 transition-all duration-200"
                style={{
                  padding: `clamp(8px, 0.8vh, 12px) clamp(16px, 1.5vw, 24px)`, // Vertical: 0.8vh, Horizontal: 1.5vw
                  fontSize: 'clamp(0.75rem, 0.95vw, 0.875rem)',
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/auth/sign-in">
                <button 
                  className="hidden sm:block rounded-full font-medium text-white/80 hover:text-white hover:bg-white/5 transition-all duration-200"
                  style={{
                    padding: `clamp(8px, 0.8vh, 12px) clamp(16px, 1.5vw, 24px)`, // Vertical: 0.8vh, Horizontal: 1.5vw
                    fontSize: 'clamp(0.75rem, 0.95vw, 0.875rem)',
                  }}
                >
                  Login
                </button>
              </Link>
              <Link href={BOOKING_URL}>
                <button 
                  className="rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold hover:shadow-lg hover:scale-105 transition-all duration-200"
                  style={{
                    padding: `clamp(8px, 0.8vh, 12px) clamp(16px, 1.5vw, 24px)`, // Vertical: 0.8vh, Horizontal: 1.5vw
                    fontSize: 'clamp(0.75rem, 0.95vw, 0.875rem)',
                  }}
                >
                  Book a meeting
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
