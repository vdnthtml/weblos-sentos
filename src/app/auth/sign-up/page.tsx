"use client";
import React from "react";
import { SignupFormDemo } from "@/components/aceternity/signup-form";

export default function SignUpPage() {
  return (
    <div className="h-screen w-full relative flex items-center overflow-hidden">
      {/* Full-screen stretched background image (cropped 10% from left) */}
      <div
        className="absolute inset-0 w-full h-full"
        style={{
          backgroundImage: "url('/main-auth-background.png')",
          backgroundSize: 'cover',
          backgroundPosition: '10% center',
          backgroundRepeat: 'no-repeat'
        }}
      />

      {/* Previous background image layer on top */}
      <div
        className="absolute inset-0 w-full h-full bg-no-repeat"
        style={{
          backgroundImage: "url('/auth-background.png')",
          backgroundSize: 'auto 100%',
          backgroundPosition: 'calc(100% - 3rem) calc(50% + 2rem)',
          clipPath: 'inset(3rem 3rem 3rem 3rem round 3rem)'
        }}
      />


      {/* Content */}
      <div className="relative z-10 ml-[15%]">
        <SignupFormDemo isLogin={false} />
      </div>
    </div>
  );
}
