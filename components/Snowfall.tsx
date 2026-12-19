"use client";

import { useEffect, useRef } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  // Natural movement properties
  swayAmplitude: number;
  swayFrequency: number;
  swayPhase: number;
  drift: number;
  // Depth layer: 0 = distant, 1 = medium, 2 = foreground
  layer: number;
}

interface WindState {
  direction: number; // -1 to 1
  strength: number; // 0 to 1
  gustTimer: number;
  gustDuration: number;
  gustStrength: number;
}

export default function Snowfall() {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const snowflakesRef = useRef<Snowflake[]>([]);
  const windRef = useRef<WindState>({
    direction: 0,
    strength: 0.3,
    gustTimer: 0,
    gustDuration: 0,
    gustStrength: 0,
  });
  const lastTimeRef = useRef<number>(0);
  const fadeStartRef = useRef<number>(0);
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const prefersReducedMotionRef = useRef(false);
  const isVisibleRef = useRef(false);
  const dprRef = useRef(1);

  // Initialize snowflakes with natural variation
  const initSnowflakes = (width: number, height: number) => {
    // 3 depth layers with different counts
    const layerCounts = [
      Math.floor((width * height) / 12000), // distant - more numerous, tiny
      Math.floor((width * height) / 25000), // medium
      Math.floor((width * height) / 45000), // foreground - fewer, larger
    ];
    // Cap total particles for performance
    const total = Math.min(
      layerCounts[0] + layerCounts[1] + layerCounts[2],
      240,
    );

    const flakes: Snowflake[] = [];
    let created = 0;

    for (let layer = 0; layer < 3 && created < total; layer++) {
      const count = Math.min(layerCounts[layer], total - created);

      for (let i = 0; i < count; i++) {
        // Layer properties
        let radius: number;
        let baseSpeedY: number;
        let opacity: number;
        let swayAmplitude: number;
        let swayFrequency: number;

        if (layer === 0) {
          // Distant - tiny, slow, many
          radius = Math.random() * 0.6 + 0.4; // 0.4-1.0px
          baseSpeedY = Math.random() * 0.3 + 0.15; // 0.15-0.45
          radius = Math.random() * 0.7 + 0.5; // 0.5-1.2px
          baseSpeedY = Math.random() * 0.2 + 0.1; // 0.1-0.3
          opacity = Math.random() * 0.25 + 0.2; // 0.2-0.45
          swayAmplitude = Math.random() * 8 + 4; // 4-12px sway
          swayFrequency = Math.random() * 0.0008 + 0.0004; // Slow sway
        } else if (layer === 1) {
          // Medium - visible, natural speed
          radius = Math.random() * 0.8 + 1.0; // 1.0-1.8px
          baseSpeedY = Math.random() * 0.5 + 0.4; // 0.4-0.9
          radius = Math.random() * 1.4 + 1.2; // 1.2-2.6px
          baseSpeedY = Math.random() * 0.35 + 0.25; // 0.25-0.6
          opacity = Math.random() * 0.3 + 0.45; // 0.45-0.75
          swayAmplitude = Math.random() * 15 + 8; // 8-23px sway
          swayFrequency = Math.random() * 0.0012 + 0.0006; // Medium sway
        } else {
          // Foreground - larger, faster, fewer
          radius = Math.random() * 1.2 + 1.8; // 1.8-3.0px
          baseSpeedY = Math.random() * 0.6 + 0.7; // 0.7-1.3
          // Foreground - larger, faster, fewer (with occasional extra-large flakes)
          radius =
            Math.random() < 0.2
              ? Math.random() * 2.5 + 5.5 // 5.5-8.0px
              : Math.random() * 2.2 + 2.2; // 2.2-4.4px
          baseSpeedY = Math.random() * 0.4 + 0.45; // 0.45-0.85
          opacity = Math.random() * 0.25 + 0.65; // 0.65-0.9
          swayAmplitude = Math.random() * 25 + 15; // 15-40px sway
          swayFrequency = Math.random() * 0.0018 + 0.0008; // Faster sway
        }

        // Each flake gets unique movement characteristics
        const initialX = Math.random() * width;
        const initialY = Math.random() * height;

        flakes.push({
          x: initialX,
          y: initialY,
          radius,
          speedY: baseSpeedY,
          speedX: (Math.random() - 0.5) * 0.15, // Base drift
          opacity,
          swayAmplitude,
          swayFrequency,
          swayPhase: Math.random() * Math.PI * 2,
          drift: (Math.random() - 0.5) * 0.08, // Persistent drift tendency
          layer,
        });
        created++;
      }
    }

    snowflakesRef.current = flakes;
  };

  // Wind system - creates natural varying wind with gusts
  const updateWind = (dt: number) => {
    const wind = windRef.current;

    // Update gust timer
    if (wind.gustDuration > 0) {
      wind.gustDuration -= dt;
      if (wind.gustDuration <= 0) {
        wind.gustStrength = 0;
      }
    } else {
      // Random chance to start a new gust
      wind.gustTimer -= dt;
      if (wind.gustTimer <= 0) {
        if (Math.random() < 0.0008 * dt) {
          // ~every 10-30 seconds
          wind.gustDuration = Math.random() * 2000 + 1500; // 1.5-3.5s gust
          wind.gustStrength = Math.random() * 0.6 + 0.3; // 0.3-0.9
          wind.gustTimer = Math.random() * 15000 + 10000; // Next gust in 10-25s
        } else {
          wind.gustTimer = Math.random() * 2000 + 1000; // Check again soon
        }
      }
    }

    // Slowly change base wind direction
    wind.direction += (Math.random() - 0.5) * 0.00005 * dt;
    wind.direction = Math.max(-1, Math.min(1, wind.direction));

    // Slowly vary base strength
    wind.strength += (Math.random() - 0.5) * 0.00003 * dt;
    wind.strength = Math.max(0.15, Math.min(0.6, wind.strength));
  };

  // Handle resize - debounced, no React state
  useEffect(() => {
    let resizeTimeout: ReturnType<typeof setTimeout>;

    const updateDimensions = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      dimensionsRef.current = { width, height };

      // Cap DPR at 1.5 for performance
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dprRef.current = dpr;

      for (const canvas of [bgCanvasRef.current, fgCanvasRef.current]) {
        if (canvas) {
          canvas.width = width * dpr;
          canvas.height = height * dpr;
          canvas.style.width = `${width}px`;
          canvas.style.height = `${height}px`;

          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          }
        }
      }

      initSnowflakes(width, height);
    };

    const debouncedResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(updateDimensions, 100);
    };

    updateDimensions();
    window.addEventListener("resize", debouncedResize);
    return () => {
      window.removeEventListener("resize", debouncedResize);
      clearTimeout(resizeTimeout);
    };
  }, []);

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotionRef.current = mediaQuery.matches;

    const handler = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
    };
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  // Visibility API - pause when tab hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      isVisibleRef.current = !document.hidden;
    };

    isVisibleRef.current = !document.hidden;
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Fade in - start after brief delay
  useEffect(() => {
    const timer = setTimeout(() => {
      isVisibleRef.current = true;
      fadeStartRef.current = performance.now();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Main animation loop - optimized for performance
  useEffect(() => {
    if (prefersReducedMotionRef.current) return;

    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;

    const bgCtx = bgCanvas.getContext("2d");
    const fgCtx = fgCanvas.getContext("2d");
    if (!bgCtx || !fgCtx) return;

    const snowflakes = snowflakesRef.current;
    const { width, height } = dimensionsRef.current;
    const dpr = dprRef.current;

    // Target ~30 FPS for smooth scrolling
    const frameInterval = 1000 / 30;
    let lastFrameTime = 0;

    const animate = (currentTime: number) => {
      // Frame rate limiting
      if (currentTime - lastFrameTime < frameInterval) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      lastFrameTime = currentTime;

      // Pause if tab hidden or not faded in yet
      if (!isVisibleRef.current) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      // Delta time in ms
      const dt = currentTime - lastTimeRef.current;
      lastTimeRef.current = currentTime;
      // Clamp dt to prevent huge jumps (e.g., tab wake)
      const clampedDt = Math.min(dt, 50);

      // Fade in progress (1.5 seconds)
      const fadeElapsed = currentTime - fadeStartRef.current;
      const fadeProgress = Math.min(fadeElapsed / 1500, 1);
      const fadeFactor = 1 - Math.pow(1 - fadeProgress, 3);

      // Update wind
      updateWind(clampedDt);
      const wind = windRef.current;
      const effectiveWind =
        wind.direction * wind.strength +
        wind.gustStrength * (wind.gustDuration > 0 ? 1 : 0);

      // Clear canvases - single operation each
      bgCtx.clearRect(0, 0, width, height);
      fgCtx.clearRect(0, 0, width, height);

      // Draw all snowflakes - batch by layer for efficiency
      // Distant & medium go to background canvas; foreground goes to high z-index canvas
      for (let layer = 0; layer < 3; layer++) {
        const targetCtx = layer === 2 ? fgCtx : bgCtx;
        for (const flake of snowflakes) {
          if (flake.layer !== layer) continue;

          // Vertical movement with delta time
          flake.y += flake.speedY * (clampedDt / 16.67);

          // Natural horizontal movement:
          // 1. Persistent drift tendency
          // 2. Wind influence (stronger on larger flakes)
          // 3. Unique sine wave sway per flake
          flake.swayPhase += flake.swayFrequency * clampedDt;
          const sway = Math.sin(flake.swayPhase) * flake.swayAmplitude;

          // Wind affects all flakes, more on foreground
          const windInfluence = effectiveWind * (flake.layer + 1) * 0.8;

          flake.x +=
            flake.drift * (clampedDt / 16.67) +
            windInfluence * (clampedDt / 16.67) +
            (sway -
              Math.sin(flake.swayPhase - flake.swayFrequency * clampedDt) *
                flake.swayAmplitude);

          // Reset when leaving viewport bottom
          if (flake.y > height + flake.radius) {
            flake.y = -flake.radius;
            flake.x = Math.random() * width;
            // Reset sway phase for variety
            flake.swayPhase = Math.random() * Math.PI * 2;
          }

          // Horizontal wrap-around with margin
          const margin = flake.radius + 20;
          if (flake.x > width + margin) {
            flake.x = -margin;
          } else if (flake.x < -margin) {
            flake.x = width + margin;
          }

          // Draw - no expensive filters, no beginPath per flake (batch later)
          const currentOpacity = flake.opacity * fadeFactor;
          if (currentOpacity > 0.02) {
            targetCtx.globalAlpha = currentOpacity;
            targetCtx.fillStyle = "#ffffff";
            targetCtx.beginPath();
            targetCtx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            targetCtx.fill();
          }
        }
      }

      bgCtx.globalAlpha = 1;
      fgCtx.globalAlpha = 1;

      animationRef.current = requestAnimationFrame(animate);
    };

    lastTimeRef.current = performance.now();
    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, []); // Empty deps - all mutable state in refs

  if (prefersReducedMotionRef.current) {
    return null;
  }

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 0,
        }}
        aria-hidden="true"
      />
      <canvas
        ref={fgCanvasRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 9999,
        }}
        aria-hidden="true"
      />
    </>
  );
}
