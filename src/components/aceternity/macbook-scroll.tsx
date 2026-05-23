"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export const MacbookScroll = ({
  src,
  showGradient,
  title,
  badge,
}: {
  src?: string;
  showGradient?: boolean;
  title?: string | React.ReactNode;
  badge?: React.ReactNode;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (window && window.innerWidth < 768) {
      setIsMobile(true);
    }
  }, []);

  const scaleX = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5],
    [1.2, isMobile ? 1 : 1.5, isMobile ? 1 : 1.5]
  );
  const scaleY = useTransform(
    scrollYProgress,
    [0, 0.25, 0.5],
    [0.6, isMobile ? 1 : 1.5, isMobile ? 1 : 1.5]
  );
  const translate = useTransform(scrollYProgress, [0, 0.5, 1], [0, 0, 1500]);
  const rotate = useTransform(scrollYProgress, [0.1, 0.12, 0.25, 0.5], [-28, -28, 0, 0]);
  const textTransform = useTransform(scrollYProgress, [0, 0.2, 0.5], [0, 100, 100]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.15, 0.5], [1, 0, 0]);

  return (
    <div
      ref={ref}
      className="min-h-[200vh] flex flex-col items-center py-0 md:py-80 justify-start flex-shrink-0 [perspective:800px] transform md:scale-100  scale-[0.35] sm:scale-50"
    >
      <motion.div
        style={{
          rotateX: rotate,
          translateY: translate,
          scaleX: scaleX,
          scaleY: scaleY,
        }}
        className="max-w-5xl -mt-12 mx-auto h-[30rem] md:h-[40rem] w-full p-2 md:p-6 bg-[#010101] rounded-[30px] shadow-2xl"
      >
        <div className="h-full w-full overflow-hidden rounded-2xl bg-gray-100 dark:bg-zinc-900 md:rounded-2xl md:p-4">
          {src ? (
            <img
              src={src}
              alt="MacBook"
              draggable={false}
              className="h-full w-full object-cover object-left-top rounded-lg"
            />
          ) : null}
        </div>
      </motion.div>
      <motion.div
        style={{
          translateY: textTransform,
          opacity: textOpacity,
        }}
        className="flex flex-col items-center justify-center mt-20"
      >
        {badge && <div className="mb-10">{badge}</div>}
        {title && <div className="text-center">{title}</div>}
      </motion.div>
    </div>
  );
};
