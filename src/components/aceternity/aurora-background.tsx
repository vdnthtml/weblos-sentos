"use client";
import React, { ReactNode } from "react";

interface AuroraBackgroundProps {
  children: ReactNode;
  className?: string;
}

export const AuroraBackground = ({
  className = "",
  children,
}: AuroraBackgroundProps) => {
  return (
    <div className={`relative flex flex-col min-h-screen items-center justify-center bg-black text-white overflow-hidden ${className}`}>
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -inset-[10px] opacity-50"
          style={{
            backgroundImage: 'repeating-linear-gradient(100deg, #000 0%, #000 7%, transparent 10%, transparent 12%, #000 16%), repeating-linear-gradient(100deg, #3b82f6 10%, #818cf8 15%, #93c5fd 20%, #ddd6fe 25%, #60a5fa 30%)',
            backgroundSize: '300% 200%, 200% 100%',
            backgroundPosition: '50% 50%, 50% 50%',
            filter: 'blur(10px)',
            animation: 'aurora 60s linear infinite',
          }}
        >
          <div
            className="absolute inset-0 mix-blend-difference"
            style={{
              backgroundImage: 'repeating-linear-gradient(100deg, #000 0%, #000 7%, transparent 10%, transparent 12%, #000 16%), repeating-linear-gradient(100deg, #3b82f6 10%, #818cf8 15%, #93c5fd 20%, #ddd6fe 25%, #60a5fa 30%)',
              backgroundSize: '200% 100%',
              backgroundAttachment: 'fixed',
              animation: 'aurora 60s linear infinite',
            }}
          />
        </div>
      </div>
      {children}
    </div>
  );
};
