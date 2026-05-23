"use client";
import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";

export const TextHoverEffect = ({
  text,
  duration,
}: {
  text: string;
  duration?: number;
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);
  const [maskPosition, setMaskPosition] = useState({ cx: "50%", cy: "50%" });

  useEffect(() => {
    if (svgRef.current && cursor.x !== null && cursor.y !== null) {
      const svgRect = svgRef.current.getBoundingClientRect();
      const cxPercentage = ((cursor.x - svgRect.left) / svgRect.width) * 100;
      const cyPercentage = ((cursor.y - svgRect.top) / svgRect.height) * 100;
      setMaskPosition({
        cx: `${cxPercentage}%`,
        cy: `${cyPercentage}%`,
      });
    }
  }, [cursor]);

  return (
    <svg
      ref={svgRef}
      width="100%"
      height="100%"
      viewBox="0 0 500 80"
      xmlns="http://www.w3.org/2000/svg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={(e) => setCursor({ x: e.clientX, y: e.clientY })}
      className="select-none cursor-pointer"
    >
      <defs>
        {/* Shine gradient that follows mouse */}
        <motion.radialGradient
          id="shineGradient"
          gradientUnits="userSpaceOnUse"
          r="30%"
          animate={maskPosition}
          transition={{ duration: duration ?? 0.1, ease: "easeOut" }}
        >
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="40%" stopColor="#f0f0f0" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.6" />
        </motion.radialGradient>

        {/* Mask for the shine effect */}
        <motion.radialGradient
          id="shineMask"
          gradientUnits="userSpaceOnUse"
          r="25%"
          animate={maskPosition}
          transition={{ duration: duration ?? 0.1, ease: "easeOut" }}
        >
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </motion.radialGradient>
        <mask id="textShineMask">
          <rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="url(#shineMask)"
          />
        </mask>
      </defs>

      {/* Dark stroke for contrast */}
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        className="font-bold fill-none text-5xl"
        stroke="#000000"
        strokeWidth="8"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        {text}
      </text>
      
      {/* Base white text - always visible */}
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        className="font-bold fill-white text-5xl"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif', filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.8))' }}
      >
        {text}
      </text>

      {/* Shine overlay - only visible on hover */}
      <motion.text
        x="50%"
        y="50%"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="url(#shineGradient)"
        mask="url(#textShineMask)"
        className="font-bold text-7xl"
        style={{ 
          fontFamily: 'system-ui, -apple-system, sans-serif',
          filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.5))'
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {text}
      </motion.text>
    </svg>
  );
};