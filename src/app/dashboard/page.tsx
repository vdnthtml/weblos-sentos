"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DeepDiveDashboard from '@/components/social-dashboard/DeepDiveDashboard';
import { HelixarSidebar } from '@/components/chat/HelixarSidebar';
import DnaCard from '@/components/dashboard/DnaCard';
import { useIsMobile } from '@/hooks/useIsMobile';
import { MobileDashboardShell } from '@/components/dashboard/MobileDashboardShell';

export default function DashboardPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [dna, setDna] = useState<any>(null);
  const [connections, setConnections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchDna(), fetchConnections()]);
    setLoading(false);
  };

  // 🐛 Helper: Add auth header for development (cookies don't work across ports)
  const getAuthHeaders = () => {
    const headers: any = { 'Content-Type': 'application/json' };
    const idToken = typeof window !== 'undefined' ? localStorage.getItem('idToken') : null;
    if (idToken) {
      headers['Authorization'] = 'Bearer ' + idToken;
    }
    return headers;
  };

  const fetchConnections = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      const response = await fetch(`${API_URL}/api/personalization/connections`, {
        credentials: 'include',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setConnections(data.connections || []);
      }
    } catch (error) {
      console.log('No connections found yet');
    }
  };

  const fetchDna = async () => {
    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002';
      const response = await fetch(`${API_URL}/api/personalization/dna`, {
        credentials: 'include',
        headers: getAuthHeaders()
      });

      if (response.ok) {
        const data = await response.json();
        setDna(data.dna);
      }
    } catch (error) {
      console.log('No DNA found yet');
    }
  };

  const handleRefreshDna = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/personalization/refresh-social', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setDna(data.dna);
        alert('DNA refreshed successfully!');
      }
    } catch (error) {
      alert('Failed to refresh DNA');
    } finally {
      setLoading(false);
    }
  };

  const handleEditDna = async (updatedDna: any) => {
    try {
      const response = await fetch('/api/personalization/dna', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ dna: updatedDna })
      });

      if (response.ok) {
        setDna(updatedDna);
        alert('DNA updated successfully!');
      }
    } catch (error) {
      alert('Failed to update DNA');
    }
  };

  // Dashboard Content (shared between mobile and desktop)
  const dashboardContent = (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-4 md:space-y-6">
      {/* DNA Card - Always rendered, lazy loads content */}
      <DnaCard 
        dna={dna}
        connections={connections}
        onRefresh={handleRefreshDna}
        onEdit={handleEditDna}
        userName={user?.name || user?.email?.split('@')[0]}
      />
      
      {/* Dashboard Content */}
      <div className="min-h-[400px] md:min-h-[600px]">
        <DeepDiveDashboard isDarkMode={true} />
      </div>
    </div>
  );

  // Mobile Layout
  if (isMobile) {
    return (
      <MobileDashboardShell
        user={user}
        tier={user?.tier}
        onLogout={logout}
        onOpenSettings={() => {}}
      >
        {dashboardContent}
      </MobileDashboardShell>
    );
  }

  // Desktop Layout
  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      {/* Sidebar */}
      <div className={`flex-shrink-0 border-r border-white/10 transition-all duration-300 ${isSidebarCollapsed ? 'w-[68px]' : 'w-[280px]'}`}>
        <HelixarSidebar
          chatHistory={[]}
          currentId={null}
          onSelect={(id) => router.push(`/chat?conversation=${id}`)}
          onNewChat={() => router.push('/chat')}
          onDelete={() => { }}
          onRename={() => { }}
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          isCollapsed={isSidebarCollapsed}
          onOpenDashboard={() => { }} // Already here
          onOpenProjects={() => router.push('/projects')}
          onOpenHistory={() => router.push('/dashboard/history')}
          onOpenSearch={() => { }}
          onOpenSettings={() => { }}
          onOpenVoice={() => { }}
          onLogout={logout}
          onUpgrade={() => router.push('/pricing')}
          tier={user?.tier || 'free'}
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-black">
        {dashboardContent}
      </div>
    </div>
  );
}
