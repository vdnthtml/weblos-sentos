"use client";
import { useState, useEffect } from "react";
import { ChatButton } from "./ChatButton";
import { ChatPanel } from "./ChatPanel";
import { useAuth } from "@/contexts/AuthContext";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  // Don't show chat on landing page or auth pages
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      const isAuthPage = path.startsWith('/auth') || path === '/';
      setShowChat(isAuthenticated && !isAuthPage);
    }
  }, [isAuthenticated]);

  if (!showChat) return null;

  return (
    <>
      <ChatButton onClick={() => setIsOpen(true)} />
      <ChatPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}






