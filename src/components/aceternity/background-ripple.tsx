"use client";
import React, { useEffect, useRef } from "react";

export const BackgroundRipple = ({
  className,
}: {
  className?: string;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let ripples: Ripple[] = [];

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    class Ripple {
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      speed: number;
      opacity: number;

      constructor(x: number, y: number) {
        this.x = x;
        this.y = y;
        this.radius = 0;
        this.maxRadius = Math.random() * 300 + 200;
        this.speed = Math.random() * 2 + 1;
        this.opacity = 0.5;
      }

      update() {
        this.radius += this.speed;
        this.opacity = 1 - this.radius / this.maxRadius;
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(59, 130, 246, ${this.opacity * 0.5})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.closePath();
      }

      isFinished() {
        return this.radius >= this.maxRadius;
      }
    }

    const createRipple = (x: number, y: number) => {
      ripples.push(new Ripple(x, y));
    };

    // Create random ripples
    const createRandomRipple = () => {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      createRipple(x, y);
    };

    // Create ripples periodically
    const rippleInterval = setInterval(createRandomRipple, 2000);

    const animate = () => {
      if (!ctx || !canvas) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ripples = ripples.filter((ripple) => {
        ripple.update();
        ripple.draw(ctx);
        return !ripple.isFinished();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Create initial ripples
    for (let i = 0; i < 3; i++) {
      setTimeout(createRandomRipple, i * 500);
    }

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationFrameId);
      clearInterval(rippleInterval);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 z-0 ${className}`}
    />
  );
};
