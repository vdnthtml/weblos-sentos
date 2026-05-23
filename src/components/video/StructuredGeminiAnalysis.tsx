'use client';

import React, { useMemo } from 'react';
import { Brain, TrendingUp, Target, Lightbulb, BarChart3 } from 'lucide-react';

// Formatted Content Component - preserves markdown formatting
function FormattedContent({ content }: { content: string }) {
    // Process content to preserve markdown formatting while displaying as text
    const processedContent = useMemo(() => {
        if (!content) return '';

        // Split content into lines for processing
        const lines = content.split('\n');
        const processedLines: string[] = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];

            // Skip empty lines but preserve spacing
            if (line.trim() === '') {
                processedLines.push('');
                continue;
            }

            // Process different markdown elements
            let processedLine = line;

            // Handle headers (preserve hierarchy)
            if (line.startsWith('####')) {
                processedLine = line; // Keep as-is for CSS styling
            } else if (line.startsWith('###')) {
                processedLine = line;
            } else if (line.startsWith('##')) {
                processedLine = line;
            } else if (line.startsWith('#')) {
                processedLine = line;
            }

            // Handle table rows (preserve structure)
            if (line.includes('|')) {
                processedLine = line;
            }

            // Handle bullet points and lists
            if (line.trim().startsWith('*') || line.trim().startsWith('-')) {
                processedLine = line;
            }

            // Handle blockquotes
            if (line.trim().startsWith('>')) {
                processedLine = line;
            }

            processedLines.push(processedLine);
        }

        return processedLines.join('\n');
    }, [content]);

    return <span>{processedContent}</span>;
}

interface StructuredGeminiAnalysisProps {
    content: string;
}

