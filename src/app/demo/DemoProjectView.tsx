"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import dynamic from "next/dynamic";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { useAuth } from "@/contexts/AuthContext";
import { HelixarSidebar } from "@/components/chat/HelixarSidebar";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
  getDemoFiles,
  getDemoChats,
  getDemoFileContent,
  DemoFileNode,
  DemoChat,
  DemoChatMessage,
  CollapsibleBar,
} from "@/lib/demoCache";
import CanvasRenderer from "@/components/demo/CanvasRenderer";

// Lazy-load settings modal
const SettingsModal = dynamic(
  () =>
    import("@/components/chat/SettingsModal").then((m) => ({
      default: m.SettingsModal,
    })),
  { ssr: false }
);

type SettingsSection = "account" | "appearance" | "privacy";

// ═══════════════════════════════════════════════════════════════════════
// FILE TREE SIDEBAR (inner sidebar, left of chat)
// ═══════════════════════════════════════════════════════════════════════

function FileIcon({ fileType, size = 14 }: { fileType?: string; size?: number }) {
  switch (fileType) {
    case "md":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.5">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
    case "json":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#fbbf24" strokeWidth="1.5">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M8 13h2" /><path d="M8 17h2" />
        </svg>
      );
    case "mp4":
    case "video":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.5">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
  }
}

function FolderIcon({ open, size = 14 }: { open: boolean; size?: number }) {
  return open ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.5">
      <path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.93a2 2 0 0 1 1.66.9l.82 1.2a2 2 0 0 0 1.66.9H18a2 2 0 0 1 2 2v2" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.5">
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
    </svg>
  );
}

interface FileTreeItemProps {
  node: DemoFileNode;
  files: DemoFileNode[];
  depth: number;
  expandedFolders: Set<string>;
  selectedFileId: string | null;
  onToggleFolder: (id: string) => void;
  onSelectFile: (file: DemoFileNode) => void;
}

const FileTreeItem: React.FC<FileTreeItemProps> = React.memo(
  ({ node, files, depth, expandedFolders, selectedFileId, onToggleFolder, onSelectFile }) => {
    const isFolder = node.type === "folder";
    const isOpen = expandedFolders.has(node.id);
    const isSelected = node.id === selectedFileId;
    const children = files.filter((f) => f.parentId === node.id);

    return (
      <div>
        <button
          onClick={() => (isFolder ? onToggleFolder(node.id) : onSelectFile(node))}
          className={`
            flex items-center gap-1.5 w-full text-left py-[5px] pr-2 rounded-md text-[12.5px] transition-colors group
            ${isSelected ? "bg-[#1e293b] text-white" : "text-[#b0b0b0] hover:bg-[#1a1a1a] hover:text-white"}
          `}
          style={{ paddingLeft: `${8 + depth * 14}px` }}
        >
          {isFolder && (
            <svg
              width="10"
              height="10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className={`transition-transform shrink-0 ${isOpen ? "rotate-90" : ""}`}
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          )}
          {!isFolder && <span className="w-[10px]" />}
          {isFolder ? <FolderIcon open={isOpen} /> : <FileIcon fileType={node.fileType} />}
          <span className="truncate font-medium">{node.name}</span>
        </button>
        {isFolder && isOpen && (
          <div>
            {children.map((child) => (
              <FileTreeItem
                key={child.id}
                node={child}
                files={files}
                depth={depth + 1}
                expandedFolders={expandedFolders}
                selectedFileId={selectedFileId}
                onToggleFolder={onToggleFolder}
                onSelectFile={onSelectFile}
              />
            ))}
          </div>
        )}
      </div>
    );
  }
);
FileTreeItem.displayName = "FileTreeItem";

interface FileTreeSidebarProps {
  files: DemoFileNode[];
  selectedFileId: string | null;
  onSelectFile: (file: DemoFileNode) => void;
  isOpen: boolean;
  onToggle: () => void;
}

