"use client";
import React, { useId } from "react";
import { cn } from "@/lib/utils";

interface SparklesProps {
  id?: string;
  className?: string;
  background?: string;
  minSize?: number;
  maxSize?: number;
  particleDensity?: number;
  particleColor?: string;
}

export const SparklesCore = (props: SparklesProps) => {
  const {
    id,
    className,
    background = "transparent",
    minSize = 0.4,
    maxSize = 1,
    particleDensity = 1200,
    particleColor = "#FFF",
  } = props;
  const generateId = useId();
  return (
    <div className={cn("h-full w-full", className)}>
      <svg
        className="h-full w-full"
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g clipPath={`url(#clip0_${id || generateId})`}>
          <g filter={`url(#filter0_f_${id || generateId})`}>
            <circle cx="100" cy="100" r="50" fill={particleColor} fillOpacity="0.6"/>
            <circle cx="200" cy="200" r="30" fill={particleColor} fillOpacity="0.8"/>
            <circle cx="300" cy="150" r="40" fill={particleColor} fillOpacity="0.4"/>
            <circle cx="150" cy="300" r="25" fill={particleColor} fillOpacity="0.7"/>
            <circle cx="350" cy="50" r="35" fill={particleColor} fillOpacity="0.5"/>
          </g>
        </g>
        <defs>
          <filter
            id={`filter0_f_${id || generateId}`}
            x="0"
            y="0"
            width="400"
            height="400"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feFlood floodOpacity="0" result="BackgroundImageFix" />
            <feBlend
              mode="normal"
              in="SourceGraphic"
              in2="BackgroundImageFix"
              result="shape"
            />
            <feGaussianBlur
              stdDeviation="10"
              result="effect1_foregroundBlur_${id || generateId}"
            />
          </filter>
          <clipPath id={`clip0_${id || generateId}`}>
            <rect width="400" height="400" fill="white" />
          </clipPath>
        </defs>
      </svg>
    </div>
  );
};

export const Sparkles = ({ children, ...props }: SparklesProps & { children: React.ReactNode }) => {
  return (
    <div className="relative">
      <div className="absolute inset-0">
        <SparklesCore {...props} />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  );
};