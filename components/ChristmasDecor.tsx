import type { CSSProperties } from "react";
import styles from "./ChristmasDecor.module.css";
import Image from "next/image";

// Vibrant Christmas color palette
const CHRISTMAS_COLORS = [
  // Warm yellows & golds
  "#fff8c6", "#fff3a0", "#ffe870", "#ffd700", "#ffcc00", "#ffb300",
  // Warm oranges
  "#ffb84d", "#ffa040", "#ff8c00", "#ff7b00",
  // Reds
  "#ff4d5a", "#ff3344", "#e62e3c", "#cc2233", "#ff6b6b",
  // Emerald greens
  "#4cd964", "#32d74b", "#28c840", "#1db938", "#00b33c",
  // Blues
  "#4da6ff", "#3399ff", "#1a8cff", "#007fff", "#0066cc",
  // Cyans
  "#00e5ff", "#00d4ee", "#00c3dd", "#00b2cc", "#00a1bb",
  // Purples
  "#b388ff", "#a077ff", "#8c66ff", "#7855ff", "#6444ff",
  // Pinks
  "#ff88cc", "#ff66b3", "#ff4499", "#ff2280", "#e61e73",
  // Pure whites (cool)
  "#ffffff", "#f0f8ff", "#e8f0ff",
];

// Twinkle animation variants
const TWINKLE_ANIMATIONS = [
  'twinkle',
  'twinkleGentle',
  'twinkleSparkle',
  'twinkleBreathe',
  'twinkleFlicker',
  'twinkleSteady',
] as const;

// Wire strand configuration - each strand is a continuous curved wire with bulbs along it
interface WireStrand {
  id: number;
  xStart: number;
  xEnd: number;
  startY: number;      // Y at top edge where wire starts
  amplitude: number;   // How much the wire droops
  frequency: number;   // How many waves
  phase: number;       // Wave offset
  bulbCount: number;   // Number of bulbs on this strand
  opacity: number;
  strokeWidth: number;
}

// Multiple independently curved strands hanging from top edge
const WIRE_STRANDS: WireStrand[] = [
  // Main upper strand - gentle wave across full width
  { id: 0, xStart: 0, xEnd: 1440, startY: 4, amplitude: 14, frequency: 0.003, phase: 0, bulbCount: 40, opacity: 0.35, strokeWidth: 1.1 },
  // Second strand - lower, more droopy
  { id: 1, xStart: 0, xEnd: 1440, startY: 10, amplitude: 18, frequency: 0.0025, phase: 1.5, bulbCount: 36, opacity: 0.3, strokeWidth: 1.0 },
  // Third strand - varied height, deeper drape
  { id: 2, xStart: 0, xEnd: 1440, startY: 16, amplitude: 22, frequency: 0.004, phase: 3.0, bulbCount: 32, opacity: 0.25, strokeWidth: 0.9 },
  // Fourth strand - left corner cluster
  { id: 3, xStart: 0, xEnd: 320, startY: 6, amplitude: 12, frequency: 0.006, phase: 0.5, bulbCount: 16, opacity: 0.3, strokeWidth: 0.8 },
  // Fifth strand - right corner cluster
  { id: 4, xStart: 1120, xEnd: 1440, startY: 6, amplitude: 12, frequency: 0.006, phase: 3.5, bulbCount: 16, opacity: 0.3, strokeWidth: 0.8 },
  // Sixth strand - middle lower drape
  { id: 5, xStart: 200, xEnd: 1240, startY: 24, amplitude: 16, frequency: 0.003, phase: 2.0, bulbCount: 24, opacity: 0.2, strokeWidth: 0.85 },
  // Seventh strand - subtle upper accent
  { id: 6, xStart: 0, xEnd: 1440, startY: 2, amplitude: 6, frequency: 0.007, phase: 4.5, bulbCount: 26, opacity: 0.25, strokeWidth: 0.7 },
  // Eighth strand - diagonal crossing
  { id: 7, xStart: 0, xEnd: 1440, startY: 8, amplitude: 25, frequency: 0.002, phase: 0.8, bulbCount: 20, opacity: 0.22, strokeWidth: 0.9 },
];