export function StructuredGeminiAnalysis({ content }: StructuredGeminiAnalysisProps) {
    const sections = useMemo(() => {
        if (!content) return [];

        // Parse the content into structured sections
        const lines = content.split('\n');
        const sections: { title: string; content: string; icon: React.ReactNode; type: string }[] = [];
        let currentSection = { title: '', content: '', icon: <Brain className="w-5 h-5" />, type: 'general' };

        for (const line of lines) {
            const trimmedLine = line.trim();

            // Detect section headers
            if (trimmedLine.startsWith('# ') || trimmedLine.startsWith('## ')) {
                // Save previous section if it has content
                if (currentSection.title && currentSection.content.trim()) {
                    sections.push({ ...currentSection });
                }

                // Start new section
                const title = trimmedLine.replace(/^#+\s*/, '');
                let icon = <Brain className="w-5 h-5" />;
                let type = 'general';

                // Assign icons based on content
                if (title.toLowerCase().includes('insight') || title.toLowerCase().includes('analysis')) {
                    icon = <Lightbulb className="w-5 h-5" />;
                    type = 'insights';
                } else if (title.toLowerCase().includes('recommend') || title.toLowerCase().includes('action')) {
                    icon = <Target className="w-5 h-5" />;
                    type = 'recommendations';
                } else if (title.toLowerCase().includes('performance') || title.toLowerCase().includes('metric')) {
                    icon = <BarChart3 className="w-5 h-5" />;
                    type = 'metrics';
                } else if (title.toLowerCase().includes('trend') || title.toLowerCase().includes('growth')) {
                    icon = <TrendingUp className="w-5 h-5" />;
                    type = 'trends';
                }

                currentSection = { title, content: '', icon, type };
            } else if (trimmedLine) {
                // Add content to current section
                currentSection.content += line + '\n';
            }
        }

        // Add the last section
        if (currentSection.title && currentSection.content.trim()) {
            sections.push(currentSection);
        }

        // If no sections found, create a default one with better structure
        if (sections.length === 0) {
            // Try to split content into paragraphs for better readability
            const paragraphs = content.split('\n\n').filter(p => p.trim());

            if (paragraphs.length > 1) {
                // Create multiple sections from paragraphs
                paragraphs.forEach((paragraph, index) => {
                    if (paragraph.trim()) {
                        sections.push({
                            title: index === 0 ? 'AI Analysis Overview' : `Analysis Part ${index + 1}`,
                            content: paragraph.trim(),
                            icon: <Brain className="w-5 h-5" />,
                            type: 'general'
                        });
                    }
                });
            } else {
                // Single section fallback
                sections.push({
                    title: 'AI Analysis',
                    content: content,
                    icon: <Brain className="w-5 h-5" />,
                    type: 'general'
                });
            }
        }

        return sections;
    }, [content]);

    return (
        <div className="space-y-6">
            {sections.map((section, index) => (
                <div
                    key={index}
                    className={`bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 hover:shadow-md ${section.type === 'insights' ? 'border-l-4 border-l-yellow-400' :
                            section.type === 'recommendations' ? 'border-l-4 border-l-green-400' :
                                section.type === 'metrics' ? 'border-l-4 border-l-blue-400' :
                                    section.type === 'trends' ? 'border-l-4 border-l-purple-400' :
                                        'border-l-4 border-l-gray-400'
                        }`}
                >
                    {/* Section Header */}
                    <div className={`px-6 py-4 border-b border-gray-100 ${section.type === 'insights' ? 'bg-yellow-50' :
                            section.type === 'recommendations' ? 'bg-green-50' :
                                section.type === 'metrics' ? 'bg-blue-50' :
                                    section.type === 'trends' ? 'bg-purple-50' :
                                        'bg-gray-50'
                        }`}>
                        <div className="flex items-center gap-3">
                            <div className={`p-2 rounded-lg ${section.type === 'insights' ? 'bg-yellow-100 text-yellow-700' :
                                    section.type === 'recommendations' ? 'bg-green-100 text-green-700' :
                                        section.type === 'metrics' ? 'bg-blue-100 text-blue-700' :
                                            section.type === 'trends' ? 'bg-purple-100 text-purple-700' :
                                                'bg-gray-100 text-gray-700'
                                }`}>
                                {section.icon}
                            </div>
                            <h2 className="text-lg font-semibold text-gray-900">{section.title}</h2>
                        </div>
                    </div>

                    {/* Section Content */}
                    <div className="px-6 py-4">
                        <div className="bedrock-analysis-content prose prose-gray max-w-none">
                            <FormattedContent content={section.content} />
                        </div>
                    </div>
                </div>
            ))}

            <style jsx global>{`
        .prose {
          color: #374151;
          font-size: 0.95rem;
          line-height: 1.7;
        }
        
        .prose p {
          margin-bottom: 1rem;
        }
        
        .prose ul, .prose ol {
          margin: 1rem 0;
          padding-left: 1.5rem;
        }
        
        .prose li {
          margin-bottom: 0.5rem;
        }
        
        .prose strong {
          color: #1f2937;
          font-weight: 600;
        }
        
        .prose em {
          color: #6b7280;
          font-style: italic;
        }
        
        .prose code {
          background-color: #f3f4f6;
          padding: 0.125rem 0.25rem;
          border-radius: 0.25rem;
          font-size: 0.875rem;
          color: #1f2937;
        }
        
        .prose blockquote {
          border-left: 4px solid #e5e7eb;
          padding-left: 1rem;
          margin: 1rem 0;
          color: #6b7280;
          font-style: italic;
        }
        
        .prose h3, .prose h4 {
          color: #1f2937;
          font-weight: 600;
          margin: 1.5rem 0 0.5rem 0;
        }
        
        .prose h3 {
          font-size: 1.1rem;
        }
        
        .prose h4 {
          font-size: 1rem;
        }

        /* Enhanced header styling with better hierarchy and accessibility */
        .bedrock-analysis-content h1 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-top: 0;
          margin-bottom: 20px;
          color: #111827;
          border-bottom: 3px solid #6366f1;
          padding-bottom: 12px;
          background: none;
          outline-offset: 4px;
        }

        .bedrock-analysis-content h2 {
          font-size: 1.375rem;
          font-weight: 600;
          margin-top: 32px;
          margin-bottom: 16px;
          color: #1f2937;
          border-left: 4px solid #6366f1;
          padding-left: 12px;
          outline-offset: 4px;
        }

        .bedrock-analysis-content h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-top: 24px;
          margin-bottom: 12px;
          color: #374151;
          position: relative;
          padding-left: 16px;
          outline-offset: 4px;
        }

        .bedrock-analysis-content h3::before {
          content: '';
          position: absolute;
          left: 0;
          top: 50%;
          transform: translateY(-50%);
          width: 4px;
          height: 16px;
          background-color: #8b5cf6;
          border-radius: 2px;
        }

        .bedrock-analysis-content h4 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-top: 20px;
          margin-bottom: 10px;
          color: #4b5563;
          padding: 8px 12px;
          background-color: #f3f4f6;
          border-radius: 6px;
          border-left: 3px solid #6366f1;
          outline-offset: 4px;
        }

        /* Enhanced paragraph and text styling */
        .bedrock-analysis-content p {
          margin-bottom: 14px;
          line-height: 1.7;
          letter-spacing: 0.01em;
        }

        /* Better list styling */
        .bedrock-analysis-content ul,
        .bedrock-analysis-content ol {
          margin: 16px 0;
          padding-left: 28px;
        }

        .bedrock-analysis-content li {
          margin-bottom: 6px;
          line-height: 1.6;
          padding: 2px 0;
        }

        .bedrock-analysis-content ul li::marker {
          color: #6366f1;
        }

        /* Enhanced table styling */
        .bedrock-analysis-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 20px 0;
          background-color: white;
          border-radius: 8px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
          caption-side: top;
        }

        .bedrock-analysis-content th {
          background: #6366f1;
          color: white;
          padding: 14px 16px;
          text-align: left;
          font-weight: 600;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          border: 1px solid #4f46e5;
        }

        .bedrock-analysis-content td {
          padding: 14px 16px;
          border-bottom: 1px solid #f3f4f6;
          color: #4b5563;
          vertical-align: top;
          border-right: 1px solid #f3f4f6;
        }

        .bedrock-analysis-content td:last-child {
          border-right: none;
        }

        .bedrock-analysis-content tr:nth-child(even) {
          background-color: #f9fafb;
        }

        .bedrock-analysis-content tr:hover {
          background-color: #f3f4f6;
        }

        /* Enhanced blockquote styling */
        .bedrock-analysis-content blockquote {
          border-left: 4px solid #6366f1;
          padding: 16px 20px;
          margin: 20px 0;
          font-style: italic;
          color: #4b5563;
          background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
          border-radius: 0 8px 8px 0;
          position: relative;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
          border: 1px solid #e2e8f0;
        }

        .bedrock-analysis-content blockquote::before {
          content: '"';
          position: absolute;
          top: 8px;
          left: 8px;
          font-size: 2rem;
          color: #6366f1;
          opacity: 0.3;
          font-family: serif;
        }

        .bedrock-analysis-content code {
          background-color: #f3f4f6;
          padding: 3px 6px;
          border-radius: 4px;
          font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
          font-size: 0.875em;
          color: #6366f1;
          border: 1px solid #e5e7eb;
          font-weight: 500;
        }
      `}</style>
        </div>
    );
}
