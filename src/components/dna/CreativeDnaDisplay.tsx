'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface CreativeDnaDisplayProps {
  markdown: string;
  channelName?: string;
  userName?: string; // User's display name from onboarding
  generatedAt?: string;
  videosAnalyzed?: number;
  avgViews?: number;
}

// Classy background images for section accents
const SECTION_IMAGES = [
  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1557682250-33bd709cbe85?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?q=80&w=400&auto=format&fit=crop',
];

/**
 * Clean up any broken HTML/CSS class names that may have been stored
 */
function cleanMarkdown(markdown: string): string {
  let cleaned = markdown;
  
  // Remove broken HTML spans with class names (e.g., `90 font-serif">`, `"text-white/70 italic">`)
  cleaned = cleaned.replace(/\d+\s*font-serif">/g, '');
  cleaned = cleaned.replace(/"text-white[^"]*">/g, '');
  cleaned = cleaned.replace(/<span[^>]*>/gi, '');
  cleaned = cleaned.replace(/<\/span>/gi, '');
  cleaned = cleaned.replace(/<strong[^>]*>/gi, '**');
  cleaned = cleaned.replace(/<\/strong>/gi, '**');
  cleaned = cleaned.replace(/<em[^>]*>/gi, '*');
  cleaned = cleaned.replace(/<\/em>/gi, '*');
  
  // Remove any remaining class="" patterns that might have leaked
  cleaned = cleaned.replace(/class="[^"]*"/g, '');
  cleaned = cleaned.replace(/style="[^"]*"/g, '');
  
  // Clean up extra whitespace
  cleaned = cleaned.replace(/\s{3,}/g, '  ');
  
  return cleaned;
}

/**
 * Parse markdown DNA into structured sections
 */
function parseMarkdownSections(markdown: string): { title: string; content: string }[] {
  // Clean the markdown first
  const cleanedMarkdown = cleanMarkdown(markdown);
  
  const sections: { title: string; content: string }[] = [];
  const parts = cleanedMarkdown.split(/^## /gm);
  
  for (const part of parts) {
    if (!part.trim()) continue;
    const lines = part.split('\n');
    const title = lines[0].trim();
    const content = lines.slice(1).join('\n').trim();
    if (title.startsWith('#')) continue;
    if (content.trim()) {
      sections.push({ title, content });
    }
  }
  
  return sections;
}

/**
 * Render markdown content with elegant styling - preserves ALL data
 */
function renderContent(content: string): React.ReactNode {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];
  let numberedList = false;
  
  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`list-${elements.length}`} className="space-y-2 my-4 ml-4">
          {listItems.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-[#999]">
              {numberedList ? (
                <span className="text-white/60 font-mono text-sm mt-0.5 w-5">{i + 1}.</span>
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-white/30 mt-2 shrink-0" />
              )}
              <span className="leading-relaxed">
                {formatTextToElements(item)}
              </span>
            </li>
          ))}
        </ul>
      );
      listItems = [];
      numberedList = false;
    }
  };
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Bold headers (**Header**)
    if (line.startsWith('**') && line.endsWith('**')) {
      flushList();
      const headerText = line.replace(/\*\*/g, '');
      elements.push(
        <h4 key={i} className="text-white font-serif text-lg mt-8 mb-3 tracking-tight flex items-center gap-3">
          <span className="w-6 h-[1px] bg-white/20" />
          {headerText}
        </h4>
      );
      continue;
    }
    
    // Numbered list items (1. 2. 3.)
    if (line.trim().match(/^\d+[\.\)]/)) {
      numberedList = true;
      const itemText = line.trim().replace(/^\d+[\.\)]\s*/, '');
      listItems.push(itemText);
      continue;
    }
    
    // Bullet list items (- or *)
    if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
      const itemText = line.trim().replace(/^[-*]\s*/, '');
      listItems.push(itemText);
      continue;
    }
    
    // Empty line
    if (!line.trim()) {
      flushList();
      continue;
    }
    
    // Regular paragraph
    flushList();
    elements.push(
      <p key={i} className="text-[#888] leading-[1.8] mb-4 font-light">
        {formatTextToElements(line)}
      </p>
    );
  }
  
  flushList();
  return elements;
}

/**
 * Format inline text as React elements - avoids dangerouslySetInnerHTML entirely
 */
