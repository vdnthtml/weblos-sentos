'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Brain, AlertCircle } from 'lucide-react';

interface SimpleBedrockDisplayProps {
  analysisContent: string | null;
  videoId: string;
  isLoading?: boolean;
  error?: any;
  processingStatus?: string;
}

/**
 * Simple Bedrock Display Component - Restored Dark Design
 * Displays Bedrock AI analysis markdown with proper formatting
 * Uses react-markdown with custom styling from MVP
 */
export function SimpleBedrockDisplay({
  analysisContent,
  videoId,
  isLoading,
  error,
  processingStatus
}: SimpleBedrockDisplayProps) {
  // Convert content to string if it's not
  let textContent: string | null = null;
  if (typeof analysisContent !== 'string') {
    if (analysisContent && typeof analysisContent === 'object') {
      const obj = analysisContent as any;
      textContent = obj.response || obj.analysis || obj.data?.response || obj.data?.analysis || null;
    }
  } else {
    textContent = analysisContent;
  }

  if (!textContent) {
    return (
      <div className="h-full bg-[#131314] flex items-center justify-center p-6">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-[#E3E3E3] mb-2">
            No Analysis Data Available
          </h2>
          <p className="text-[#C4C7C5]">
            The analysis data for this video is not available yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#131314] custom-scrollbar">
      {/* Header - Seamless with UI */}
      <header className="bg-[#131314]/50 backdrop-blur-sm border-b border-[#2C2C2E] px-6 py-3 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <Brain className="w-4 h-4 text-blue-400" />
          </div>
          <h1 className="text-lg font-semibold text-[#E3E3E3]">
            AI Analysis
          </h1>
          <div className="ml-auto flex items-center gap-2 text-xs text-green-400">
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
            <span>Complete</span>
          </div>
        </div>
      </header>

      {/* Content - Seamless styling */}
      <main className="p-6">
        <div className="markdown-content">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // Headings - Subtle and modern
              h1: ({ node, ...props }) => (
                <h1 className="text-2xl font-bold text-[#E3E3E3] mb-4 pb-3 border-b border-[#2C2C2E]" {...props} />
              ),
              h2: ({ node, ...props }) => (
                <h2 className="text-xl font-semibold text-[#E3E3E3] mb-3 mt-6" {...props} />
              ),
              h3: ({ node, ...props }) => (
                <h3 className="text-lg font-semibold text-[#C4C7C5] mb-2 mt-4" {...props} />
              ),
              h4: ({ node, ...props }) => (
                <h4 className="text-base font-semibold text-[#C4C7C5] mb-2 mt-3" {...props} />
              ),
              h5: ({ node, ...props }) => (
                <h5 className="text-sm font-semibold text-[#8E918F] mb-1 mt-2" {...props} />
              ),
              h6: ({ node, ...props }) => (
                <h6 className="text-sm font-semibold text-[#8E918F] mb-1 mt-2" {...props} />
              ),

              // Lists - Clean spacing
              ul: ({ node, ...props }) => (
                <ul className="list-disc list-inside space-y-1.5 ml-4 mb-3 text-[#C4C7C5]" {...props} />
              ),
              ol: ({ node, ...props }) => (
                <ol className="list-decimal list-inside space-y-1.5 ml-4 mb-3 text-[#C4C7C5]" {...props} />
              ),
              li: ({ node, ...props }) => (
                <li className="text-[#C4C7C5] leading-relaxed text-sm" {...props} />
              ),

              // Paragraphs - Readable
              p: ({ node, ...props }) => (
                <p className="text-[#C4C7C5] mb-3 leading-relaxed text-sm" {...props} />
              ),

              // Blockquotes - Subtle accent
              blockquote: ({ node, ...props }) => (
                <blockquote className="border-l-2 border-blue-500/50 pl-3 italic text-[#8E918F] my-3 bg-[#1E1F20] py-2 rounded-r text-sm" {...props} />
              ),

              // Code - Inline and blocks
              code: ({ node, inline, ...props }: any) => {
                return inline ? (
                  <code className="bg-[#1E1F20] text-blue-400 px-1.5 py-0.5 rounded text-xs font-mono border border-[#2C2C2E]" {...props} />
                ) : (
                  <code className="block bg-[#1E1F20] p-3 rounded-lg text-xs font-mono overflow-x-auto mb-3 text-[#C4C7C5] border border-[#2C2C2E]" {...props} />
                );
              },

              // Tables - Modern and clean
              table: ({ node, ...props }) => (
                <div className="overflow-x-auto mb-4 rounded-lg border border-[#2C2C2E]">
                  <table className="min-w-full border-collapse" {...props} />
                </div>
              ),
              thead: ({ node, ...props }) => (
                <thead className="bg-[#1E1F20]" {...props} />
              ),
              tbody: ({ node, ...props }) => (
                <tbody className="bg-[#131314]" {...props} />
              ),
              th: ({ node, ...props }) => (
                <th className="border-b border-[#2C2C2E] bg-blue-500/10 text-blue-400 px-3 py-2 text-left font-semibold text-xs" {...props} />
              ),
              td: ({ node, ...props }) => (
                <td className="border-b border-[#2C2C2E] px-3 py-2 text-[#C4C7C5] text-sm" {...props} />
              ),
              tr: ({ node, ...props }) => (
                <tr className="hover:bg-[#1E1F20]/50 transition-colors" {...props} />
              ),

              // Text emphasis
              strong: ({ node, ...props }) => (
                <strong className="font-semibold text-[#E3E3E3]" {...props} />
              ),
              em: ({ node, ...props }) => (
                <em className="italic text-[#C4C7C5]" {...props} />
              ),

              // Dividers
              hr: ({ node, ...props }) => (
                <hr className="my-6 border-t border-[#2C2C2E]" {...props} />
              ),

              // Links
              a: ({ node, ...props }) => (
                <a className="text-blue-400 hover:text-blue-300 underline decoration-blue-400/30 hover:decoration-blue-300/50 transition-colors" {...props} />
              ),
            }}
          >
            {textContent}
          </ReactMarkdown>
        </div>
      </main>
    </div>
  );
}