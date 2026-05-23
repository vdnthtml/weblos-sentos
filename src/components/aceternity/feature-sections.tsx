"use client";
import { cn } from "@/lib/utils";
import React from "react";
import { CardContainer, CardBody, CardItem } from "./3d-card";

export const FeaturesSectionDemo = () => {
  const features = [
    {
      title: "Instant Scene Detection",
      description: "",
      skeleton: <SkeletonOne />,
      className:
        "col-span-1 lg:col-span-4 border-b lg:border-r dark:border-neutral-800",
    },
    {
      title: "Transcription of Video",
      description: "",
      skeleton: <SkeletonTwo />,
      className: "border-b col-span-1 lg:col-span-2 dark:border-neutral-800",
    },
    {
      title: "Atmosphere and Impact of the Video",
      description: "",
      skeleton: <SkeletonThree />,
      className:
        "col-span-1 lg:col-span-3 lg:border-r dark:border-neutral-800",
    },
    {
      title: "Visual and Talking Persons Detection",
      description: "",
      skeleton: <SkeletonFour />,
      className: "col-span-1 lg:col-span-3 border-b lg:border-none",
    },
  ];
  return (
    <div className="relative z-20 py-8 lg:py-20 max-w-7xl mx-auto">
      <div className="px-8">
        <h4 className="text-4xl lg:text-6xl lg:leading-tight max-w-5xl mx-auto text-center tracking-tight font-medium text-black dark:text-white">
          Everything you need to understand your videos
        </h4>


      </div>

      <div className="relative ">
        <div className="grid grid-cols-1 lg:grid-cols-6 mt-12 xl:border rounded-md dark:border-neutral-800">
          {features.map((feature) => (
            <FeatureCard key={feature.title} className={feature.className}>
              <FeatureTitle>{feature.title}</FeatureTitle>
              <FeatureDescription>{feature.description}</FeatureDescription>
              <div className=" h-full w-full">{feature.skeleton}</div>
            </FeatureCard>
          ))}
        </div>
      </div>
    </div>
  );
};

const FeatureCard = ({
  children,
  className,
}: {
  children?: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={cn(`p-4 sm:p-8 relative overflow-hidden`, className)}>
      {children}
    </div>
  );
};

const FeatureTitle = ({ children }: { children?: React.ReactNode }) => {
  return (
    <p className=" max-w-5xl mx-auto text-left tracking-tight text-black dark:text-white text-xl md:text-2xl md:leading-snug">
      {children}
    </p>
  );
};

const FeatureDescription = ({ children }: { children?: React.ReactNode }) => {
  return (
    <p
      className={cn(
        "text-sm md:text-base  max-w-4xl text-left mx-auto",
        "text-neutral-500 text-center font-normal dark:text-neutral-300",
        "text-left max-w-sm mx-0 md:text-sm my-2"
      )}
    >
      {children}
    </p>
  );
};

export const SkeletonOne = () => {
  return (
    <CardContainer className="inter-var w-full h-full">
      <CardBody className="bg-white dark:bg-neutral-900 relative group/card dark:hover:shadow-2xl dark:hover:shadow-emerald-500/[0.1] border-black/[0.1] dark:border-white/[0.2] w-full h-auto rounded-xl p-6 border">
        <CardItem translateZ="100" className="w-full">
          <img 
            src="/scene-analysis-feature.png" 
            alt="Scene Analysis Feature" 
            className="h-full w-full object-contain rounded-xl group-hover/card:shadow-xl"
          />
        </CardItem>
      </CardBody>
    </CardContainer>
  );
};

export const SkeletonThree = () => {
  return (
    <div className="relative flex gap-10  h-full group/image">
      <div className="w-full  mx-auto bg-transparent dark:bg-transparent group h-full">
        <div className="flex flex-1 w-full h-full flex-col space-y-2  relative">
          <div className="h-full w-full rounded-sm bg-gray-100 dark:bg-neutral-800" />
        </div>
      </div>
    </div>
  );
};

export const SkeletonTwo = () => {
  return (
    <CardContainer className="inter-var w-full h-full">
      <CardBody className="bg-white dark:bg-neutral-900 relative group/card dark:hover:shadow-2xl dark:hover:shadow-emerald-500/[0.1] border-black/[0.1] dark:border-white/[0.2] w-full h-auto rounded-xl p-6 border">
        <CardItem translateZ="100" className="w-full">
          <img 
            src="/transcription-feature.png" 
            alt="Transcription Feature" 
            className="h-full w-full object-contain rounded-xl group-hover/card:shadow-xl"
          />
        </CardItem>
      </CardBody>
    </CardContainer>
  );
};

export const SkeletonFour = () => {
  return (
    <div className="h-60 md:h-60  flex flex-col items-center relative bg-transparent dark:bg-transparent mt-10">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 opacity-20 blur-3xl" />
      <div className="relative z-10 flex flex-col items-center justify-center h-full">
        <div className="text-6xl">🔒</div>
        <p className="text-neutral-500 dark:text-neutral-300 mt-4 text-center">
          AWS-Powered Security
        </p>
      </div>
    </div>
  );
};
