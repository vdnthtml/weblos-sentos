"use client";
import React from "react";
import Link from "next/link";
import { BOOKING_URL } from "@/lib/marketing";

export const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-xl">
            <span className="font-[var(--font-display)] text-xl font-medium tracking-[-0.02em]">
              Helixar
            </span>
          </Link>

          {/* Center Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              href="/how-it-works"
              className="text-neutral-300 hover:text-white transition-colors font-medium cursor-pointer"
            >
              How it works
            </Link>
            <Link
              href="/use-cases"
              className="text-neutral-300 hover:text-white transition-colors font-medium"
            >
              Use cases
            </Link>
            <Link
              href={BOOKING_URL}
              className="text-neutral-300 hover:text-white transition-colors font-medium cursor-pointer"
            >
              Book
            </Link>
          </div>

          {/* Right Side - Auth */}
          <div className="flex items-center space-x-4">
            <Link href="/how-it-works" className="text-neutral-300 hover:text-white transition-colors font-medium">
              See how it works
            </Link>
            <Link href={BOOKING_URL} className="px-4 py-2 rounded-full bg-white text-black font-medium transition-colors hover:bg-neutral-200">
              Book a meeting
            </Link>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-neutral-300 hover:text-white" aria-label="Open navigation menu">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};