function FileTreeSidebar({ files, selectedFileId, onSelectFile, isOpen, onToggle }: FileTreeSidebarProps) {
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [searchTerm, setSearchTerm] = useState("");

  // Auto-expand root folders on mount
  useEffect(() => {
    const roots = files.filter((f) => f.parentId === null && f.type === "folder");
    setExpandedFolders(new Set(roots.map((r) => r.id)));
  }, [files]);

  const toggleFolder = useCallback((id: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const rootNodes = useMemo(
    () => files.filter((f) => f.parentId === null).sort((a, b) => a.sortOrder - b.sortOrder),
    [files]
  );

  const filteredFiles = useMemo(() => {
    if (!searchTerm.trim()) return null;
    return files.filter(
      (f) => f.type === "file" && f.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [files, searchTerm]);

  if (!isOpen) return null;

  return (
    <div className="h-full flex flex-col bg-[#0a0a0a] border-r border-[#1a1a1a] w-[260px] shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-3 border-b border-[#1a1a1a]">
        <div className="flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.5">
            <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
          </svg>
          <span className="text-[12px] font-semibold text-white tracking-tight">Project Files</span>
        </div>
        <button
          onClick={onToggle}
          className="w-6 h-6 flex items-center justify-center rounded text-[#666] hover:text-white hover:bg-[#1a1a1a] transition-colors"
          title="Close file browser"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="11 17 6 12 11 7" />
            <polyline points="18 17 13 12 18 7" />
          </svg>
        </button>
      </div>

      {/* Search */}
      <div className="px-2 py-2">
        <div className="relative">
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#666"
            strokeWidth="2"
            className="absolute left-2.5 top-1/2 -translate-y-1/2"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search files..."
            className="w-full bg-[#111] border border-[#222] rounded-lg pl-8 pr-3 py-1.5 text-[12px] text-white placeholder-[#555] outline-none focus:border-[#444] transition-colors"
          />
        </div>
      </div>

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto px-1 pb-4 scrollbar-thin">
        {filteredFiles ? (
          <div className="space-y-0.5">
            {filteredFiles.map((file) => (
              <button
                key={file.id}
                onClick={() => onSelectFile(file)}
                className={`flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-md text-[12px] transition-colors ${
                  file.id === selectedFileId
                    ? "bg-[#1e293b] text-white"
                    : "text-[#b0b0b0] hover:bg-[#1a1a1a] hover:text-white"
                }`}
              >
                <FileIcon fileType={file.fileType} />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
            {filteredFiles.length === 0 && (
              <p className="text-[11px] text-[#555] px-3 py-4 text-center">No files found</p>
            )}
          </div>
        ) : (
          rootNodes.map((node) => (
            <FileTreeItem
              key={node.id}
              node={node}
              files={files}
              depth={0}
              expandedFolders={expandedFolders}
              selectedFileId={selectedFileId}
              onToggleFolder={toggleFolder}
              onSelectFile={onSelectFile}
            />
          ))
        )}
      </div>

      {/* Footer */}
      <div className="px-3 py-2 border-t border-[#1a1a1a]">
        <p className="text-[10px] text-[#555]">
          {files.filter((f) => f.type === "file").length} files · {files.filter((f) => f.type === "folder").length} folders
        </p>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// COLLAPSIBLE MD BAR (Claude-style, inside chat messages)
// ═══════════════════════════════════════════════════════════════════════

interface CollapsibleMDBarProps {
  bar: CollapsibleBar;
  onOpen: (fileId: string) => void;
}

function CollapsibleMDBar({ bar, onOpen }: CollapsibleMDBarProps) {
  return (
    <button
      onClick={() => onOpen(bar.fileId)}
      className="group w-full flex items-center gap-3 my-3 px-4 py-3 bg-[#0d0d0d] border border-[#222] rounded-xl hover:border-[#444] hover:bg-[#111] transition-all text-left"
    >
      <span className="text-lg shrink-0">{bar.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-semibold text-white group-hover:text-white truncate">{bar.label}</div>
        <div className="text-[11.5px] text-[#888] truncate mt-0.5">{bar.summary}</div>
      </div>
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#666"
        strokeWidth="2"
        className="shrink-0 group-hover:stroke-white transition-colors"
      >
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </button>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// CHAT MESSAGE (reuses Helixar design exactly)
// ═══════════════════════════════════════════════════════════════════════

interface DemoChatMessageProps {
  message: DemoChatMessage;
  onOpenFile: (fileId: string) => void;
}

const DemoChatMessageComponent: React.FC<DemoChatMessageProps> = React.memo(({ message, onOpenFile }) => {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex w-full ${isUser ? "justify-end mb-8" : "justify-start mb-8"} last:mb-24 animate-in fade-in slide-in-from-bottom-2 duration-300`}
    >
      {/* Assistant Avatar */}
      {!isUser && (
        <div className="shrink-0 w-8 h-8 mr-4 flex items-center justify-center">
          <Image src="/helixar-logo.png?v=2" alt="Helixar" width={32} height={32} className="rounded-lg" />
        </div>
      )}

      {/* Message Bubble */}
      <div
        className={`relative max-w-full text-[15.5px] leading-relaxed font-normal ${
          isUser
            ? "bg-[#101010] text-white px-5 py-3.5 rounded-[20px] shadow-sm max-w-[85%] ml-auto border border-white/10"
            : "text-gray-200 pl-0 flex-1"
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap font-sans">{message.content}</p>
        ) : (
          <div className="w-full">
            <div className="prose prose-invert max-w-none prose-p:text-gray-300 prose-p:leading-relaxed prose-headings:text-white prose-headings:font-semibold prose-strong:text-white [&>*:last-child]:!mb-0">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <div className="mt-4 mb-4 rounded-xl overflow-hidden border border-white/10 bg-[#050505]">
                        <div className="flex justify-between items-center px-4 py-2 bg-[#0A0A0A]/50 border-b border-white/5">
                          <span className="text-[12px] text-gray-400 font-mono tracking-wide lowercase">{match[1]}</span>
                        </div>
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{ margin: 0, padding: "1rem", background: "transparent", fontSize: "13px" }}
                          {...props}
                        >
                          {String(children).replace(/\n$/, "")}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code className="bg-[#1A1A1A] px-1.5 py-0.5 rounded text-gray-200 font-mono text-[13px]" {...props}>
                        {children}
                      </code>
                    );
                  },
                  h1: ({ children }: any) => <h1 className="text-2xl font-bold text-white mb-3 mt-6 tracking-tight">{children}</h1>,
                  h2: ({ children }: any) => <h2 className="text-xl font-semibold text-white mb-3 mt-6 tracking-tight">{children}</h2>,
                  h3: ({ children }: any) => <h3 className="text-[17px] font-semibold text-white mb-3 mt-6">{children}</h3>,
                  ul: ({ children }: any) => <ul className="list-disc pl-5 mb-4 space-y-1.5 marker:text-gray-600 text-gray-300">{children}</ul>,
                  ol: ({ children }: any) => <ol className="list-decimal pl-5 mb-4 space-y-1.5 marker:text-gray-600 text-gray-300">{children}</ol>,
                  strong: ({ children }: any) => <strong className="font-semibold text-white">{children}</strong>,
                  em: ({ children }: any) => <em className="italic text-gray-500">{children}</em>,
                  p: ({ children }: any) => <p className="mb-3 last:mb-0 leading-7 text-[#E0E0E0]">{children}</p>,
                  hr: () => <hr className="my-6 border-0 h-px bg-gradient-to-r from-transparent via-neutral-700 to-transparent" />,
                  table: ({ children }: any) => (
                    <div className="my-6 w-full overflow-x-auto">
                      <table className="w-full text-left text-[14px] text-[#E0E0E0] leading-relaxed">{children}</table>
                    </div>
                  ),
                  thead: ({ children }: any) => <thead className="text-gray-200 font-semibold uppercase text-[11px] tracking-wider border-b border-white/20">{children}</thead>,
                  tbody: ({ children }: any) => <tbody className="divide-y divide-white/5">{children}</tbody>,
                  tr: ({ children }: any) => <tr className="hover:bg-white/[0.02] transition-colors">{children}</tr>,
                  th: ({ children }: any) => <th className="px-3 py-3 font-semibold text-left">{children}</th>,
                  td: ({ children }: any) => <td className="px-3 py-3 text-gray-400">{children}</td>,
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>

            {/* Collapsible MD Bars */}
            {message.collapsibleBars && message.collapsibleBars.length > 0 && (
              <div className="mt-3">
                {message.collapsibleBars.map((bar) => (
                  <CollapsibleMDBar key={bar.id} bar={bar} onOpen={onOpenFile} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
DemoChatMessageComponent.displayName = "DemoChatMessage";

// ═══════════════════════════════════════════════════════════════════════
// RIGHT PANEL — MD / Asset Viewer
// ═══════════════════════════════════════════════════════════════════════

interface RightPanelProps {
  file: DemoFileNode | null;
  isLoading: boolean;
  onClose: () => void;
}

function RightPanel({ file, isLoading, onClose }: RightPanelProps) {
  if (!file && !isLoading) return null;

  // Determine if we should use a canvas renderer
  const canvasType = file?.canvasType;
  const hasCanvas = canvasType && file?.content;

  // Parse canvas data
  let canvasData: any = null;
  if (hasCanvas && canvasType !== 'report') {
    try { canvasData = JSON.parse(file.content!); } catch { canvasData = null; }
  }

  return (
    <div className="h-full flex flex-col bg-[#0a0a0a] border-l border-[#1a1a1a] w-[460px] shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1a1a1a] shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {file && <FileIcon fileType={file.fileType} />}
          <span className="text-[13px] font-semibold text-white truncate">{file?.name || "Loading..."}</span>
          {canvasType && (
            <span className="text-[9px] text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded-full font-medium shrink-0 uppercase tracking-wider">
              Canvas
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-lg text-[#666] hover:text-white hover:bg-[#1a1a1a] transition-colors shrink-0"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 py-4 scrollbar-thin">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <div className="w-5 h-5 border-2 border-[#333] border-t-white rounded-full animate-spin" />
          </div>
        ) : hasCanvas ? (
          /* ── CANVAS RENDERER ── */
          <CanvasRenderer
            canvasType={canvasType}
            data={canvasType === 'report' ? file.content! : canvasData}
            rawContent={file.content!}
            fileName={file.name}
          />
        ) : file?.content ? (
          /* ── FALLBACK: Raw MD/JSON/text rendering ── */
          file.fileType === "md" ? (
            <div className="prose prose-invert max-w-none prose-p:text-gray-300 prose-headings:text-white prose-strong:text-white text-[14px]">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ node, inline, className, children, ...props }: any) {
                    const match = /language-(\w+)/.exec(className || "");
                    return !inline && match ? (
                      <div className="my-4 rounded-lg overflow-hidden border border-white/10 bg-[#050505]">
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                          customStyle={{ margin: 0, padding: "0.75rem", background: "transparent", fontSize: "12px" }}
                          {...props}
                        >
                          {String(children).replace(/\n$/, "")}
                        </SyntaxHighlighter>
                      </div>
                    ) : (
                      <code className="bg-[#1A1A1A] px-1 py-0.5 rounded text-gray-200 font-mono text-[12px]" {...props}>
                        {children}
                      </code>
                    );
                  },
                  h1: ({ children }: any) => <h1 className="text-xl font-bold text-white mb-2 mt-5">{children}</h1>,
                  h2: ({ children }: any) => <h2 className="text-lg font-semibold text-white mb-2 mt-5">{children}</h2>,
                  h3: ({ children }: any) => <h3 className="text-[15px] font-semibold text-white mb-2 mt-4">{children}</h3>,
                  p: ({ children }: any) => <p className="mb-2 leading-6 text-[#d0d0d0] text-[13.5px]">{children}</p>,
                  ul: ({ children }: any) => <ul className="list-disc pl-4 mb-3 space-y-1 text-[#d0d0d0] text-[13.5px]">{children}</ul>,
                  ol: ({ children }: any) => <ol className="list-decimal pl-4 mb-3 space-y-1 text-[#d0d0d0] text-[13.5px]">{children}</ol>,
                  strong: ({ children }: any) => <strong className="font-semibold text-white">{children}</strong>,
                  hr: () => <hr className="my-4 border-0 h-px bg-[#222]" />,
                  img: ({ src, alt }: any) => (
                    <div className="my-3 rounded-lg overflow-hidden border border-[#222]">
                      <img src={src} alt={alt || ""} className="w-full h-auto" />
                    </div>
                  ),
                  a: ({ href, children }: any) => (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline">
                      {children}
                    </a>
                  ),
                  table: ({ children }: any) => (
                    <div className="my-4 overflow-x-auto">
                      <table className="w-full text-[13px] text-[#d0d0d0]">{children}</table>
                    </div>
                  ),
                  thead: ({ children }: any) => <thead className="text-gray-300 font-semibold uppercase text-[10px] tracking-wider border-b border-white/15">{children}</thead>,
                  tbody: ({ children }: any) => <tbody className="divide-y divide-white/5">{children}</tbody>,
                  th: ({ children }: any) => <th className="px-2 py-2 text-left">{children}</th>,
                  td: ({ children }: any) => <td className="px-2 py-2 text-gray-400">{children}</td>,
                }}
              >
                {file.content}
              </ReactMarkdown>
            </div>
          ) : file.fileType === "json" ? (
            <pre className="text-[12px] text-[#d0d0d0] font-mono bg-[#050505] border border-[#1a1a1a] rounded-lg p-4 overflow-x-auto whitespace-pre-wrap">
              {(() => {
                try {
                  return JSON.stringify(JSON.parse(file.content), null, 2);
                } catch {
                  return file.content;
                }
              })()}
            </pre>
          ) : (
            <pre className="text-[13px] text-[#d0d0d0] whitespace-pre-wrap">{file.content}</pre>
          )
        ) : (
          <div className="text-center py-12">
            <p className="text-[13px] text-[#555]">No content available for this file.</p>
            {file?.fileType === "mp4" && (
              <p className="text-[11px] text-[#444] mt-2">Video files are stored as references only.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// CHAT TABS (top of chat panel)
// ═══════════════════════════════════════════════════════════════════════

interface ChatTabsProps {
  chats: DemoChat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
}

function ChatTabs({ chats, activeChatId, onSelectChat }: ChatTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <div className="flex items-center border-b border-[#1a1a1a] bg-[#050505] shrink-0">
      <div ref={scrollRef} className="flex items-center overflow-x-auto no-scrollbar">
        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`
              flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-medium whitespace-nowrap transition-colors border-b-2 shrink-0
              ${
                chat.id === activeChatId
                  ? "text-white border-white bg-black/30"
                  : "text-[#666] border-transparent hover:text-[#999] hover:bg-[#0a0a0a]"
              }
            `}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {chat.name}
          </button>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// LOADING SKELETON
// ═══════════════════════════════════════════════════════════════════════

function LoadingSkeleton() {
  return (
    <div className="flex-1 flex items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-10 h-10 border-2 border-[#333] border-t-white rounded-full animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-[14px] text-white font-medium">Loading demo data</p>
          <p className="text-[12px] text-[#666] mt-1">First load fetches from database, then cached locally</p>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════
// MAIN DEMO PAGE
// ═══════════════════════════════════════════════════════════════════════

export default function DemoProjectPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();

  // Data state
  const [files, setFiles] = useState<DemoFileNode[]>([]);
  const [chats, setChats] = useState<DemoChat[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // UI state
  const [mainSidebarOpen, setMainSidebarOpen] = useState(true);
  const [fileSidebarOpen, setFileSidebarOpen] = useState(true);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null);
  const [rightPanelFile, setRightPanelFile] = useState<DemoFileNode | null>(null);
  const [isFileLoading, setIsFileLoading] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>("appearance");

  const chatScrollRef = useRef<HTMLDivElement>(null);

  // ─── Load Data ──────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setIsLoading(true);
        const [filesData, chatsData] = await Promise.all([getDemoFiles(), getDemoChats()]);
        if (cancelled) return;
        setFiles(filesData);
        setChats(chatsData);
        if (chatsData.length > 0) {
          setActiveChatId(chatsData[0].id);
        }
      } catch (err: any) {
        if (!cancelled) {
          console.error("Failed to load demo data:", err);
          setLoadError(err.message || "Failed to load demo data");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Active chat messages ──────────────────────────────────────────
  const activeChat = useMemo(() => chats.find((c) => c.id === activeChatId), [chats, activeChatId]);

  // Scroll to bottom when chat changes
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [activeChatId]);

  // ─── Open file in right panel ──────────────────────────────────────
  const openFileInPanel = useCallback(
    async (fileId: string) => {
      if (!fileId) return;
      setIsFileLoading(true);
      setSelectedFileId(fileId);

      // Get the file listing entry (has canvasType)
      const listingEntry = files.find((f) => f.id === fileId);

      // Check if we already have content in loaded files
      if (listingEntry?.content) {
        setRightPanelFile(listingEntry);
        setIsFileLoading(false);
        return;
      }

      // Fetch content from API/cache
      const file = await getDemoFileContent(fileId);
      if (file) {
        // Merge canvasType from listing into the fetched file
        const merged: DemoFileNode = {
          ...(file as DemoFileNode),
          canvasType: (file as DemoFileNode).canvasType || listingEntry?.canvasType,
        };
        setRightPanelFile(merged);
        // Update local files state with content
        setFiles((prev) => prev.map((f) => (f.id === fileId ? { ...f, content: file.content } : f)));
      }
      setIsFileLoading(false);
    },
    [files]
  );

  // ─── File tree file selection ──────────────────────────────────────
  const handleFileTreeSelect = useCallback(
    (file: DemoFileNode) => {
      if (file.type === "file") {
        openFileInPanel(file.id);
      }
    },
    [openFileInPanel]
  );

  // ─── Close right panel ────────────────────────────────────────────
  const closeRightPanel = useCallback(() => {
    setRightPanelFile(null);
    setSelectedFileId(null);
    setIsFileLoading(false);
  }, []);

  // ─── Loading / Error ───────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="flex h-screen bg-black text-[#E3E3E3] overflow-hidden">
        <aside className={`relative h-full transition-all duration-300 shrink-0 border-r border-[#1a1a1a] ${mainSidebarOpen ? "w-[260px]" : "w-[68px]"}`}>
          <HelixarSidebar
            chatHistory={[]} currentId={null} onSelect={() => {}} onNewChat={() => router.push("/chat")}
            onToggleSidebar={() => setMainSidebarOpen(!mainSidebarOpen)} isCollapsed={!mainSidebarOpen}
            onDelete={() => {}} onRename={() => {}} onOpenDashboard={() => router.push("/dashboard")}
            onOpenProjects={() => router.push("/projects")} onOpenHistory={() => router.push("/dashboard/history")}
            onOpenSettings={(section: any) => { setSettingsSection(section || "appearance"); setIsSettingsOpen(true); }}
            onOpenVoice={() => {}} onLogout={logout} tier={user?.tier} onUpgrade={() => router.push("/pricing")}
            userName={user?.name} userEmail={user?.email}
          />
        </aside>
        <LoadingSkeleton />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex h-screen bg-black text-white items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-[18px] font-semibold mb-2">Failed to load demo</p>
          <p className="text-[13px] text-[#888] mb-4">{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-white text-black rounded-lg text-sm font-medium hover:bg-gray-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // ─── Main Layout ───────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-black text-[#E3E3E3] overflow-hidden">
      {/* 1. Main Sidebar (HelixarSidebar) */}
      <aside
        className={`relative h-full transition-all duration-300 shrink-0 border-r border-[#1a1a1a] ${
          mainSidebarOpen ? "w-[260px]" : "w-[68px]"
        }`}
      >
        <HelixarSidebar
          chatHistory={[]} currentId={null} onSelect={() => {}} onNewChat={() => router.push("/chat")}
          onToggleSidebar={() => setMainSidebarOpen(!mainSidebarOpen)} isCollapsed={!mainSidebarOpen}
          onDelete={() => {}} onRename={() => {}} onOpenDashboard={() => router.push("/dashboard")}
          onOpenProjects={() => router.push("/projects")} onOpenHistory={() => router.push("/dashboard/history")}
          onOpenSettings={(section: any) => { setSettingsSection(section || "appearance"); setIsSettingsOpen(true); }}
          onOpenVoice={() => {}} onLogout={logout} tier={user?.tier} onUpgrade={() => router.push("/pricing")}
          userName={user?.name} userEmail={user?.email}
        />
      </aside>

      {/* 2. File Tree Sidebar (inner, collapsible) */}
      <FileTreeSidebar
        files={files}
        selectedFileId={selectedFileId}
        onSelectFile={handleFileTreeSelect}
        isOpen={fileSidebarOpen}
        onToggle={() => setFileSidebarOpen(!fileSidebarOpen)}
      />

      {/* File sidebar toggle when closed */}
      {!fileSidebarOpen && (
        <button
          onClick={() => setFileSidebarOpen(true)}
          className="h-full w-10 flex items-center justify-center bg-[#050505] border-r border-[#1a1a1a] text-[#666] hover:text-white hover:bg-[#0a0a0a] transition-colors shrink-0"
          title="Open file browser"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
          </svg>
        </button>
      )}

      {/* 3. Chat Panel (center) */}
      <div className="flex-1 flex flex-col min-w-0 bg-black">
        {/* Chat Tabs */}
        <ChatTabs chats={chats} activeChatId={activeChatId} onSelectChat={setActiveChatId} />

        {/* Chat Messages */}
        <div ref={chatScrollRef} className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-3xl mx-auto">
            {activeChat?.messages.map((msg) => (
              <DemoChatMessageComponent key={msg.id} message={msg} onOpenFile={openFileInPanel} />
            ))}
            {(!activeChat || activeChat.messages.length === 0) && (
              <div className="flex items-center justify-center h-64 text-[#555] text-sm">
                Select a chat tab to view the conversation
              </div>
            )}
          </div>
        </div>

        {/* Chat Input (non-interactive, for display) */}
        <div className="shrink-0 px-4 pb-4">
          <div className="max-w-3xl mx-auto">
            <div className="relative flex items-center w-full bg-[#101010] border border-white/10 rounded-[26px] shadow-lg">
              <button className="pl-4 pr-3 py-3 text-[#777]">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                </svg>
              </button>
              <input
                type="text"
                placeholder="Ask Helixar about this project..."
                className="flex-1 bg-transparent border-none text-[16px] py-4 px-0 text-white placeholder-[#555] font-normal outline-none"
                disabled
              />
              <div className="flex items-center gap-2 pr-2.5">
                <div className="w-9 h-9 flex items-center justify-center rounded-full bg-[#1e1e1e] text-[#555]">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="text-center mt-3">
              <p className="text-[11px] text-[#444] font-medium tracking-wide">Demo mode — conversations are non-interactive</p>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Right Panel — MD/Asset Viewer */}
      <RightPanel file={rightPanelFile} isLoading={isFileLoading} onClose={closeRightPanel} />

      {/* Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} initialSection={settingsSection} />
      )}
    </div>
  );
}
