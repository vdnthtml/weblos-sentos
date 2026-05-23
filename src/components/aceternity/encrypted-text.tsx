"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export const EncryptedText = ({
  text,
  className,
  interval = 50,
}: {
  text: string;
  className?: string;
  interval?: number;
}) => {
  const [displayText, setDisplayText] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);

  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";

  const getRandomChar = () => characters[Math.floor(Math.random() * characters.length)];

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const startAnimation = () => {
      setIsAnimating(true);
      let iteration = 0;
      
      const animate = () => {
        setDisplayText(
          text
            .split("")
            .map((char, index) => {
              if (char === " ") return " ";
              if (index < iteration) {
                return text[index];
              }
              return getRandomChar();
            })
            .join("")
        );
        
        if (iteration < text.length) {
          iteration += 1 / 3;
          timeoutId = setTimeout(animate, interval);
        } else {
          setIsAnimating(false);
        }
      };
      
      animate();
    };

    timeoutId = setTimeout(startAnimation, 100);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [text, interval]);

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {displayText}
    </motion.div>
  );
};
