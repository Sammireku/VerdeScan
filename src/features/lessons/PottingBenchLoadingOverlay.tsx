// Editorial Potting Bench Loading Screen matching the attached reference:
// Terracotta cutaway pot on a wooden potting bench with potting mix particles dropping in to fill,
// paired with an olive-green progress bar and "PREPARING THE GARDEN" caption.
import React from 'react';
import { motion } from 'motion/react';

export interface PottingBenchLoadingOverlayProps {
  /** Progress from 0 to 100 controlling both the bar fill and soil level inside the pot */
  progress: number;
  /** Optional subtitle text (defaults to "PREPARING THE GARDEN") */
  subtitle?: string;
}

interface SoilParticle {
  id: number;
  xStart: number;
  xEnd: number;
  r: number;
  color: string;
  duration: number;
  delay: number;
}

// Deterministic mix of dark potting soil crumbs & pale perlite specks falling in a soft stream
const SOIL_PARTICLES: SoilParticle[] = [
  { id: 0, xStart: 109, xEnd: 106, r: 2.6, color: '#5A3D26', duration: 0.95, delay: 0.0 },
  { id: 1, xStart: 114, xEnd: 112, r: 1.9, color: '#8C6847', duration: 0.88, delay: 0.14 },
  { id: 2, xStart: 112, xEnd: 115, r: 2.3, color: '#4B311E', duration: 1.02, delay: 0.28 },
  { id: 3, xStart: 108, xEnd: 103, r: 1.5, color: '#D8C7AE', duration: 0.92, delay: 0.42 },
  { id: 4, xStart: 116, xEnd: 111, r: 2.4, color: '#5E4028', duration: 0.98, delay: 0.56 },
  { id: 5, xStart: 111, xEnd: 108, r: 1.8, color: '#6E4B30', duration: 0.86, delay: 0.7 },
  { id: 6, xStart: 115, xEnd: 117, r: 2.1, color: '#4A311D', duration: 1.0, delay: 0.84 },
  { id: 7, xStart: 110, xEnd: 109, r: 1.4, color: '#E8DCC6', duration: 0.94, delay: 0.36 },
  { id: 8, xStart: 113, xEnd: 107, r: 2.0, color: '#61432A', duration: 0.9, delay: 0.62 },
  { id: 9, xStart: 107, xEnd: 113, r: 1.6, color: '#9C7856', duration: 1.04, delay: 0.18 },
];

// Static perlite specks & humus flecks embedded in the rising soil mass
const SOIL_SPECKS: { cx: number; cy: number; r: number; fill: string }[] = [
  { cx: 88, cy: 116, r: 1.6, fill: '#E8DEC9' },
  { cx: 99, cy: 112, r: 1.2, fill: '#9A704C' },
  { cx: 111, cy: 118, r: 1.9, fill: '#EFE5D1' },
  { cx: 124, cy: 113, r: 1.4, fill: '#8B6241' },
  { cx: 132, cy: 119, r: 1.6, fill: '#E5D8C0' },
  { cx: 93, cy: 124, r: 1.3, fill: '#8A603E' },
  { cx: 105, cy: 126, r: 1.8, fill: '#EFE6D5' },
  { cx: 118, cy: 125, r: 1.3, fill: '#3E2716' },
  { cx: 128, cy: 127, r: 1.7, fill: '#ECE1CC' },
  { cx: 89, cy: 106, r: 1.4, fill: '#8E6645' },
  { cx: 102, cy: 103, r: 1.8, fill: '#F0E7D6' },
  { cx: 116, cy: 106, r: 1.2, fill: '#3D2616' },
  { cx: 127, cy: 102, r: 1.6, fill: '#E8DDC7' },
  { cx: 96, cy: 96, r: 1.5, fill: '#8C6342' },
  { cx: 109, cy: 94, r: 1.7, fill: '#F2E9D8' },
  { cx: 122, cy: 97, r: 1.3, fill: '#8C6543' },
  { cx: 131, cy: 95, r: 1.5, fill: '#E6DAC2' },
  { cx: 91, cy: 86, r: 1.5, fill: '#E8DDC7' },
  { cx: 106, cy: 84, r: 1.4, fill: '#946B49' },
  { cx: 119, cy: 87, r: 1.8, fill: '#EFE5D1' },
  { cx: 129, cy: 85, r: 1.2, fill: '#432A18' },
];

