"use client";

import { DitherShader } from "@/components/ui/dither-shader";
import { cn } from "@/lib/utils";

const pricingDitherSource =
  "data:image/svg+xml,%3Csvg viewBox='0 0 1600 1200' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3CradialGradient id='a' cx='28%25' cy='18%25' r='52%25'%3E%3Cstop offset='0%25' stop-color='%23ff5e2c' stop-opacity='0.65'/%3E%3Cstop offset='48%25' stop-color='%23f9f9f8' stop-opacity='0.95'/%3E%3Cstop offset='100%25' stop-color='%23ffffff'/%3E%3C/radialGradient%3E%3CradialGradient id='b' cx='78%25' cy='64%25' r='48%25'%3E%3Cstop offset='0%25' stop-color='%23111110' stop-opacity='0.32'/%3E%3Cstop offset='52%25' stop-color='%23ebebea' stop-opacity='0.7'/%3E%3Cstop offset='100%25' stop-color='%23ffffff' stop-opacity='0'/%3E%3C/radialGradient%3E%3ClinearGradient id='c' x1='0%25' x2='100%25' y1='0%25' y2='100%25'%3E%3Cstop offset='0%25' stop-color='%23ffffff'/%3E%3Cstop offset='50%25' stop-color='%23f3f3f2'/%3E%3Cstop offset='100%25' stop-color='%23ffffff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1600' height='1200' fill='url(%23c)'/%3E%3Crect width='1600' height='1200' fill='url(%23a)'/%3E%3Crect width='1600' height='1200' fill='url(%23b)'/%3E%3C/svg%3E";

type DitherShaderDemoProps = {
  className?: string;
};

export default function DitherShaderDemo({ className }: DitherShaderDemoProps) {
  return (
    <div className={cn("pointer-events-none", className)} aria-hidden="true">
      <DitherShader
        src={pricingDitherSource}
        gridSize={3}
        ditherMode="bayer"
        colorMode="original"
        invert={false}
        animated={false}
        animationSpeed={0.006}
        primaryColor="#111110"
        secondaryColor="#F9F9F8"
        threshold={0.42}
        brightness={-0.08}
        contrast={1.25}
        backgroundColor="#FFFFFF"
        className="h-full w-full"
      />
    </div>
  );
}