function formatTextToElements(text: string): React.ReactNode[] {
  // First clean any broken HTML from the text
  let cleaned = text
    .replace(/\d+\s*font-serif">/g, '')
    .replace(/"text-white[^"]*">/g, '')
    .replace(/<[^>]*>/g, ''); // Remove any HTML tags
  
  const elements: React.ReactNode[] = [];
  let key = 0;
  
  // Split by bold markers first
  const boldParts = cleaned.split(/\*\*([^*]+)\*\*/g);
  
  boldParts.forEach((part, i) => {
    if (i % 2 === 1) {
      // This is bold text
      elements.push(<strong key={key++} className="text-white font-medium">{part}</strong>);
    } else if (part) {
      // Process non-bold text for italic and quotes
      const italicParts = part.split(/(?<!\*)\*([^*]+)\*(?!\*)/g);
      
      italicParts.forEach((subPart, j) => {
        if (j % 2 === 1) {
          // This is italic text
          elements.push(<em key={key++} className="text-white/70 italic">{subPart}</em>);
        } else if (subPart) {
          // Process for quotes
          const quoteParts = subPart.split(/"([^"]+)"/g);
          
          quoteParts.forEach((quotePart, k) => {
            if (k % 2 === 1) {
              // This is quoted text
              elements.push(
                <span key={key++} className="text-white/90 font-serif">"{quotePart}"</span>
              );
            } else if (quotePart) {
              // Regular text - just render it
              elements.push(<span key={key++}>{quotePart}</span>);
            }
          });
        }
      });
    }
  });
  
  return elements;
}

/**
 * Simple text formatting without React elements (for dangerouslySetInnerHTML fallback)
 */
function formatTextSimple(text: string): string {
  // Just return the cleaned text without any HTML styling
  return text
    .replace(/\d+\s*font-serif">/g, '')
    .replace(/"text-white[^"]*">/g, '')
    .replace(/<[^>]*>/g, '') // Remove any HTML tags
    .replace(/\*\*([^*]+)\*\*/g, '$1') // Remove bold markers, keep text
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '$1'); // Remove italic markers, keep text
}

export function CreativeDnaDisplay({ 
  markdown, 
  channelName,
  userName,
  generatedAt, 
  videosAnalyzed,
  avgViews 
}: CreativeDnaDisplayProps) {
  const sections = parseMarkdownSections(markdown);
  
  // Extract title from markdown
  const titleMatch = markdown.match(/^# (.+)$/m);
  const title = titleMatch ? titleMatch[1] : `Your Creative DNA`;
  
  // Use userName for display, fall back to channelName
  const displayName = userName || channelName || title.replace('Your Creative DNA - ', '');

  return (
    <div className="w-full max-w-4xl mx-auto">
      
      {/* Hero Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative mb-12"
      >
        {/* Background Card */}
        <div className="relative w-full h-[240px] bg-[#1a1a1a] rounded-2xl overflow-hidden border border-white/5">
          {/* Gradient Background Image */}
          <div 
            className="absolute inset-0 opacity-50"
            style={{ 
              backgroundImage: `url(${SECTION_IMAGES[0]})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          />
          
          {/* Dark Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
          
          {/* Content */}
          <div className="absolute inset-0 flex flex-col justify-end p-8">
            <div className="mb-2">
              <span className="text-[#555] text-xs uppercase tracking-[0.2em] font-mono">
                Creative DNA Report
              </span>
            </div>
            
            <h1 className="text-3xl md:text-4xl text-white font-serif tracking-tight mb-3">
              {displayName}
            </h1>
            
            <div className="flex items-center gap-6 text-[#555] text-sm font-mono">
              {generatedAt && (
                <span>{new Date(generatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              )}
              {videosAnalyzed && (
                <span>{videosAnalyzed} videos analyzed</span>
              )}
              {avgViews && (
                <span>{(avgViews / 1000000).toFixed(1)}M avg views</span>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* All Sections - Displayed in full */}
      <div className="space-y-12">
        {sections.map((section, index) => (
          <motion.section
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="relative"
          >
            {/* Section Header */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-[#444] text-xs font-mono">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="w-8 h-[1px] bg-white/10" />
              </div>
              <h2 className="text-2xl text-white font-serif tracking-tight">
                {section.title}
              </h2>
            </div>
            
            {/* Section Content */}
            <div className="pl-12 border-l border-white/5">
              {renderContent(section.content)}
            </div>
            
            {/* Decorative element for certain sections */}
            {(section.title.toLowerCase().includes('metric') || 
              section.title.toLowerCase().includes('blueprint')) && (
              <div className="mt-6 ml-12">
                <div className="relative w-full h-[100px] bg-[#1a1a1a] rounded-xl overflow-hidden border border-white/5">
                  <div 
                    className="absolute inset-0 opacity-30"
                    style={{ 
                      backgroundImage: `url(${SECTION_IMAGES[(index + 1) % SECTION_IMAGES.length]})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] to-transparent" />
                </div>
              </div>
            )}
          </motion.section>
        ))}
      </div>

      {/* Footer */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-16 pt-8 border-t border-white/5"
      >
        <div className="flex items-center justify-between text-[#444] text-xs font-mono">
          <span>Generated by Helixar</span>
          <span>{sections.length} sections • {markdown.length.toLocaleString()} characters</span>
        </div>
      </motion.div>
    </div>
  );
}

export default CreativeDnaDisplay;