// Generate bulbs positioned along each wire strand
function generateBulbs(): Array<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  duration: string;
  delay: string;
  wireId: number;
  glowIntensity: number;
  bulbType: 'round' | 'teardrop' | 'star';
  animationType: typeof TWINKLE_ANIMATIONS[number];
}> {
  const bulbs: Array<{
    cx: number;
    cy: number;
    r: number;
    color: string;
    duration: string;
    delay: string;
    wireId: number;
    glowIntensity: number;
    bulbType: 'round' | 'teardrop' | 'star';
    animationType: typeof TWINKLE_ANIMATIONS[number];
  }> = [];

  WIRE_STRANDS.forEach((strand) => {
    for (let i = 0; i < strand.bulbCount; i++) {
      // Organic, non-uniform spacing with clustering
      const baseProgress = i / (strand.bulbCount - 1);
      const clusterFactor = Math.sin(baseProgress * Math.PI * 3.7) * 0.15 + 
                           Math.sin(baseProgress * Math.PI * 7.3) * 0.08;
      const progress = Math.max(0, Math.min(1, baseProgress + clusterFactor * (1 / strand.bulbCount)));
      
      const x = strand.xStart + progress * (strand.xEnd - strand.xStart);
      
      // Calculate wire Y at this x position using the same curve formula
      let y = strand.startY;
      y += Math.sin(progress * Math.PI * 2 * strand.frequency * 1440 + strand.phase) * strand.amplitude;
      y += Math.sin(progress * Math.PI * 2 * strand.frequency * 1440 * 2.3 + strand.phase * 1.7) * (strand.amplitude * 0.3);
      y += Math.sin(progress * Math.PI * 2 * strand.frequency * 1440 * 0.5 + strand.phase * 0.7) * (strand.amplitude * 0.15);
      
      // Add small random jitter for organic feel
      const jitterX = (Math.random() - 0.5) * 2;
      const jitterY = (Math.random() - 0.5) * 3;

      // Varied bulb sizes
      const sizeVariation = Math.random();
      let r: number;
      if (sizeVariation < 0.35) r = 2.8 + Math.random() * 1.0;      // Small
      else if (sizeVariation < 0.7) r = 3.8 + Math.random() * 1.2;   // Medium
      else r = 5.0 + Math.random() * 1.8;                            // Large

      // Varied bulb types
      const typeRand = Math.random();
      const bulbType = typeRand < 0.75 ? 'round' : (typeRand < 0.92 ? 'teardrop' : 'star');

      // Pick color with weighted distribution (more warm colors)
      const colorRand = Math.random();
      let color: string;
      if (colorRand < 0.35) {
        color = CHRISTMAS_COLORS[Math.floor(Math.random() * 6)];
      } else if (colorRand < 0.5) {
        color = CHRISTMAS_COLORS[6 + Math.floor(Math.random() * 4)];
      } else if (colorRand < 0.62) {
        color = CHRISTMAS_COLORS[10 + Math.floor(Math.random() * 5)];
      } else if (colorRand < 0.72) {
        color = CHRISTMAS_COLORS[15 + Math.floor(Math.random() * 5)];
      } else if (colorRand < 0.8) {
        color = CHRISTMAS_COLORS[20 + Math.floor(Math.random() * 5)];
      } else if (colorRand < 0.87) {
        color = CHRISTMAS_COLORS[25 + Math.floor(Math.random() * 5)];
      } else if (colorRand < 0.93) {
        color = CHRISTMAS_COLORS[30 + Math.floor(Math.random() * 5)];
      } else if (colorRand < 0.97) {
        color = CHRISTMAS_COLORS[35 + Math.floor(Math.random() * 5)];
      } else {
        color = CHRISTMAS_COLORS[40 + Math.floor(Math.random() * 3)];
      }

      // Varied animation durations (2s - 5s)
      const duration = (2.0 + Math.random() * 3.0).toFixed(1) + 's';
      // Varied delays (0s - 4s)
      const delay = (Math.random() * 4.0).toFixed(1) + 's';
      
      // Glow intensity variation
      const glowIntensity = 0.6 + Math.random() * 0.6;

      // Random animation type
      const animationType = TWINKLE_ANIMATIONS[Math.floor(Math.random() * TWINKLE_ANIMATIONS.length)];

      bulbs.push({
        cx: x + jitterX,
        cy: y + jitterY,
        r,
        color,
        duration,
        delay,
        wireId: strand.id,
        glowIntensity,
        bulbType,
        animationType,
      });
    }
  });

  return bulbs;
}

