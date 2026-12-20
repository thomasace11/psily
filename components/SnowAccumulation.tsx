"use client";

import { useEffect, useRef } from "react";

export default function SnowAccumulation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Snow pile points - irregular bottom edge
    const snowPoints: Array<{ x: number; y: number; h: number }> = [];
    const pointCount = Math.floor(width / 15);

    for (let i = 0; i <= pointCount; i++) {
      const x = (i / pointCount) * width;
      // Irregular height: thin layer with bumps and dips
      const baseHeight = 12 + Math.sin(i * 0.7) * 6 + Math.cos(i * 1.3) * 4;
      const randomBump = Math.random() * 5;
      snowPoints.push({
        x,
        y: height - baseHeight - randomBump,
        h: baseHeight + randomBump,
      });
    }

    // Gentle sway animation for the snow surface
    let time = 0;

    const draw = () => {
      time += 0.01;

      ctx.clearRect(0, 0, width, height);

      // Snow color - slightly off-white with subtle blue tint
      const gradient = ctx.createLinearGradient(0, height - 40, 0, height);
      gradient.addColorStop(0, "rgba(240, 248, 255, 0.95)");
      gradient.addColorStop(1, "rgba(220, 230, 240, 0.9)");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(0, height);

      // Draw irregular snow surface
      for (let i = 0; i < snowPoints.length; i++) {
        const p = snowPoints[i];
        const swayY = p.y + Math.sin(time + i * 0.5) * 0.5;
        if (i === 0) {
          ctx.lineTo(p.x, swayY);
        } else {
          const prev = snowPoints[i - 1];
          const cpX = (prev.x + p.x) / 2;
          const cpY = (prev.y + swayY) / 2;
          ctx.quadraticCurveTo(
            prev.x,
            prev.y + Math.sin(time + (i - 1) * 0.5) * 0.5,
            cpX,
            cpY,
          );
        }
      }

      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Add subtle shadow under snow for depth
      const shadowGradient = ctx.createLinearGradient(
        0,
        height - 20,
        0,
        height,
      );
      shadowGradient.addColorStop(0, "rgba(0, 0, 0, 0.08)");
      shadowGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = shadowGradient;
      ctx.beginPath();
      ctx.moveTo(0, height - 20);
      for (let i = 0; i < snowPoints.length; i++) {
        const p = snowPoints[i];
        const swayY = p.y + Math.sin(time + i * 0.5) * 0.5;
        if (i === 0) ctx.lineTo(p.x, swayY);
        else {
          const prev = snowPoints[i - 1];
          const cpX = (prev.x + p.x) / 2;
          const cpY = (prev.y + swayY) / 2;
          ctx.quadraticCurveTo(
            prev.x,
            prev.y + Math.sin(time + (i - 1) * 0.5) * 0.5,
            cpX,
            cpY,
          );
        }
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 35,
      }}
      aria-hidden="true"
    />
  );
}