export function PottingBenchLoadingOverlay({
  progress,
  subtitle = 'PREPARING THE GARDEN',
}: PottingBenchLoadingOverlayProps) {
  const clamped = Math.max(0, Math.min(100, progress));
  // Soil cavity runs vertically from y=132 (bottom) up to y=78 (full near rim)
  const cavityBottomY = 132;
  const cavityFullHeight = 52;
  const soilFillHeight = (clamped / 100) * cavityFullHeight;
  const soilTopY = cavityBottomY - soilFillHeight;
  const stopFalling = clamped >= 98;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 0.8, 0.24, 1] }}
      role="status"
      aria-live="polite"
      aria-label={`Preparing lesson, ${Math.round(clamped)} percent loaded`}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6 select-none"
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #FAF6EE 0%, #F4EFE6 55%, #EEE8DC 100%)',
      }}
    >
      {/* Animated Terracotta Pot on Wooden Bench */}
      <div className="w-[216px] h-[168px] flex items-center justify-center">
        <svg viewBox="0 0 220 168" className="w-full h-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="pb-load-bench-top" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E5CAA0" />
              <stop offset="55%" stopColor="#D7B482" />
              <stop offset="100%" stopColor="#C19762" />
            </linearGradient>
            <linearGradient id="pb-load-pot-body" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D97E4D" />
              <stop offset="50%" stopColor="#C96B3B" />
              <stop offset="100%" stopColor="#A95228" />
            </linearGradient>
            <linearGradient id="pb-load-pot-rim" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E08B5B" />
              <stop offset="50%" stopColor="#D07241" />
              <stop offset="100%" stopColor="#B55B2E" />
            </linearGradient>
            <linearGradient id="pb-load-cavity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9A4E29" />
              <stop offset="100%" stopColor="#7C3C1E" />
            </linearGradient>
            <linearGradient id="pb-load-soil" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6D4B30" />
              <stop offset="45%" stopColor="#583B25" />
              <stop offset="100%" stopColor="#3F2817" />
            </linearGradient>
            <clipPath id="pb-load-cavity-clip">
              <path d="M 80 80 L 140 80 L 134 132 Q 110 135 86 132 Z" />
            </clipPath>
          </defs>

          {/* Falling Potting-Mix Particles dropping into the pot */}
          {!stopFalling && (
            <g>
              {SOIL_PARTICLES.map((p) => (
                <motion.circle
                  key={p.id}
                  cx={p.xStart}
                  cy={14}
                  r={p.r}
                  fill={p.color}
                  initial={{ opacity: 0, cx: p.xStart, cy: 10 }}
                  animate={{
                    opacity: [0, 0.95, 0.95, 0],
                    cx: [p.xStart, p.xStart - 2, p.xEnd],
                    cy: [10, 48, Math.max(82, soilTopY + 6)],
                  }}
                  transition={{
                    duration: p.duration,
                    delay: p.delay,
                    repeat: Infinity,
                    ease: 'easeIn',
                  }}
                />
              ))}
            </g>
          )}

          {/* Wooden Bench Legs */}
          <rect x="64" y="143" width="8.5" height="19" rx="3.5" fill="#B68B5B" />
          <rect x="147.5" y="143" width="8.5" height="19" rx="3.5" fill="#B68B5B" />

          {/* Wooden Bench Plank */}
          <ellipse cx="110" cy="147" rx="52" ry="4" fill="#9A764D" opacity="0.2" />
          <rect
            x="45"
            y="136"
            width="130"
            height="11.5"
            rx="5.5"
            fill="url(#pb-load-bench-top)"
          />
          <line
            x1="56"
            y1="141.5"
            x2="164"
            y2="141.5"
            stroke="#C09660"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Contact shadow beneath pot */}
          <ellipse cx="110" cy="136.5" rx="30" ry="3.2" fill="#6F4C2B" opacity="0.32" />

          {/* Terracotta Pot Body */}
          <path
            d="M 75 74 L 145 74 L 138 134 Q 110 138 82 134 Z"
            fill="url(#pb-load-pot-body)"
          />

          {/* Terracotta Rolled Rim */}
          <rect
            x="69"
            y="64"
            width="82"
            height="13.5"
            rx="4"
            fill="url(#pb-load-pot-rim)"
          />
          <line
            x1="74"
            y1="67.5"
            x2="146"
            y2="67.5"
            stroke="#F3B892"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.55"
          />

          {/* Recessed Cutaway Cavity */}
          <path
            d="M 80 80 L 140 80 L 134 132 Q 110 135 86 132 Z"
            fill="url(#pb-load-cavity)"
          />
          {/* Subtle inner rim shadow */}
          <path
            d="M 80 80 L 140 80 L 139.2 86 L 80.8 86 Z"
            fill="#4A210F"
            opacity="0.35"
          />

          {/* Rising Potting Mix Layer clipped cleanly inside the cutaway */}
          <g clipPath="url(#pb-load-cavity-clip)">
            <motion.g
              initial={false}
              animate={{ y: cavityFullHeight - soilFillHeight }}
              transition={{ duration: 0.28, ease: [0.22, 0.8, 0.24, 1] }}
            >
              {/* Wavy organic mound silhouette positioned at full height (y=80) and translated down */}
              <path
                d="M 76 85 Q 92 78 109 84 Q 124 79 144 84 L 144 138 L 76 138 Z"
                fill="url(#pb-load-soil)"
              />
              {/* Soft crest highlight */}
              <path
                d="M 78 85 Q 92 79 109 84.5 Q 124 79.5 142 84"
                fill="none"
                stroke="#8F6745"
                strokeWidth="2.2"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Perlite specks & humus flecks */}
              {SOIL_SPECKS.map((s, idx) => (
                <circle key={idx} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} opacity="0.9" />
              ))}
            </motion.g>
          </g>

          {/* Subtle glossy pot left edge highlight */}
          <path
            d="M 77 79 L 83 130"
            stroke="#F2B893"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.38"
          />
        </svg>
      </div>

      {/* Title, Olive Progress Bar, and Subtitle */}
      <div className="mt-1 flex flex-col items-center gap-3 w-full max-w-[230px]">
        <h2 className="text-[24px] font-bold tracking-tight text-[#2A2F13] leading-none">
          Potting Bench
        </h2>

        <div className="w-full h-[5px] rounded-full bg-[#E1DBCE] overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-[#646A28]"
            initial={false}
            animate={{ width: `${clamped}%` }}
            transition={{ duration: 0.24, ease: [0.22, 0.8, 0.24, 1] }}
          />
        </div>

        <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#7D7968]">
          {subtitle}
        </p>
      </div>
    </motion.div>
  );
}
