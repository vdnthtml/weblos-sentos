"use client";

import { type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

interface BentoGridProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
  className?: string;
}

interface BentoCardProps extends ComponentPropsWithoutRef<"div"> {
  name: string;
  className?: string;
  background: ReactNode;
  Icon: ElementType;
  description: string;
  href: string;
  cta: string;
}

const BentoGrid = ({ children, className, ...props }: BentoGridProps) => {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[22rem] grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const BentoCard = ({
  name,
  className,
  background,
  Icon,
  description,
  href,
  cta,
  ...props
}: BentoCardProps) => (
  <div
    className={cn(
      "group relative flex flex-col justify-between overflow-hidden rounded-xl bg-white",
      "border border-[var(--color-border)] shadow-[0_0_0_1px_rgba(0,0,0,.02),0_2px_4px_rgba(0,0,0,.04),0_14px_28px_rgba(0,0,0,.05)]",
      "transform-gpu transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_48px_rgba(0,0,0,.08)]",
      className
    )}
    {...props}
  >
    <div className="absolute inset-0">{background}</div>
    <div className="relative z-10 mt-auto p-5 md:p-6">
      <div className="pointer-events-none flex transform-gpu flex-col gap-2 transition-all duration-300 lg:group-hover:-translate-y-9">
        <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-white/80 text-[var(--color-text-primary)] shadow-sm backdrop-blur">
          <Icon className="h-4 w-4 origin-left transform-gpu transition-all duration-300 ease-in-out group-hover:scale-90" />
        </div>
        <h4 className="font-[var(--font-display)] text-[1.25rem] font-medium leading-tight tracking-[-0.02em] text-[var(--color-text-primary)]">
          {name}
        </h4>
        <p className="max-w-xl text-[0.9375rem] leading-[1.65] text-[var(--color-text-secondary)]">
          {description}
        </p>
      </div>

      <div className="pointer-events-none mt-4 flex w-full translate-y-0 transform-gpu flex-row items-center opacity-100 transition-all duration-300 lg:hidden">
        <a
          href={href}
          className="pointer-events-auto inline-flex items-center text-sm font-medium text-[var(--color-text-primary)]"
        >
          {cta}
          <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" />
        </a>
      </div>
    </div>

    <div className="pointer-events-none absolute bottom-0 z-10 hidden w-full translate-y-10 transform-gpu flex-row items-center p-6 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 lg:flex">
      <a
        href={href}
        className="pointer-events-auto inline-flex items-center text-sm font-medium text-[var(--color-text-primary)]"
      >
        {cta}
        <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" />
      </a>
    </div>

    <div className="pointer-events-none absolute inset-0 transform-gpu transition-all duration-300 group-hover:bg-black/[0.03]" />
  </div>
);

export { BentoCard, BentoGrid };
