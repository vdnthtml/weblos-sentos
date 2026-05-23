'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === 'user';

  return (
    <div className={`chat-message-wrapper ${isUser ? 'user' : 'assistant'}`}>
      <div className={`chat-message ${isUser ? 'user-message' : 'assistant-message'}`}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            // Custom code block rendering
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              return !inline && match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
            // Custom table rendering
            table({ children }) {
              return (
                <div className="table-wrapper">
                  <table>{children}</table>
                </div>
              );
            },
            // Custom heading rendering
            h2({ children }) {
              return <h2 className="message-heading">{children}</h2>;
            },
            h3({ children }) {
              return <h3 className="message-subheading">{children}</h3>;
            },
            // Custom paragraph rendering
            p({ children }) {
              return <p className="message-paragraph">{children}</p>;
            },
            // Custom list rendering
            ul({ children }) {
              return <ul className="message-list">{children}</ul>;
            },
            ol({ children }) {
              return <ol className="message-ordered-list">{children}</ol>;
            },
            // Custom blockquote rendering
            blockquote({ children }) {
              return <blockquote className="message-blockquote">{children}</blockquote>;
            },
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
