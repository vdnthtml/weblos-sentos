"use client";
import React from "react";
import Link from "next/link";
import { Video } from "lucide-react";

export const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 text-white font-bold text-xl">
            <Video className="h-6 w-6 text-blue-500" />
            HELIXAR
          </Link>

          {/* Center Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <a 
              href="#features" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#features')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-neutral-300 hover:text-white transition-colors font-medium cursor-pointer"
            >
              Features
            </a>
            <Link 
              href="/about" 
              className="text-neutral-300 hover:text-white transition-colors font-medium"
            >
              About
            </Link>
            <a 
              href="#pricing" 
              onClick={(e) => {
                e.preventDefault();
                document.querySelector('#pricing')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-neutral-300 hover:text-white transition-colors font-medium cursor-pointer"
            >
              Pricing
            </a>
          </div>

          {/* Right Side - Auth */}
          <div className="flex items-center space-x-4">
            <button className="text-neutral-300 hover:text-white transition-colors font-medium">
              Login
            </button>
            <button className="px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors">
              Sign Up
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-neutral-300 hover:text-white">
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