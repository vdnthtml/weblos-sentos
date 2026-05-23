import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { VideoPlatform } from '@/types';

// Tailwind class merger
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Validate video URL
export function validateVideoUrl(url: string): boolean {
  // Relaxed validation for testing - just check for YouTube/Instagram domains
  const patterns = [
    /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be)/,
    /^(https?:\/\/)?(www\.)?instagram\.com/,
  ];
  return patterns.some((pattern) => pattern.test(url));
}

// Detect platform from URL
export function detectPlatform(url: string): VideoPlatform | null {
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    return 'youtube';
  }
  if (url.includes('instagram.com')) {
    return 'instagram';
  }
  return null;
}

// Extract video ID from URL
export function extractVideoId(url: string): string | null {
  // YouTube - supports regular videos, Shorts, and embeds
  // Try Shorts first (more specific pattern)
  const shortsPattern = /youtube\.com\/shorts\/([^&\n?#\/]+)/;
  const shortsMatch = url.match(shortsPattern);
  if (shortsMatch) return shortsMatch[1];
  
  // Regular YouTube videos
  const youtubePattern = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
  const youtubeMatch = url.match(youtubePattern);
  if (youtubeMatch) return youtubeMatch[1];

  // Instagram
  const instagramPattern = /instagram\.com\/(p|reel)\/([^/?#]+)/;
  const instagramMatch = url.match(instagramPattern);
  if (instagramMatch) return instagramMatch[2];

  return null;
}

// Format timestamp
export function formatTimestamp(date: Date | string): string {
  const now = new Date();
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const diff = now.getTime() - dateObj.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;

  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

// Format duration (seconds to MM:SS)
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