const BULBS = generateBulbs();

// Generate wire path strings for SVG
function generateWirePaths(): Array<{ d: string; opacity: number; strokeWidth: number }> {
  const paths: Array<{ d: string; opacity: number; strokeWidth: number }> = [];

  WIRE_STRANDS.forEach((strand) => {
    const steps = 60;
    let d = `M${strand.xStart},${strand.startY}`;

    for (let i = 1; i <= steps; i++) {
      const progress = i / steps;
      const x = strand.xStart + progress * (strand.xEnd - strand.xStart);
      let y = strand.startY;
      
      y += Math.sin(progress * Math.PI * 2 * strand.frequency * 1440 + strand.phase) * strand.amplitude;
      y += Math.sin(progress * Math.PI * 2 * strand.frequency * 1440 * 2.3 + strand.phase * 1.7) * (strand.amplitude * 0.3);
      y += Math.sin(progress * Math.PI * 2 * strand.frequency * 1440 * 0.5 + strand.phase * 0.7) * (strand.amplitude * 0.15);

      if (i === 1) {
        d += ` Q${x},${y}`;
      } else if (i === steps) {
        d += ` ${x},${y}`;
      } else {
        d += ` T${x},${y}`;
      }
    }

    paths.push({ d, opacity: strand.opacity, strokeWidth: strand.strokeWidth });
  });

  return paths;
}

const WIRE_PATHS = generateWirePaths();

// Pine sprigs - more organic placement
const PINE_SPRIGS = [
  25, 65, 115, 175, 230, 295, 355, 410, 475, 535, 595, 655, 715, 775, 835, 895, 955, 1015, 1075, 1135, 1195, 1255, 1315, 1375, 1415
];

// Berries - scattered organically
const BERRIES = [
  { cx: 38, cy: 6 }, { cx: 45, cy: 9 }, { cx: 128, cy: 5 }, { cx: 135, cy: 8 },
  { cx: 242, cy: 7 }, { cx: 248, cy: 10 }, { cx: 368, cy: 6 }, { cx: 375, cy: 9 },
  { cx: 492, cy: 5 }, { cx: 498, cy: 8 }, { cx: 612, cy: 7 }, { cx: 618, cy: 10 },
  { cx: 738, cy: 6 }, { cx: 745, cy: 9 }, { cx: 858, cy: 5 }, { cx: 865, cy: 8 },
  { cx: 978, cy: 7 }, { cx: 985, cy: 10 }, { cx: 1098, cy: 6 }, { cx: 1105, cy: 9 },
  { cx: 1218, cy: 5 }, { cx: 1225, cy: 8 }, { cx: 1338, cy: 7 }, { cx: 1345, cy: 10 },
  { cx: 185, cy: 18 }, { cx: 425, cy: 22 }, { cx: 665, cy: 19 }, { cx: 905, cy: 21 },
  { cx: 1145, cy: 18 }, { cx: 1385, cy: 20 },
];

const LEFT_EDGE_DECOR = [
  { rotate: "-2.5deg", offset: "-56px" },
  { rotate: "2.5deg", offset: "-58px" },
  { rotate: "-2deg", offset: "-55px" },
  { rotate: "3deg", offset: "-57px" },
  { rotate: "-2.5deg", offset: "-56px" },
  { rotate: "2deg", offset: "-58px" },
  { rotate: "-3deg", offset: "-57px" },
  { rotate: "2.5deg", offset: "-55px" },
];

const RIGHT_EDGE_DECOR = [
  { rotate: "2.5deg", offset: "-58px" },
  { rotate: "-2.5deg", offset: "-60px" },
  { rotate: "2deg", offset: "-57px" },
  { rotate: "-3deg", offset: "-59px" },
  { rotate: "2.5deg", offset: "-58px" },
  { rotate: "-2deg", offset: "-60px" },
  { rotate: "3deg", offset: "-57px" },
  { rotate: "-2.5deg", offset: "-59px" },
];

