"use client";

import React, { useState, useRef, useEffect, useCallback, lazy, Suspense } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { HelixarSidebar } from "@/components/chat/HelixarSidebar";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useProjectsCache, CachedProject } from "@/stores/projectsCache";

// ─── Lazy-loaded heavy components (only load when needed) ────────────
const SettingsModal = dynamic(
  () => import("@/components/chat/SettingsModal").then((m) => ({ default: m.SettingsModal })),
  { ssr: false }
);

// ─── Types ───────────────────────────────────────────────────────────
interface Project {
  id: string;
  name: string;
  description: string;
  icon: string;
  isExample?: boolean;
  createdAt: string;
  updatedAt: string;
}

type TabType = "my" | "shared" | "examples";
type SettingsSection = "account" | "appearance" | "privacy";

// ─── Vidico Demo Project ───────────────────────────────────────────
const VIDICO_PROJECT: Project = {
  id: "vidico-demo",
  name: "Vidico AI Marketing Pilot",
  description: "Competitive intelligence & campaign strategy for Bambee HR — AI-native marketing demo",
  icon: "vidico",
  isExample: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ─── Icon Components ─────────────────────────────────────────────────
const ProjectIcon = ({ type, size = 20 }: { type: string; size?: number }) => {
  switch (type) {
    case "legal":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
          <path d="M8 7h6" /><path d="M8 11h8" />
        </svg>
      );
    case "briefcase":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      );
    case "document":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case "fitness":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
        </svg>
      );
    case "vidico":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
      );
  }
};

const EmptyStateIcon = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M12 18v-6" /><path d="M9 15h6" />
  </svg>
);

