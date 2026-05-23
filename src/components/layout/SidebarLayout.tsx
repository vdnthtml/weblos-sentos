"use client";
import React, { useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/aceternity/sidebar";
import {
  IconArrowLeft,
  IconBrandTabler,
  IconSettings,
  IconUserBolt,
  IconMessage,
  IconHistory,
  IconHome,
  IconUpload,
} from "@tabler/icons-react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export const Logo = () => {
  return (
    <Link
      href="/"
      className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20"
    >
      <Image 
        src="/helixar-logo.png?v=2" 
        alt="Helixar Logo" 
        width={32} 
        height={32} 
        className="flex-shrink-0 rounded"
      />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium text-white whitespace-pre"
      >
        Helixar
      </motion.span>
    </Link>
  );
};

export const LogoIcon = () => {
  return (
    <Link
      href="/"
      className="font-normal flex space-x-2 items-center text-sm text-white py-1 relative z-20"
    >
      <Image 
        src="/helixar-logo.png?v=2" 
        alt="Helixar Logo" 
        width={32} 
        height={32} 
        className="flex-shrink-0 rounded"
      />
    </Link>
  );
};

interface SidebarLayoutProps {
  children: React.ReactNode;
}

export function SidebarLayout({ children }: SidebarLayoutProps) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  // Force dark theme background for entire page
  React.useEffect(() => {
    document.body.style.backgroundColor = '#323232';
    document.documentElement.style.backgroundColor = '#323232';
    return () => {
      document.body.style.backgroundColor = '';
      document.documentElement.style.backgroundColor = '';
    };
  }, []);

  const links = [
    {
      label: "Analysis",
      href: "/analysis",
      icon: (
        <IconUpload className="text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
  {
    label: "Chat",
    href: "/chat",
    icon: (
      <IconMessage className="text-neutral-200 h-5 w-5 flex-shrink-0" />
    ),
  },
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: (
        <IconBrandTabler className="text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "History",
      href: "/dashboard/history",
      icon: (
        <IconHistory className="text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Settings",
      href: "/dashboard/settings",
      icon: (
        <IconSettings className="text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
  ];

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row w-full flex-1 overflow-hidden fixed inset-0",
        "h-screen"
      )}
      style={{ backgroundColor: '#323232' }}
    >
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-2">
              {links.map((link, idx) => (
                <SidebarLink key={idx} link={link} />
              ))}
            </div>
          </div>
          <div>
            {user && (
              <div className="flex flex-col gap-2">
                <SidebarLink
                  link={{
                    label: open ? user.name || user.email : "",
                    href: "#",
                    icon: (
                      <IconUserBolt className="text-neutral-200 h-5 w-5 flex-shrink-0" />
                    ),
                  }}
                />
                <SidebarLink
                  link={{
                    label: "Logout",
                    href: "#",
                    icon: (
                      <IconArrowLeft className="text-neutral-200 h-5 w-5 flex-shrink-0" />
                    ),
                  }}
                  onClick={async (e: React.MouseEvent) => {
                    e.preventDefault();
                    // Clear auth immediately
                    localStorage.clear();
                    sessionStorage.clear();
                    // Call logout (will also call backend)
                    await logout();
                    // Force immediate redirect
                    window.location.href = '/';
                  }}
                />
              </div>
            )}
          </div>
        </SidebarBody>
      </Sidebar>
      <div className="flex flex-1">
        {children}
      </div>
    </div>
  );
}

