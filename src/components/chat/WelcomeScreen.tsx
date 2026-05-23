'use client';
import React from 'react';
import { Video, FileText, List, Search, Sparkles } from 'lucide-react';
import { BackgroundGradient } from '@/components/aceternity/background-gradient';
import { FileUpload } from '@/components/aceternity/file-upload';

interface WelcomeScreenProps {
  onSuggestionClick: (prompt: string) => void;
  onUploadClick: () => void;
}

const suggestions = [
  {
    icon: <Video size={18} className="text-blue-400" />,
    label: "Analyze video",
    prompt: "Analyze the main themes, emotional arcs, and key moments in this video with detailed timestamps."
  },
  {
    icon: <FileText size={18} className="text-purple-400" />,
    label: "Get transcript",
    prompt: "Provide a complete transcript of this video with accurate timestamps for each segment."
  },
  {
    icon: <List size={18} className="text-green-400" />,
    label: "Key moments",
    prompt: "Identify and timestamp all the key moments, highlights, and important events in this video."
  },
  {
    icon: <Search size={18} className="text-yellow-400" />,
    label: "Scene detection",
    prompt: "Detect all scenes in the video and describe what happens in each scene with timestamps."
  },
  {
    icon: <Sparkles size={18} className="text-orange-400" />,
    label: "Quick summary",
    prompt: "Give me a concise 3-sentence summary of this video covering the main points."
  },
];

export function WelcomeScreen({ onSuggestionClick, onUploadClick }: WelcomeScreenProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6 md:p-8 min-h-0 overflow-y-auto">
      <div className="w-full max-w-3xl flex flex-col items-center gap-6 sm:gap-8 mt-[-5vh]">
        {/* Title Spacer - keeps alignment consistent after removing title */}
        <div className="h-24 sm:h-32"></div>

        {/* Single Upload Button */}
        <div className="w-full">
          <BackgroundGradient className="rounded-[22px] bg-white dark:bg-[#131314]">
            <div className="p-1">
              <div 
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onUploadClick();
                }} 
                className="cursor-pointer"
              >
                <div style={{ pointerEvents: 'none' }}>
                  <FileUpload onChange={() => {}} />
                </div>
              </div>
            </div>
          </BackgroundGradient>
        </div>

        {/* Suggestion Chips */}
        <div className="flex flex-wrap justify-center gap-3">
          {suggestions.map((s, idx) => (
            <button
              key={idx}
              onClick={() => onSuggestionClick(s.prompt)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#1E1F20] rounded-full hover:bg-[#28292A] transition-colors border border-transparent hover:border-gray-600 text-[#E3E3E3]"
            >
              {s.icon}
              <span className="text-sm font-medium">{s.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
