"use client";
import { useState, useEffect, useRef } from "react";
import { MessageSquare, Search, Plus, Trash2, Edit2, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { apiClient } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

interface Conversation {
  conversationId: string;
  title: string;
  createdAt: number;
  lastActivity: number;
  messageCount: number;
}

interface ChatHistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectConversation: (conversationId: string) => void;
  currentConversationId?: string;
}

export function ChatHistorySidebar({
  isOpen,
  onClose,
  onSelectConversation,
  currentConversationId,
}: ChatHistorySidebarProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const { isAuthenticated } = useAuth();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Load conversations
  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadConversations();
    }
  }, [isOpen, isAuthenticated]);

  // Filter conversations
  useEffect(() => {
    if (search.trim()) {
      const filtered = conversations.filter((conv) =>
        conv.title.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredConversations(filtered);
    } else {
      setFilteredConversations(conversations);
    }
  }, [search, conversations]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.getConversations(50, 0);
      if (response.success && response.conversations) {
        setConversations(response.conversations);
      }
    } catch (error) {
      console.error("Failed to load conversations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const createNewConversation = async () => {
    // Don't create conversation here - it will be created when user sends first message
    // Just close the sidebar so user can start chatting
    onClose();
  };

  const deleteConversation = async (conversationId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Delete this conversation?")) return;

    try {
      await apiClient.deleteConversation(conversationId);
      setConversations((prev) => prev.filter((c) => c.conversationId !== conversationId));
    } catch (error) {
      console.error("Failed to delete conversation:", error);
    }
  };

  const startEdit = (conversationId: string, title: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(conversationId);
    setEditTitle(title);
  };

  const saveEdit = async (conversationId: string) => {
    if (!editTitle.trim()) return;

    try {
      // TODO: Add update endpoint to backend
      setConversations((prev) =>
        prev.map((c) => (c.conversationId === conversationId ? { ...c, title: editTitle } : c))
      );
      setEditingId(null);
    } catch (error) {
      console.error("Failed to update conversation:", error);
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);

    if (hours < 24) return "Today";
    if (hours < 48) return "Yesterday";
    if (hours < 168) return `${Math.floor(hours / 24)} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: -320, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -320, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-screen w-[320px] border-r border-white/10 shadow-2xl z-50 flex flex-col"
            style={{ backgroundColor: '#262626' }}
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-bold text-white">Chat History</h2>
                <button
                  onClick={createNewConversation}
                  className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center hover:scale-105 transition-transform"
                  title="Start new chat"
                >
                  <Plus size={18} className="text-white" />
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search conversations..."
                  className="w-full bg-white/5 text-white rounded-lg pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 border border-white/10"
                />
              </div>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
              {isLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-32 text-gray-500">
                  <MessageSquare size={32} className="mb-2 opacity-50" />
                  <p className="text-sm">No conversations yet</p>
                  <p className="text-xs mt-1">Start chatting to create one!</p>
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {filteredConversations.map((conv) => (
                    <motion.div
                      key={conv.conversationId}
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`group relative p-3 rounded-lg cursor-pointer transition-all ${currentConversationId === conv.conversationId
                          ? "bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30"
                          : "hover:bg-white/5 border border-transparent"
                        }`}
                      onClick={() => {
                        onSelectConversation(conv.conversationId);
                        onClose();
                      }}
                    >
                      {editingId === conv.conversationId ? (
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && saveEdit(conv.conversationId)}
                            className="flex-1 bg-white/10 text-white text-sm rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                            autoFocus
                          />
                          <button
                            onClick={() => saveEdit(conv.conversationId)}
                            className="text-green-500 hover:text-green-400"
                          >
                            <Check size={16} />
                          </button>
                          <button onClick={cancelEdit} className="text-red-500 hover:text-red-400">
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-sm font-medium truncate">{conv.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <p className="text-gray-400 text-xs">{formatDate(conv.lastActivity)}</p>
                                <span className="text-gray-600 text-xs">•</span>
                                <p className="text-gray-400 text-xs">{conv.messageCount} messages</p>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => startEdit(conv.conversationId, conv.title, e)}
                                className="text-gray-400 hover:text-blue-400 p-1"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={(e) => deleteConversation(conv.conversationId, e)}
                                className="text-gray-400 hover:text-red-400 p-1"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </>
                      )}
                    </motion.div>
                  ))}

                  {/* Load more trigger */}
                  <div ref={loadMoreRef} className="h-4" />
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-3 border-t border-white/10">
              <p className="text-gray-500 text-xs text-center">
                {filteredConversations.length} conversation{filteredConversations.length !== 1 ? "s" : ""}
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}