// ─── Create Project Modal (inline, not lazy — it's small) ────────────
interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (project: { name: string; instructions: string; mode: string }) => void;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [instructions, setInstructions] = useState("");
  const [mode, setMode] = useState("auto");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const modes = [
    { value: "auto", label: "Auto", icon: "✦" },
    { value: "think", label: "Think", icon: "🧠" },
    { value: "deepsearch", label: "DeepSearch", icon: "🔍" },
  ];

  useEffect(() => {
    if (!isOpen) { setName(""); setInstructions(""); setMode("auto"); setIsDropdownOpen(false); }
  }, [isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) onClose();
    };
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleDropdownOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setIsDropdownOpen(false);
    };
    if (isDropdownOpen) document.addEventListener("mousedown", handleDropdownOutside);
    return () => document.removeEventListener("mousedown", handleDropdownOutside);
  }, [isDropdownOpen]);

  if (!isOpen) return null;
  const selectedMode = modes.find((m) => m.value === mode) || modes[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div ref={modalRef} className="relative w-full max-w-[640px] mx-4 bg-[#1a1a1a] border border-[#333] rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3 px-6 pt-6 pb-4">
          <div className="w-8 h-8 flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#f97316" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </div>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" className="flex-1 bg-transparent text-white text-lg font-medium placeholder-[#666] outline-none border-none" autoFocus />
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-[#666] hover:text-white hover:bg-[#2a2a2a] transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        <div className="mx-6 h-px bg-[#333]" />

        {/* Instructions */}
        <div className="px-6 pt-5 pb-4">
          <label className="block text-sm font-semibold text-white mb-3">Project Instructions</label>
          <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Add instructions about the tone, style, and persona you want Grok to adopt." className="w-full h-[120px] bg-[#0d0d0d] border border-[#333] rounded-xl px-4 py-3 text-[#ccc] text-sm placeholder-[#555] outline-none resize-none focus:border-[#555] transition-colors" />
        </div>

        {/* Preferred Mode */}
        <div className="px-6 pb-5">
          <label className="block text-sm font-semibold text-white mb-3">Preferred mode</label>
          <div className="relative" ref={dropdownRef}>
            <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} className="w-full flex items-center justify-between px-4 py-3 bg-[#0d0d0d] border border-[#333] rounded-xl text-white text-sm hover:border-[#555] transition-colors">
              <span className="flex items-center gap-2"><span className="text-base">{selectedMode.icon}</span><span>{selectedMode.label}</span></span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#666" strokeWidth="2" className={`transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}><polyline points="6 9 12 15 18 9" /></svg>
            </button>
            {isDropdownOpen && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-[#1a1a1a] border border-[#333] rounded-xl shadow-xl z-10 overflow-hidden">
                {modes.map((m) => (
                  <button key={m.value} onClick={() => { setMode(m.value); setIsDropdownOpen(false); }} className={`w-full flex items-center gap-2 px-4 py-3 text-sm transition-colors ${mode === m.value ? "bg-[#2a2a2a] text-white" : "text-[#ccc] hover:bg-[#222] hover:text-white"}`}>
                    <span className="text-base">{m.icon}</span><span>{m.label}</span>
                    {mode === m.value && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ml-auto"><polyline points="20 6 9 17 4 12" /></svg>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 pb-6">
          <button onClick={onClose} className="px-5 py-2.5 text-sm font-medium text-[#999] hover:text-white transition-colors rounded-lg">Cancel</button>
          <button onClick={() => { if (name.trim()) onCreate({ name: name.trim(), instructions, mode }); }} disabled={!name.trim()} className="px-5 py-2.5 text-sm font-semibold bg-white text-black rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">Next</button>
        </div>
      </div>
    </div>
  );
};

// ─── Main Projects Page ──────────────────────────────────────────────
export default function ProjectsPage() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const isMobile = useIsMobile();

  // Zustand cache — persists across navigations (sessionStorage)
  const {
    myProjects,
    activeTab: cachedTab,
    isHydrated,
    addProject,
    setActiveTab: setCachedTab,
    setHydrated,
  } = useProjectsCache();

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>(cachedTab || "my");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsSection, setSettingsSection] = useState<SettingsSection>("appearance");

  // Sync tab changes to Zustand cache
  const handleTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab);
    setCachedTab(tab);
  }, [setCachedTab]);

  // Mark as hydrated once mounted (for cache-hit detection)
  useEffect(() => {
    if (!isHydrated) setHydrated(true);
  }, [isHydrated, setHydrated]);

  // Sync cached tab on mount
  useEffect(() => {
    if (cachedTab) setActiveTab(cachedTab);
  }, [cachedTab]);

  const handleCreateProject = useCallback((project: { name: string; instructions: string; mode: string }) => {
    const newProject: CachedProject = {
      id: `project-${Date.now()}`,
      name: project.name,
      description: project.instructions || "No description",
      icon: "document",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    addProject(newProject);
    setIsCreateModalOpen(false);
  }, [addProject]);

  const tabs: { key: TabType; label: string }[] = [
    { key: "my", label: "My Projects" },
    { key: "shared", label: "Shared with me" },
    { key: "examples", label: "Examples" },
  ];

  // ─── Render Content ──────────────────────────────────────────────
  const renderContent = () => (
    <div className="flex-1 overflow-y-auto bg-black">
      <div className="max-w-[900px] mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-[28px] font-bold text-white">Projects</h1>
          <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 px-4 py-2.5 bg-transparent border border-[#333] rounded-xl text-white text-sm font-medium hover:bg-[#1a1a1a] hover:border-[#555] transition-all">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
            Create project
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-0 mb-8 border-b border-[#222]">
          {tabs.map((tab) => (
            <button key={tab.key} onClick={() => handleTabChange(tab.key)} className={`px-4 py-3 text-sm font-medium transition-colors relative ${activeTab === tab.key ? "text-white" : "text-[#666] hover:text-[#999]"}`}>
              {tab.label}
              {activeTab === tab.key && <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white rounded-full" />}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "my" && (
          <>
            {myProjects.length === 0 ? (
              <div className="border border-[#222] rounded-2xl p-12 flex flex-col items-center justify-center text-center mb-8">
                <div className="w-12 h-12 flex items-center justify-center mb-4 opacity-60"><EmptyStateIcon /></div>
                <h3 className="text-[15px] font-semibold text-white mb-2">Get started by creating a new project</h3>
                <p className="text-[13px] text-[#666] max-w-[340px] mb-6">Projects help you set common instructions and attach files for conversations.</p>
                <button onClick={() => setIsCreateModalOpen(true)} className="flex items-center gap-2 px-4 py-2.5 bg-transparent border border-[#333] rounded-xl text-white text-sm font-medium hover:bg-[#1a1a1a] hover:border-[#555] transition-all">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                  New project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                {myProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} onClick={() => console.log("Open project:", project.id)} />
                ))}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <ProjectCard
                project={VIDICO_PROJECT}
                onClick={() => router.push("/demo")}
                onMouseEnter={() => router.prefetch("/demo")}
              />
            </div>
          </>
        )}

        {activeTab === "shared" && (
          <div className="border border-[#222] rounded-2xl p-12 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 flex items-center justify-center mb-4 opacity-60">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <h3 className="text-[15px] font-semibold text-white mb-2">No shared projects yet</h3>
            <p className="text-[13px] text-[#666] max-w-[340px]">Projects shared with you by others will appear here.</p>
          </div>
        )}

        {activeTab === "examples" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ProjectCard
              project={VIDICO_PROJECT}
              onClick={() => router.push("/demo")}
              onMouseEnter={() => router.prefetch("/demo")}
            />
          </div>
        )}
      </div>
    </div>
  );

  // ─── Desktop Layout ────────────────────────────────────────────────
  return (
    <div className="flex h-screen bg-black text-[#E3E3E3] overflow-hidden">
      {/* Sidebar */}
      <aside className={`relative h-full transition-all duration-300 ease-in-out shrink-0 border-r border-[#1a1a1a] ${isSidebarOpen ? "w-[260px]" : "w-[68px]"}`}>
        <HelixarSidebar
          chatHistory={[]}
          currentId={null}
          onSelect={() => {}}
          onNewChat={() => router.push("/chat")}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          isCollapsed={!isSidebarOpen}
          onDelete={() => {}}
          onRename={() => {}}
          onOpenDashboard={() => router.push("/dashboard")}
          onOpenProjects={() => {}}
          onOpenHistory={() => router.push("/dashboard/history")}
          onOpenSettings={(section: any) => { setSettingsSection(section || "appearance"); setIsSettingsOpen(true); }}
          onOpenVoice={() => console.log("Voice feature coming soon")}
          onLogout={logout}
          tier={user?.tier}
          onUpgrade={() => router.push("/pricing")}
          userName={user?.name}
          userEmail={user?.email}
        />
      </aside>

      {/* Main Content */}
      {renderContent()}

      {/* Create Project Modal */}
      <CreateProjectModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} onCreate={handleCreateProject} />

      {/* Settings Modal — lazy loaded */}
      {isSettingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} initialSection={settingsSection} />
        </Suspense>
      )}
    </div>
  );
}

// ─── Project Card Component ──────────────────────────────────────────
const ProjectCard: React.FC<{ project: Project; onClick: () => void; onMouseEnter?: () => void }> = React.memo(({ project, onClick, onMouseEnter }) => (
  <button
    onClick={onClick}
    onMouseEnter={onMouseEnter}
    className="group w-full text-left p-5 bg-[#111] border border-[#222] rounded-2xl hover:border-[#333] hover:bg-[#151515] transition-all duration-200"
  >
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <ProjectIcon type={project.icon} size={20} />
        <h3 className="text-[15px] font-semibold text-white group-hover:text-white">{project.name}</h3>
      </div>
      {project.isExample && <span className="text-[11px] text-[#666] font-medium">Example</span>}
    </div>
    <p className="text-[13px] text-[#888] leading-relaxed line-clamp-2">{project.description}</p>
  </button>
));
ProjectCard.displayName = "ProjectCard";
