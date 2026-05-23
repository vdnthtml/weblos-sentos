'use client';

import React from 'react';

interface HighlightedTextProps {
  text: string;
  searchQuery: string;
  className?: string;
}

export default function HighlightedText({ text, searchQuery, className = '' }: HighlightedTextProps) {
  if (!searchQuery.trim()) {
    return <span className={className}>{text}</span>;
  }

  const query = searchQuery.trim().toLowerCase();
  const lowerText = text.toLowerCase();
  const parts: { text: string; isHighlighted: boolean }[] = [];
  
  let lastIndex = 0;
  let index = lowerText.indexOf(query);
  
  while (index !== -1) {
    // Add text before the match
    if (index > lastIndex) {
      parts.push({
        text: text.substring(lastIndex, index),
        isHighlighted: false,
      });
    }
    
    // Add the matched text
    parts.push({
      text: text.substring(index, index + query.length),
      isHighlighted: true,
    });
    
    lastIndex = index + query.length;
    index = lowerText.indexOf(query, lastIndex);
  }
  
  // Add remaining text
  if (lastIndex < text.length) {
    parts.push({
      text: text.substring(lastIndex),
      isHighlighted: false,
    });
  }

  return (
    <span className={className}>
      {parts.map((part, index) => (
        part.isHighlighted ? (
          <mark
            key={index}
            className="bg-yellow-200 text-yellow-900 px-1 rounded"
          >
            {part.text}
          </mark>
        ) : (
          <span key={index}>{part.text}</span>
        )
      ))}
    </span>
  );
}