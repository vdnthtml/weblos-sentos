'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

interface ThinkingIndicatorProps {
  variant?: 'minimal' | 'detailed';
}

export function ThinkingIndicator({ variant = 'detailed' }: ThinkingIndicatorProps) {
  if (variant === 'minimal') {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex items-center gap-2 py-2"
      >
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 bg-neutral-500 rounded-full"
              animate={{
                opacity: [0.3, 1, 0.3],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="flex gap-4 items-start"
    >
      {/* Avatar - Gemini-style size */}
      <div className="shrink-0 w-8 h-8 flex items-center justify-center">
        <motion.div
          animate={{ 
            rotate: [0, 360],
          }}
          transition={{ 
            duration: 3,
            repeat: Infinity,
            ease: "linear"
          }}
          className="relative"
        >
          <Image
            src="/helixar-logo.png?v=2"
            alt="Helixar"
            width={32}
            height={32}
            className="rounded-lg"
          />
          {/* Subtle glow effect */}
          <div className="absolute inset-0 bg-white/10 rounded-lg animate-pulse" />
        </motion.div>
      </div>

      {/* Thinking dots - Clean and minimal like Gemini */}
      <div className="flex items-center gap-1 pt-2">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-neutral-500 rounded-full"
            animate={{
              opacity: [0.2, 1, 0.2],
              scale: [0.8, 1, 0.8],
            }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              delay: i * 0.2,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

// Streaming cursor - shows at the end of streaming text
export function StreamingCursor() {
  return (
    <motion.span
      className="inline-block w-0.5 h-5 bg-neutral-400 ml-0.5 align-middle"
      animate={{
        opacity: [1, 0, 1],
      }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: "linear"
      }}
    />
  );
}
