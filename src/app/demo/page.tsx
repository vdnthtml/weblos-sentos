"use client";

import dynamic from "next/dynamic";
import React from "react";

// Lazy load the heavy demo component for faster initial page load
const DemoProjectView = dynamic(() => import("./DemoProjectView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen bg-black text-white items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-10 h-10 border-2 border-[#333] border-t-white rounded-full animate-spin" />
        </div>
        <div className="text-center">
          <p className="text-[14px] text-white font-medium">Loading demo project...</p>
          <p className="text-[12px] text-[#666] mt-1">First load may take a moment</p>
        </div>
      </div>
    </div>
  ),
});

export default function DemoPage() {
  return <DemoProjectView />;
}