export default function ChristmasDecor() {
  return (
    <>
      <div className={styles.decorContainer} aria-hidden="true">
        {/* Top fairy lights - main SVG */}
        <svg
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="w-full h-16 sm:h-20 block"
        >
          <defs>
            {/* Glow filters for different intensities */}
            {BULBS.reduce((acc, bulb, i) => {
              if (i % 8 === 0) {
                const filterId = `glow-${Math.floor(i / 8)}`;
                const stdDev = 3 + bulb.glowIntensity * 4;
                acc.push(
                  <filter key={filterId} id={filterId} x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation={stdDev} result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                );
              }
              return acc;
            }, [] as React.ReactElement[])}
            
            {/* Soft glow filter for wires */}
            <filter id="wireGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Multiple curved wire strands hanging from top edge */}
          {WIRE_PATHS.map((wire, i) => (
            <path
              key={i}
              d={wire.d}
              fill="none"
              stroke="#3d2d26"
              strokeWidth={wire.strokeWidth}
              opacity={wire.opacity}
              filter="url(#wireGlow)"
            />
          ))}

          {/* Pine needle sprigs along top edge */}
          {PINE_SPRIGS.map((x, i) => (
            <g key={i} stroke="#1f3d25" strokeLinecap="round" opacity="0.65">
              <line x1={x} y1="0" x2={x - 8 + Math.random() * 4} y2={8 + Math.random() * 4} strokeWidth={1.2 + Math.random() * 0.6} />
              <line x1={x} y1="0" x2={x - 2 + Math.random() * 3} y2={10 + Math.random() * 3} strokeWidth={1.2 + Math.random() * 0.6} />
              <line x1={x} y1="0" x2={x + 4 + Math.random() * 4} y2={9 + Math.random() * 3} strokeWidth={1.0 + Math.random() * 0.5} />
              <line x1={x} y1="0" x2={x + 10 + Math.random() * 5} y2={6 + Math.random() * 3} strokeWidth={1.0 + Math.random() * 0.4} />
            </g>
          ))}

          {/* Small red berries */}
          {BERRIES.map((b, i) => (
            <circle
              key={i}
              cx={b.cx}
              cy={b.cy}
              r={2.2 + Math.random() * 0.6}
              fill={i % 3 === 0 ? "#b83a48" : (i % 3 === 1 ? "#d44a56" : "#c03e4a")}
              opacity={0.8 + Math.random() * 0.15}
            />
          ))}

          {/* Bright, glowing bulbs - hanging from top edge with straight strings */}
          {BULBS.map((bulb, i) => {
            const filterIndex = Math.floor(i / 8) % Math.ceil(BULBS.length / 8);
            
            // Bulb hangs from top edge (y=0) with a straight string
            // String length varies per bulb - some short (close to top), some longer
            // Bimodal distribution: ~30% short strings, ~70% longer strings
            const isShortString = Math.random() < 0.3;
            const stringLength = isShortString
              ? 2 + Math.random() * 6   // 2-8px - close to top
              : 10 + Math.random() * 30; // 10-40px - longer hanging
            const stringTopY = 0;
            const bulbCenterY = stringTopY + stringLength + bulb.r;
            
            return (
              <g key={i}>
                {/* Straight string hanging from top edge to bulb */}
                <line
                  x1={bulb.cx}
                  y1={stringTopY}
                  x2={bulb.cx}
                  y2={stringTopY + stringLength}
                  stroke="#3d2d26"
                  strokeWidth={0.5 + Math.random() * 0.3}
                  opacity={0.45 + Math.random() * 0.2}
                  strokeLinecap="round"
                />
                
                {/* Small socket where string connects to bulb */}
                <rect
                  x={bulb.cx - 1.5}
                  y={stringTopY + stringLength - 1}
                  width={3}
                  height={3}
                  rx={0.5}
                  fill="#2a2a2a"
                  opacity={0.7}
                />
                
                {/* Bulb with glow - hanging from string */}
                <g
                  className={styles.bulb}
                  style={
                    {
                      color: bulb.color,
                      "--twinkle-duration": bulb.duration,
                      "--twinkle-delay": bulb.delay,
                      "--glow-intensity": bulb.glowIntensity,
                      "--animation-name": bulb.animationType,
                    } as CSSProperties
                  }
                  filter={`url(#glow-${filterIndex})`}
                  transform={`translate(0, ${bulbCenterY - bulb.cy})`}
                >
                  {bulb.bulbType === 'round' && (
                    <>
                      {/* Outer glow ring */}
                      <circle
                        cx={bulb.cx}
                        cy={bulb.cy}
                        r={bulb.r * 1.6}
                        fill={bulb.color}
                        opacity={0.15 * bulb.glowIntensity}
                      />
                      {/* Main bulb */}
                      <circle
                        cx={bulb.cx}
                        cy={bulb.cy}
                        r={bulb.r}
                        fill={bulb.color}
                      />
                      {/* Inner highlight */}
                      <circle
                        cx={bulb.cx - bulb.r * 0.25}
                        cy={bulb.cy - bulb.r * 0.25}
                        r={bulb.r * 0.35}
                        fill="#ffffff"
                        opacity={0.6}
                      />
                      {/* Tiny sparkle */}
                      <circle
                        cx={bulb.cx + bulb.r * 0.3}
                        cy={bulb.cy - bulb.r * 0.3}
                        r={bulb.r * 0.15}
                        fill="#ffffff"
                        opacity={0.9}
                      />
                    </>
                  )}
                  {bulb.bulbType === 'teardrop' && (
                    <>
                      <ellipse
                        cx={bulb.cx}
                        cy={bulb.cy + bulb.r * 0.3}
                        rx={bulb.r * 0.7}
                        ry={bulb.r * 1.3}
                        fill={bulb.color}
                      />
                      <ellipse
                        cx={bulb.cx - bulb.r * 0.15}
                        cy={bulb.cy - bulb.r * 0.2}
                        rx={bulb.r * 0.25}
                        ry={bulb.r * 0.4}
                        fill="#ffffff"
                        opacity={0.5}
                      />
                    </>
                  )}
                  {bulb.bulbType === 'star' && (
                    <g>
                      <polygon
                        points={`${bulb.cx},${bulb.cy - bulb.r} 
                          ${bulb.cx + bulb.r * 0.22},${bulb.cy - bulb.r * 0.3}
                          ${bulb.cx + bulb.r},${bulb.cy - bulb.r * 0.3}
                          ${bulb.cx + bulb.r * 0.36},${bulb.cy + bulb.r * 0.12}
                          ${bulb.cx + bulb.r * 0.55},${bulb.cy + bulb.r}
                          ${bulb.cx},${bulb.cy + bulb.r * 0.4}
                          ${bulb.cx - bulb.r * 0.55},${bulb.cy + bulb.r}
                          ${bulb.cx - bulb.r * 0.36},${bulb.cy + bulb.r * 0.12}
                          ${bulb.cx - bulb.r},${bulb.cy - bulb.r * 0.3}
                          ${bulb.cx - bulb.r * 0.22},${bulb.cy - bulb.r * 0.3}`}
                        fill={bulb.color}
                      />
                      <circle
                        cx={bulb.cx}
                        cy={bulb.cy - bulb.r * 0.1}
                        r={bulb.r * 0.25}
                        fill="#ffffff"
                        opacity={0.7}
                      />
                    </g>
                  )}
                </g>
              </g>
            );
          })}
        </svg>

        {/* Top-left hanging baubles */}
        <svg
          viewBox="0 0 90 100"
          className="absolute top-0 left-2 sm:left-6 w-14 sm:w-20 h-20 sm:h-24 overflow-visible"
        >
          <g
            className={styles.baubleGroup}
            style={
              {
                "--sway-duration": "6.5s",
                "--sway-delay": "0.2s",
              } as CSSProperties
            }
          >
            <line
              x1="24"
              y1="0"
              x2="24"
              y2="46"
              stroke="#8c6d46"
              strokeWidth="0.9"
              opacity="0.65"
            />
            <rect
              x="21.5"
              y="45"
              width="5"
              height="3"
              rx="0.8"
              fill="#c9a96e"
            />
            <circle cx="24" cy="56" r="8" fill="#a83846" opacity="0.88" />
            <circle cx="21.5" cy="53.5" r="2" fill="#fff6e0" opacity="0.35" />
          </g>

          <g
            className={`${styles.baubleGroup} hidden sm:block`}
            style={
              {
                "--sway-duration": "7.4s",
                "--sway-delay": "1.1s",
              } as CSSProperties
            }
          >
            <line
              x1="56"
              y1="0"
              x2="56"
              y2="28"
              stroke="#8c6d46"
              strokeWidth="0.9"
              opacity="0.6"
            />
            <rect
              x="54"
              y="27"
              width="4"
              height="2.5"
              rx="0.8"
              fill="#c9a96e"
            />
            <circle cx="56" cy="36" r="6.5" fill="#d9b978" opacity="0.88" />
            <circle cx="54" cy="34" r="1.6" fill="#ffffff" opacity="0.4" />
          </g>
        </svg>

        {/* Top-right hanging baubles */}
        <svg
          viewBox="0 0 90 100"
          className="absolute top-0 right-2 sm:right-6 w-14 sm:w-20 h-20 sm:h-24 overflow-visible"
        >
          <g
            className={`${styles.baubleGroup} hidden sm:block`}
            style={
              {
                "--sway-duration": "7.0s",
                "--sway-delay": "0.7s",
              } as CSSProperties
            }
          >
            <line
              x1="34"
              y1="0"
              x2="34"
              y2="32"
              stroke="#8c6d46"
              strokeWidth="0.9"
              opacity="0.6"
            />
            <rect
              x="32"
              y="31"
              width="4"
              height="2.5"
              rx="0.8"
              fill="#c9a96e"
            />
            <circle cx="34" cy="40" r="6.5" fill="#4f7752" opacity="0.88" />
            <circle cx="32" cy="38" r="1.6" fill="#ffffff" opacity="0.35" />
          </g>

          <g
            className={styles.baubleGroup}
            style={
              {
                "--sway-duration": "6.2s",
                "--sway-delay": "1.6s",
              } as CSSProperties
            }
          >
            <line
              x1="66"
              y1="0"
              x2="66"
              y2="52"
              stroke="#8c6d46"
              strokeWidth="0.9"
              opacity="0.65"
            />
            <rect
              x="63.5"
              y="51"
              width={5}
              height={3}
              rx={0.8}
              fill="#c9a96e"
            />
            <circle cx="66" cy="62" r={8} fill="#d9b978" opacity="0.9" />
            <circle cx="63.5" cy="59.5" r={2} fill="#ffffff" opacity="0.4" />
          </g>
        </svg>
      </div>

      {/* Left & right edge Christmas greenery/decor */}
      <div
        className="fixed inset-0 pointer-events-none overflow-hidden z-40 select-none"
        aria-hidden="true"
      >
        <div className="absolute top-0 bottom-0 left-0 flex flex-col justify-between m-0 p-0">
          {LEFT_EDGE_DECOR.map((item, i) => (
            <Image
              key={`left-${i}`}
              src="/christmas%20deco%20left.png"
              alt=""
              width={128}
              height={128}
              className="w-20 sm:w-28 md:w-32 h-auto block m-0 p-0 -my-2"
              style={{
                transform: `translateX(${item.offset}) rotate(${item.rotate})`,
              }}
            />
          ))}
        </div>
        <div className="absolute top-0 bottom-0 right-0 flex flex-col justify-between m-0 p-0">
          {RIGHT_EDGE_DECOR.map((item, i) => (
            <Image
              key={`right-${i}`}
              src="/christmas%20deco%20right.png"
              alt=""
              width={128}
              height={128}
              className="w-20 sm:w-28 md:w-32 h-auto block m-0 p-0 -my-2"
              style={{
                transform: `translateX(${item.offset.replace("-", "")}) rotate(${item.rotate})`,
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
