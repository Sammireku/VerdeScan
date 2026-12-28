// Interactive Cutaway Pot Cross-Section SVG Diagrams for Planting Lessons & Garden Simulator
import React from 'react';
import type { LessonId } from '../../lib/planting-lessons';

export type SimHealthStatus = 'thriving' | 'risk' | 'failing';

export interface CutawaySimState {
  potType: 'terracotta' | 'clear_slotted' | 'shallow_tray' | 'wide_pot' | 'glass_jar' | 'no_drainage';
  medium: 'potting_mix' | 'garden_soil' | 'orchid_bark' | 'cactus_grit' | 'lavender_grit' | 'water';
  depthOffset: number; // -4 (too shallow/high/upside-down) .. 0 (normal/ideal) .. +4 (deep)
  mulch: 'none' | 'straw' | 'bark' | 'grit';
  watering: 'mist' | 'weekly_soak' | 'base_deep' | 'daily_heavy' | 'rare_dry';
  sunlight: 'shade' | 'bright_indirect' | 'full_sun';
  prepDone: boolean; // plant-specific step (strip leaves, soak roots, callus, trim dead roots, pinch stem, pot feet)
  simulatedDays: number; // 0..30
  healthStatus: SimHealthStatus;
}

export interface PottingCutawayDiagramProps {
  lessonId: LessonId;
  stepIndex?: number; // 0..6 when used inside Planting Lessons
  sim?: CutawaySimState; // when used inside Garden Simulator
  showLabels?: boolean;
}

export function LessonPlantIcon({
  lessonId,
  className = 'w-12 h-12',
}: {
  lessonId: LessonId;
  className?: string;
}) {
  switch (lessonId) {
    case 'tomatoes':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 36 L46 36 L42 56 L22 56 Z" fill="#C46B47" />
          <rect x="15" y="32" width="34" height="6" rx="2" fill="#D47B56" />
          <path d="M32 32 L32 14" stroke="#3D6B35" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 22 Q22 18 19 25 Q26 26 32 24" fill="#548B44" />
          <path d="M32 18 Q42 14 45 21 Q38 22 32 20" fill="#639E51" />
          <circle cx="26" cy="27" r="4.5" fill="#CF3B2B" />
          <circle cx="38" cy="26" r="4" fill="#DC4A39" />
          <path d="M32 14 Q28 8 23 11 Q28 15 32 14" fill="#6BA858" />
          <path d="M32 14 Q36 8 41 11 Q36 15 32 14" fill="#548B44" />
        </svg>
      );
    case 'strawberries':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 40 L50 40 L45 55 L19 55 Z" fill="#C46B47" />
          <rect x="12" y="36" width="40" height="5" rx="2" fill="#D47B56" />
          <path d="M18 36 Q32 31 46 36" fill="#E3C77A" />
          <path d="M32 35 Q24 20 16 26 Q24 30 32 35" fill="#4E853D" />
          <path d="M32 35 Q32 14 39 18 Q36 28 32 35" fill="#619B4C" />
          <path d="M32 35 Q42 22 49 27 Q42 32 32 35" fill="#4E853D" />
          <path d="M22 31 Q18 38 22 42 Q26 38 22 31" fill="#C82D41" />
          <path d="M43 32 Q39 39 43 43 Q47 39 43 32" fill="#D93A4E" />
          <circle cx="29" cy="24" r="2.6" fill="#FFFFFF" />
          <circle cx="29" cy="24" r="1.1" fill="#EAB308" />
        </svg>
      );
    case 'avocado':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="18" y="30" width="28" height="26" rx="4" fill="#DCECF4" stroke="#8EB7C8" strokeWidth="1.5" />
          <rect x="20" y="38" width="24" height="16" rx="2" fill="#9BD0E6" opacity="0.7" />
          <line x1="14" y1="30" x2="25" y2="33" stroke="#C7A670" strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="30" x2="39" y2="33" stroke="#C7A670" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 23 C25 23 21 31 21 36 C21 41 26 43 32 43 C38 43 43 41 43 36 C43 31 39 23 32 23 Z" fill="#9F6B43" />
          <path d="M32 24 L32 10" stroke="#537A32" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 15 Q22 10 19 18 Q26 19 32 16" fill="#67963E" />
          <path d="M32 12 Q42 8 45 15 Q38 17 32 14" fill="#537A32" />
          <path d="M32 43 Q31 49 28 53" stroke="#ECE0C4" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'orchids':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 37 L46 37 L43 55 L21 55 Z" fill="#E8F1F2" stroke="#99B2B8" strokeWidth="1.5" />
          <path d="M24 41 Q30 47 26 52 M36 40 Q32 46 38 51" stroke="#6B9E63" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <path d="M21 36 Q14 31 15 24" stroke="#B7BDB8" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M32 36 Q20 31 18 36 Q26 39 32 36" fill="#46723B" />
          <path d="M32 36 Q44 30 46 35 Q38 39 32 36" fill="#3C6332" />
          <path d="M32 35 Q34 22 41 13" stroke="#4D7540" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="40" cy="14" r="5" fill="#B55A8E" />
          <circle cx="45" cy="18" r="4.5" fill="#C973A3" />
          <circle cx="34" cy="19" r="4.2" fill="#A94E82" />
          <circle cx="40" cy="14" r="1.8" fill="#FDE047" />
        </svg>
      );
    case 'succulents':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="10" y="38" width="44" height="14" rx="3" fill="#C46B47" />
          <rect x="13" y="40" width="38" height="4" rx="1" fill="#A89A82" />
          <ellipse cx="32" cy="34" rx="16" ry="5" fill="#5A9A84" />
          <path d="M32 28 Q22 20 18 28 Q26 32 32 31" fill="#6BB098" />
          <path d="M32 28 Q42 20 46 28 Q38 32 32 31" fill="#4C8A74" />
          <path d="M32 28 Q28 16 32 14 Q36 16 32 28" fill="#82C4AD" />
          <path d="M23 32 Q13 28 14 34 Q20 36 25 35" fill="#73B59E" />
          <path d="M41 32 Q51 28 50 34 Q44 36 39 35" fill="#56947E" />
        </svg>
      );
    case 'lavender':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 39 L46 39 L42 54 L22 54 Z" fill="#C46B47" />
          <rect x="16" y="36" width="32" height="4.5" rx="2" fill="#D47B56" />
          <rect x="23" y="54" width="5" height="3" rx="1" fill="#8E4E34" />
          <rect x="36" y="54" width="5" height="3" rx="1" fill="#8E4E34" />
          <path d="M20 36 Q32 26 44 36 Z" fill="#7C9482" />
          <line x1="25" y1="30" x2="22" y2="14" stroke="#627868" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="32" y1="28" x2="32" y2="10" stroke="#627868" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="39" y1="30" x2="42" y2="14" stroke="#627868" strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="22" cy="15" rx="2.6" ry="5.5" fill="#7B67B0" />
          <ellipse cx="32" cy="11" rx="3" ry="6.2" fill="#635099" />
          <ellipse cx="42" cy="15" rx="2.6" ry="5.5" fill="#8C78BE" />
        </svg>
      );
    case 'peppers':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 36 L46 36 L42 56 L22 56 Z" fill="#C46B47" />
          <rect x="15" y="32" width="34" height="6" rx="2" fill="#D47B56" />
          <path d="M32 32 L32 14" stroke="#3D6B35" strokeWidth="3" strokeLinecap="round" />
          <path d="M32 21 Q20 15 17 24 Q25 25 32 23" fill="#4D883D" />
          <path d="M32 19 Q44 13 47 22 Q39 23 32 21" fill="#5B9B48" />
          <path d="M23 24 C19 24 19 33 23 35 C27 33 27 24 23 24 Z" fill="#D94E1F" />
          <path d="M40 23 C36 23 36 33 40 35 C44 33 44 23 40 23 Z" fill="#EA7B1C" />
          <path d="M32 14 Q28 8 24 11 Q28 15 32 14" fill="#6AA856" />
        </svg>
      );
    case 'basil':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M17 38 L47 38 L43 56 L21 56 Z" fill="#C46B47" />
          <rect x="14" y="34" width="36" height="5" rx="2" fill="#D47B56" />
          <path d="M32 34 L32 16" stroke="#2E6F2D" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="22" cy="28" rx="9" ry="5.5" transform="rotate(-18 22 28)" fill="#3F8F3D" />
          <ellipse cx="42" cy="28" rx="9" ry="5.5" transform="rotate(18 42 28)" fill="#347E33" />
          <ellipse cx="24" cy="20" rx="7.5" ry="4.5" transform="rotate(-24 24 20)" fill="#4EA24B" />
          <ellipse cx="40" cy="20" rx="7.5" ry="4.5" transform="rotate(24 40 20)" fill="#459843" />
          <ellipse cx="32" cy="14" rx="4.5" ry="6" fill="#65B85E" />
        </svg>
      );
    case 'carrots':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 30 L46 30 L42 56 L22 56 Z" fill="#C46B47" />
          <rect x="15" y="26" width="34" height="5" rx="2" fill="#D47B56" />
          <path d="M32 28 C25 28 27 50 32 54 C37 50 39 28 32 28 Z" fill="#E36E1E" />
          <line x1="28" y1="36" x2="32" y2="36" stroke="#C5560F" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="31" y1="43" x2="35" y2="43" stroke="#C5560F" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M32 27 Q24 14 19 16 Q25 21 30 27" fill="#4E9441" />
          <path d="M32 27 Q32 9 35 12 Q34 19 32 27" fill="#62A852" />
          <path d="M32 27 Q40 14 45 16 Q39 21 34 27" fill="#468A3A" />
        </svg>
      );
    case 'seed_starting':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M10 38 L54 38 L50 53 L14 53 Z" fill="#8E7255" />
          <rect x="8" y="34" width="48" height="5" rx="2" fill="#A68868" />
          <line x1="25" y1="38" x2="25" y2="53" stroke="#755A40" strokeWidth="1.4" />
          <line x1="39" y1="38" x2="39" y2="53" stroke="#755A40" strokeWidth="1.4" />
          <ellipse cx="18" cy="34" rx="2.8" ry="1.8" fill="#E3CE9E" />
          <path d="M32 34 L32 22" stroke="#4D8A38" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="27" cy="21" rx="5.5" ry="3.2" transform="rotate(-22 27 21)" fill="#62A846" />
          <ellipse cx="37" cy="21" rx="5.5" ry="3.2" transform="rotate(22 37 21)" fill="#529639" />
          <path d="M46 34 Q46 25 49 21" stroke="#4D8A38" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          <circle cx="49" cy="20" r="2.6" fill="#7CC45A" />
        </svg>
      );
    case 'propagating':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <rect x="19" y="29" width="26" height="27" rx="5" fill="#DCECF4" stroke="#85AEC0" strokeWidth="1.6" />
          <rect x="21" y="36" width="22" height="18" rx="3" fill="#89C7E2" opacity="0.72" />
          <path d="M32 42 L32 14" stroke="#2D784F" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="40" r="2.6" fill="#469669" />
          <path d="M32 40 Q25 46 26 51 M32 40 Q38 45 38 51 M32 41 Q31 48 33 53" stroke="#F4EBDC" strokeWidth="2" fill="none" strokeLinecap="round" />
          <ellipse cx="24" cy="22" rx="8.5" ry="4.5" transform="rotate(-24 24 22)" fill="#3E915E" />
          <ellipse cx="40" cy="20" rx="8.5" ry="4.5" transform="rotate(24 40 20)" fill="#317D4F" />
        </svg>
      );
    case 'grafting':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M27 56 L27 32 L37 26 L37 56 Z" fill="#8C623D" />
          <path d="M27 31 L37 25 L37 12 L27 12 Z" fill="#5D873B" />
          <line x1="25" y1="33" x2="39" y2="24" stroke="#E8F5C8" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="23" y="25" width="18" height="9" rx="2.5" fill="#F2E4C8" stroke="#C7B28A" strokeWidth="1.2" opacity="0.92" />
          <ellipse cx="21" cy="15" rx="7" ry="3.8" transform="rotate(-22 21 15)" fill="#54913B" />
          <ellipse cx="43" cy="14" rx="7" ry="3.8" transform="rotate(22 43 14)" fill="#66A649" />
        </svg>
      );
  }
}

function getMediumColors(medium: CutawaySimState['medium']): {
  base: string;
  speck: string;
  isChunky: boolean;
  isWater: boolean;
} {
  switch (medium) {
    case 'orchid_bark':
      return { base: '#5C4030', speck: '#8C6247', isChunky: true, isWater: false };
    case 'cactus_grit':
      return { base: '#8B7B65', speck: '#E6E1D6', isChunky: true, isWater: false };
    case 'lavender_grit':
      return { base: '#7B7264', speck: '#D9D3C7', isChunky: true, isWater: false };
    case 'garden_soil':
      return { base: '#463325', speck: '#312319', isChunky: false, isWater: false };
    case 'water':
      return { base: '#8ECAE6', speck: '#CBE9F5', isChunky: false, isWater: true };
    default:
      return { base: '#5A412D', speck: '#E8E3D9', isChunky: false, isWater: false };
  }
}

function renderSoilTexture(
  x: number,
  y: number,
  w: number,
  h: number,
  medium: CutawaySimState['medium']
) {
  const { speck, isChunky, isWater } = getMediumColors(medium);
  if (isWater) {
    return (
      <g opacity="0.55">
        <path d={`M ${x + 8} ${y + 12} Q ${x + w * 0.5} ${y + 7} ${x + w - 8} ${y + 12}`} stroke="#FFFFFF" strokeWidth="1.5" fill="none" />
        <path d={`M ${x + 12} ${y + 28} Q ${x + w * 0.5} ${y + 33} ${x + w - 12} ${y + 28}`} stroke="#FFFFFF" strokeWidth="1.2" fill="none" opacity="0.6" />
      </g>
    );
  }
  const dots: React.ReactNode[] = [];
  const count = isChunky ? 30 : 24;
  for (let i = 0; i < count; i++) {
    const px = x + ((i * 37) % Math.max(12, Math.floor(w - 14))) + 7;
    const py = y + ((i * 23) % Math.max(10, Math.floor(h - 12))) + 6;
    if (isChunky) {
      dots.push(
        <rect
          key={i}
          x={px}
          y={py}
          width={(i % 3) * 3 + 5}
          height={(i % 2) * 2 + 3.5}
          rx="1.5"
          transform={`rotate(${((i * 29) % 50) - 25} ${px} ${py})`}
          fill={i % 2 === 0 ? speck : '#3D2B1F'}
          opacity={i % 2 === 0 ? 0.72 : 0.4}
        />
      );
    } else {
      dots.push(
        <circle
          key={i}
          cx={px}
          cy={py}
          r={i % 3 === 0 ? 2 : 1.3}
          fill={speck}
          opacity={0.75}
        />
      );
    }
  }
  return <g>{dots}</g>;
}

function renderWaterDroplets(cx: number, topY: number, drainY: number, showDrain: boolean) {
  return (
    <g>
      <circle cx={cx - 18} cy={topY + 6} r="2.6" fill="#3B82F6" opacity="0.85" />
      <circle cx={cx + 16} cy={topY + 10} r="2.4" fill="#3B82F6" opacity="0.8" />
      <circle cx={cx - 24} cy={topY + 18} r="2.1" fill="#60A5FA" opacity="0.75" />
      <circle cx={cx + 22} cy={topY + 20} r="2.3" fill="#60A5FA" opacity="0.75" />
      {showDrain && (
        <>
          <path d={`M ${cx - 4} ${drainY} Q ${cx - 4} ${drainY + 10} ${cx - 2} ${drainY + 14}`} stroke="#3B82F6" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <circle cx={cx + 3} cy={drainY + 16} r="2.5" fill="#60A5FA" />
        </>
      )}
    </g>
  );
}

function renderSunIndicator(sunlight: CutawaySimState['sunlight']) {
  const fill = sunlight === 'full_sun' ? '#EAB308' : sunlight === 'bright_indirect' ? '#F59E0B' : '#94A3B8';
  const rays = sunlight === 'full_sun' ? 8 : sunlight === 'bright_indirect' ? 5 : 0;
  return (
    <g transform="translate(274, 34)">
      <circle cx="0" cy="0" r={sunlight === 'shade' ? 10 : 12} fill={fill} opacity={sunlight === 'shade' ? 0.35 : 0.92} />
      {rays > 0 &&
        Array.from({ length: rays }).map((_, idx) => {
          const ang = (idx / rays) * Math.PI * 2;
          return (
            <line
              key={idx}
              x1={Math.cos(ang) * 16}
              y1={Math.sin(ang) * 16}
              x2={Math.cos(ang) * 21}
              y2={Math.sin(ang) * 21}
              stroke={fill}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          );
        })}
      {sunlight === 'shade' && (
        <ellipse cx="4" cy="4" rx="12" ry="7" fill="#CBD5E1" />
      )}
    </g>
  );
}

export function PottingCutawayDiagram({
  lessonId,
  stepIndex = 0,
  sim,
  showLabels = true,
}: PottingCutawayDiagramProps) {
  const isSim = Boolean(sim);
  const s = Math.max(0, Math.min(6, stepIndex));
  const simDays = sim?.simulatedDays ?? 0;
  const health = sim?.healthStatus ?? 'thriving';
  const isWilting = isSim && simDays >= 10 && health !== 'thriving';
  const hasRot = isSim && health === 'failing' && simDays >= 10;

  // Determine active soil/pot visual defaults from either lesson step or sim controls
  const effectiveMedium: CutawaySimState['medium'] = sim
    ? sim?.medium
    : lessonId === 'orchids'
    ? 'orchid_bark'
    : lessonId === 'succulents'
    ? 'cactus_grit'
    : lessonId === 'lavender'
    ? 'lavender_grit'
    : lessonId === 'avocado' && s < 6
    ? 'water'
    : 'potting_mix';

  const mediumColor = getMediumColors(effectiveMedium);

  const effectiveSun: CutawaySimState['sunlight'] = sim
    ? sim?.sunlight
    : lessonId === 'tomatoes' ||
      lessonId === 'lavender' ||
      lessonId === 'strawberries' ||
      lessonId === 'peppers' ||
      lessonId === 'basil' ||
      lessonId === 'carrots' ||
      lessonId === 'seed_starting'
    ? 'full_sun'
    : 'bright_indirect';

  const potFill =
    sim?.potType === 'clear_slotted' || (!sim && lessonId === 'orchids' && s >= 4)
      ? '#E9F2F4'
      : sim?.potType === 'no_drainage'
      ? '#A97864'
      : '#C8724E';

  const potRimFill =
    sim?.potType === 'clear_slotted' || (!sim && lessonId === 'orchids' && s >= 4)
      ? '#CFE0E4'
      : '#D7845F';

  const potStroke =
    sim?.potType === 'clear_slotted' || (!sim && lessonId === 'orchids' && s >= 4)
      ? '#8FB0B8'
      : '#9A4E31';

  const hasDrainageHole = sim ? sim?.potType !== 'no_drainage' : true;

  // Wooden bench backdrop shared across all lessons & simulator
  return (
    <div className="w-full rounded-2xl overflow-hidden border border-[#E5DEC9] bg-gradient-to-b from-[#F5EFE2] via-[#EFE7D5] to-[#E6DCC6]">
      <svg
        viewBox="0 0 320 220"
        className="w-full h-auto block"
        role="img"
        aria-label={`Cutaway potting bench diagram for ${lessonId}`}
      >
        <defs>
          <clipPath id="pot-cavity-std">
            <path d="M 103 114 L 217 114 L 207 190 L 113 190 Z" />
          </clipPath>
          <clipPath id="pot-cavity-wide">
            <path d="M 80 124 L 240 124 L 228 190 L 92 190 Z" />
          </clipPath>
          <clipPath id="pot-cavity-tray">
            <path d="M 64 148 L 256 148 L 248 188 L 72 188 Z" />
          </clipPath>
          <clipPath id="glass-jar-clip">
            <path d="M 122 108 L 198 108 L 196 190 L 124 190 Z" />
          </clipPath>
        </defs>

        {/* Sun / Light Indicator */}
        {((!isSim && (s >= 6 || (lessonId === 'lavender' && s === 0) || (lessonId === 'succulents' && s >= 4))) || isSim) &&
          renderSunIndicator(effectiveSun)}

        {/* Warm Wooden Potting Bench Surface */}
        <rect x="0" y="191" width="320" height="29" fill="#C9A87D" />
        <line x1="0" y1="191" x2="320" y2="191" stroke="#A68255" strokeWidth="1.5" />
        <line x1="18" y1="205" x2="96" y2="205" stroke="#B69365" strokeWidth="1" opacity="0.6" />
        <line x1="175" y1="210" x2="290" y2="210" stroke="#B69365" strokeWidth="1" opacity="0.6" />

        {/* Contact Shadow under Pot */}
        <ellipse cx="160" cy="192" rx="68" ry="4.5" fill="#7D5E38" opacity="0.28" />

        {/* ===================== TOMATOES ===================== */}
        {lessonId === 'tomatoes' && (() => {
          const soilTopY = isSim
            ? 122
            : s === 0
            ? 190
            : s === 1
            ? 172
            : s === 2
            ? 172
            : s === 3
            ? 136
            : 122;
          const depthShift = sim ? (sim?.depthOffset ?? 0) * 8 : s >= 3 ? 28 : 4;
          const rootBaseY = Math.min(182, 148 + depthShift);
          const stripped = sim ? sim?.prepDone : s >= 2;
          const showStake = isSim ? simDays > 0 || sim?.healthStatus === 'thriving' : s >= 6;
          const showWater = sim ? sim?.watering === 'base_deep' || sim?.watering === 'daily_heavy' : s === 5;
          const growBoost = isSim && simDays >= 15 && health === 'thriving';

          return (
            <g>
              {/* Terracotta Cutaway Pot Wall */}
              <path d="M 96 108 L 224 108 L 213 192 L 107 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="91" y="102" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              {/* Inner Cavity Background */}
              <path d="M 103 114 L 217 114 L 207 190 L 113 190 Z" fill="#EFE8DA" />

              {/* Soil Fill */}
              {soilTopY < 189 && (
                <g clipPath="url(#pot-cavity-std)">
                  <rect x="100" y={soilTopY} width="120" height={192 - soilTopY} fill={mediumColor.base} />
                  {renderSoilTexture(102, soilTopY, 116, 190 - soilTopY, effectiveMedium)}
                  {/* Waterlogged bottom band if no drainage or heavy daily watering */}
                  {isSim && (sim?.potType === 'no_drainage' || sim?.watering === 'daily_heavy') && (
                    <rect x="100" y="168" width="120" height="24" fill="#2563EB" opacity="0.28" />
                  )}
                </g>
              )}

              {/* Drainage Hole */}
              {hasDrainageHole && <rect x="152" y="187" width="16" height="6" rx="2" fill="#5A3623" />}

              {/* Mulch if selected in sim */}
              {sim && sim?.mulch !== 'none' && (
                <rect
                  x="104"
                  y={soilTopY - 4}
                  width="112"
                  height="5"
                  rx="2"
                  fill={sim?.mulch === 'straw' ? '#DFC170' : sim?.mulch === 'grit' ? '#C7C2B7' : '#765037'}
                />
              )}

              {/* Stake & Figure-8 Tie */}
              {showStake && (
                <g>
                  <rect x="182" y="34" width="6" height="148" rx="2" fill="#9E7346" stroke="#75522F" strokeWidth="1" />
                  <path d="M 160 88 C 170 84, 174 92, 185 88 C 174 84, 170 92, 160 88" stroke="#D9B77D" strokeWidth="2.2" fill="none" />
                </g>
              )}

              {/* Tomato Seedling */}
              {(isSim || s >= 2) && (
                <g transform={isWilting ? 'rotate(11 160 124)' : undefined}>
                  {/* Old root ball */}
                  <path
                    d={`M 160 ${rootBaseY - 12} Q 144 ${rootBaseY} 138 ${rootBaseY + 12} M 160 ${rootBaseY - 10} Q 160 ${rootBaseY + 4} 156 ${rootBaseY + 16} M 160 ${rootBaseY - 12} Q 176 ${rootBaseY} 182 ${rootBaseY + 12}`}
                    stroke={hasRot ? '#4A3123' : '#E6D6B8'}
                    strokeWidth="2.2"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {/* New adventitious roots sprouting along buried stem! */}
                  {((!isSim && s >= 3) || (sim && sim?.depthOffset >= 1 && !hasRot)) && (
                    <g stroke="#F5EBDC" strokeWidth="1.9" fill="none" strokeLinecap="round">
                      <path d={`M 160 ${soilTopY + 12} Q 148 ${soilTopY + 15} 142 ${soilTopY + 21}`} />
                      <path d={`M 160 ${soilTopY + 18} Q 172 ${soilTopY + 20} 178 ${soilTopY + 27}`} />
                      <path d={`M 160 ${soilTopY + 26} Q 147 ${soilTopY + 30} 141 ${soilTopY + 36}`} />
                      <path d={`M 160 ${soilTopY + 34} Q 174 ${soilTopY + 37} 180 ${soilTopY + 42}`} />
                    </g>
                  )}

                  {/* Main Stem */}
                  <line
                    x1="160"
                    y1={rootBaseY - 10}
                    x2="160"
                    y2={growBoost ? 42 : 58 + (depthShift - 20) * 0.4}
                    stroke={hasRot ? '#6C543A' : '#4E823C'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />

                  {/* Lower Leaves (pinched off when stripped, or rotting if buried unstripped) */}
                  {!stripped && (
                    <g opacity={sim && sim?.depthOffset >= 1 ? 0.65 : 1}>
                      <path
                        d={`M 159 ${rootBaseY - 26} Q 140 ${rootBaseY - 34} 135 ${rootBaseY - 22} Q 146 ${rootBaseY - 18} 159 ${rootBaseY - 24}`}
                        fill={sim && sim?.depthOffset >= 1 ? '#6A5B2C' : '#588F42'}
                      />
                      <path
                        d={`M 161 ${rootBaseY - 30} Q 180 ${rootBaseY - 38} 185 ${rootBaseY - 26} Q 174 ${rootBaseY - 22} 161 ${rootBaseY - 28}`}
                        fill={sim && sim?.depthOffset >= 1 ? '#6A5B2C' : '#4B7F38'}
                      />
                    </g>
                  )}

                  {/* Healthy Top Canopy Leaves */}
                  <g transform={`translate(0, ${growBoost ? -14 : (depthShift - 20) * 0.4})`}>
                    <path d="M 160 80 Q 134 68 126 82 Q 142 89 160 83" fill={isWilting ? '#949E48' : '#4D8A3A'} />
                    <path d="M 160 76 Q 186 64 194 78 Q 178 85 160 79" fill={isWilting ? '#9CA64D' : '#5C9D46'} />
                    <path d="M 160 62 Q 140 46 132 58 Q 144 65 160 65" fill={isWilting ? '#A5AA54' : '#66A84E'} />
                    <path d="M 160 60 Q 180 44 188 56 Q 176 64 160 63" fill={isWilting ? '#949E48' : '#4D8A3A'} />
                    <path d="M 160 56 Q 154 38 160 34 Q 166 38 160 56" fill={isWilting ? '#A5AA54' : '#71B457'} />
                    {growBoost && (
                      <>
                        <circle cx="146" cy="74" r="6" fill="#CF3B2B" />
                        <circle cx="174" cy="69" r="5.5" fill="#DC4A39" />
                      </>
                    )}
                  </g>

                  {/* Old soil line reference marker */}
                  {!isSim && s === 3 && (
                    <g>
                      <line x1="112" y1={rootBaseY - 12} x2="208" y2={rootBaseY - 12} stroke="#FDE68A" strokeWidth="1.2" strokeDasharray="4 3" />
                      {showLabels && (
                        <text x="115" y={rootBaseY - 16} fontSize="8.5" fill="#FEF3C7" fontWeight="600">
                          Old soil line
                        </text>
                      )}
                    </g>
                  )}
                </g>
              )}

              {/* Water droplets */}
              {showWater && renderWaterDroplets(160, soilTopY - 22, 192, hasDrainageHole)}

              {/* Step Callout Chip (SVG) */}
              {showLabels && !isSim && s === 3 && (
                <text x="20" y="138" fontSize="9.5" fill="#1B663E" fontWeight="700">
                  Bury deep →
                </text>
              )}
              {showLabels && !isSim && s === 4 && (
                <text x="22" y="114" fontSize="9" fill="#5A412D" fontWeight="700">
                  2 cm rim gap
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== STRAWBERRIES ===================== */}
        {lessonId === 'strawberries' && (() => {
          const soilTopY = isSim ? 138 : s <= 1 ? 190 : s === 2 ? 156 : 138;
          const crownOffset = sim ? (sim?.depthOffset ?? 0) * 7 : s === 4 ? 0 : 0; // positive = buried deeper, negative = perched high
          const crownY = 136 + crownOffset;
          const showMound = (!isSim && (s === 2 || s === 3)) || (sim && sim?.prepDone);
          const showStraw = sim ? sim?.mulch === 'straw' : s >= 6;
          const showFruit = (!isSim && s >= 6) || (isSim && simDays >= 15 && health === 'thriving');

          return (
            <g>
              {/* Wide Shallow Pot */}
              <path d="M 74 118 L 246 118 L 234 192 L 86 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="68" y="112" width="184" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <path d="M 80 124 L 240 124 L 228 190 L 92 190 Z" fill="#EFE8DA" />

              {/* Jar Soak visual on Step 2 */}
              {!isSim && s === 1 && (
                <g>
                  <rect x="122" y="106" width="76" height="82" rx="6" fill="#DCECF4" stroke="#8FB2C2" strokeWidth="1.5" />
                  <rect x="124" y="138" width="72" height="48" rx="3" fill="#89C7E2" opacity="0.72" />
                </g>
              )}

              {/* Soil / Mound */}
              {(isSim || s >= 2) && (
                <g clipPath="url(#pot-cavity-wide)">
                  {showMound ? (
                    <path d="M 78 192 L 78 158 Q 160 122 242 158 L 242 192 Z" fill={mediumColor.base} />
                  ) : (
                    <rect x="78" y={soilTopY} width="164" height={192 - soilTopY} fill={mediumColor.base} />
                  )}
                  {renderSoilTexture(84, soilTopY + 2, 152, 190 - soilTopY, effectiveMedium)}
                  {isSim && (sim?.potType === 'no_drainage' || sim?.watering === 'daily_heavy') && (
                    <rect x="78" y="168" width="164" height="24" fill="#2563EB" opacity="0.28" />
                  )}
                </g>
              )}

              {/* Drainage hole */}
              {hasDrainageHole && <rect x="150" y="187" width="20" height="6" rx="2" fill="#5A3623" />}

              {/* Mulch */}
              {showStraw && (
                <g stroke="#E3C36B" strokeWidth="3.2" strokeLinecap="round">
                  <line x1="88" y1="136" x2="132" y2="134" />
                  <line x1="94" y1="133" x2="128" y2="137" />
                  <line x1="188" y1="134" x2="232" y2="136" />
                  <line x1="192" y1="137" x2="226" y2="133" />
                </g>
              )}
              {sim && sim?.mulch === 'bark' && (
                <rect x="88" y="132" width="144" height="7" rx="2" fill="#6D4B34" />
              )}
              {sim && sim?.mulch === 'grit' && (
                <rect x="88" y="133" width="144" height="6" rx="2" fill="#C7C2B7" />
              )}

              {/* Strawberry Roots, Crown & Leaves */}
              <g>
                {/* Fanned roots */}
                <g stroke={hasRot ? '#4D3222' : '#EADBBF'} strokeWidth="2.1" fill="none" strokeLinecap="round">
                  <path d={`M 155 ${crownY + 10} Q 134 ${crownY + 24} 118 ${crownY + 42}`} />
                  <path d={`M 158 ${crownY + 12} Q 146 ${crownY + 28} 138 ${crownY + 48}`} />
                  <path d={`M 162 ${crownY + 12} Q 174 ${crownY + 28} 182 ${crownY + 48}`} />
                  <path d={`M 165 ${crownY + 10} Q 186 ${crownY + 24} 202 ${crownY + 42}`} />
                </g>

                {/* Knobbly Crown */}
                <ellipse
                  cx="160"
                  cy={crownY + 2}
                  rx="11"
                  ry="12"
                  fill={hasRot || (sim && sim?.depthOffset >= 2) ? '#5C3426' : '#8C5B38'}
                  stroke="#5E3A21"
                  strokeWidth="1.2"
                />

                {/* Leaves */}
                <g transform={isWilting ? `rotate(10 160 ${crownY - 6})` : undefined}>
                  <path d={`M 156 ${crownY - 6} Q 132 ${crownY - 38} 116 ${crownY - 18} Q 138 ${crownY - 12} 156 ${crownY - 4}`} fill={isWilting ? '#8C9642' : '#4E873C'} />
                  <path d={`M 160 ${crownY - 8} Q 152 ${crownY - 48} 165 ${crownY - 40} Q 170 ${crownY - 20} 160 ${crownY - 6}`} fill={isWilting ? '#949E48' : '#63A14D'} />
                  <path d={`M 164 ${crownY - 6} Q 188 ${crownY - 38} 204 ${crownY - 18} Q 182 ${crownY - 12} 164 ${crownY - 4}`} fill={isWilting ? '#8C9642' : '#4A8239'} />
                </g>

                {/* White Flowers & Ripe Red Berries */}
                {showFruit && (
                  <g>
                    <path d={`M 142 ${crownY - 4} Q 124 ${crownY - 8} 115 ${crownY + 2}`} stroke="#548B44" strokeWidth="1.8" fill="none" />
                    <path d={`M 115 ${crownY - 4} Q 108 ${crownY + 7} 115 ${crownY + 13} Q 122 ${crownY + 7} 115 ${crownY - 4}`} fill="#C82D41" />
                    <path d={`M 178 ${crownY - 4} Q 196 ${crownY - 8} 205 ${crownY + 2}`} stroke="#548B44" strokeWidth="1.8" fill="none" />
                    <path d={`M 205 ${crownY - 4} Q 198 ${crownY + 7} 205 ${crownY + 13} Q 212 ${crownY + 7} 205 ${crownY - 4}`} fill="#D93A4E" />
                    <circle cx="148" cy={crownY - 30} r="4.5" fill="#FFFFFF" />
                    <circle cx="148" cy={crownY - 30} r="2" fill="#EAB308" />
                  </g>
                )}

                {/* Soil line guide on Step 5 */}
                {!isSim && s === 4 && (
                  <>
                    <line x1="90" y1="138" x2="230" y2="138" stroke="#A7F3D0" strokeWidth="1.4" strokeDasharray="4 3" />
                    {showLabels && (
                      <text x="16" y="138" fontSize="9" fill="#1B663E" fontWeight="700">
                        Crown level
                      </text>
                    )}
                  </>
                )}
              </g>

              {((!isSim && s === 5) || (isSim && (sim?.watering === 'base_deep' || sim?.watering === 'daily_heavy'))) &&
                renderWaterDroplets(160, 118, 192, hasDrainageHole)}
            </g>
          );
        })()}

        {/* ===================== AVOCADO ===================== */}
        {lessonId === 'avocado' && (() => {
          const inPot = sim ? sim?.potType !== 'glass_jar' : s >= 6;
          const upsideDown = sim && sim?.depthOffset < -1;
          const submerged = sim && sim?.depthOffset > 2;
          const hasToothpicks = !inPot && (isSim ? true : s >= 2);
          const hasRoot = isSim ? !upsideDown && !submerged : s >= 4;
          const hasShoot = isSim ? !upsideDown && !submerged && simDays >= 8 : s >= 4;
          const isCutBack = sim ? sim?.prepDone : s >= 5;

          return inPot ? (
            <g>
              <path d="M 96 108 L 224 108 L 213 192 L 107 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="91" y="102" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <path d="M 103 114 L 217 114 L 207 190 L 113 190 Z" fill="#EFE8DA" />
              <g clipPath="url(#pot-cavity-std)">
                <rect x="100" y="124" width="120" height="68" fill={mediumColor.base} />
                {renderSoilTexture(102, 124, 116, 66, effectiveMedium)}
              </g>
              {hasDrainageHole && <rect x="152" y="187" width="16" height="6" rx="2" fill="#5A3623" />}

              {/* Taproot & side roots */}
              {!upsideDown && (
                <g stroke={hasRot ? '#4D3222' : '#EADCC2'} strokeWidth="2.4" fill="none" strokeLinecap="round">
                  <path d="M 160 138 Q 158 162 162 184" />
                  <path d="M 160 156 Q 142 166 132 178" />
                  <path d="M 160 162 Q 178 172 188 180" />
                </g>
              )}

              {/* Pit half-showing above soil */}
              <g transform={`translate(160, ${submerged ? 140 : 122}) ${upsideDown ? 'rotate(180)' : ''}`}>
                <path d="M 0 -20 C -13 -20 -20 -6 -20 4 C -20 14 -12 19 0 19 C 12 19 20 14 20 4 C 20 -6 13 -20 0 -20 Z" fill="#9E6A42" stroke="#6E4627" strokeWidth="1.3" />
                <path d="M -3 -19 Q 0 0 -2 18" stroke="#6E4627" strokeWidth="1.2" opacity="0.55" fill="none" />
              </g>

              {/* Stem & Branching Canopy */}
              {hasShoot && (
                <g>
                  <line x1="160" y1="102" x2="160" y2={isCutBack ? 64 : 46} stroke="#537A32" strokeWidth="4" strokeLinecap="round" />
                  {isCutBack ? (
                    <>
                      <path d="M 160 74 Q 142 56 128 50" stroke="#537A32" strokeWidth="2.8" fill="none" strokeLinecap="round" />
                      <path d="M 160 72 Q 178 56 192 48" stroke="#537A32" strokeWidth="2.8" fill="none" strokeLinecap="round" />
                      <ellipse cx="122" cy="48" rx="14" ry="7" transform="rotate(-18 122 48)" fill={isWilting ? '#9EA24A' : '#5D8F3B'} />
                      <ellipse cx="198" cy="46" rx="14" ry="7" transform="rotate(18 198 46)" fill={isWilting ? '#9EA24A' : '#6AA044'} />
                      <ellipse cx="160" cy="54" rx="13" ry="6.5" fill="#4E7E2F" />
                    </>
                  ) : (
                    <>
                      <ellipse cx="144" cy="46" rx="13" ry="6" transform="rotate(-15 144 46)" fill={isWilting ? '#9EA24A' : '#5D8F3B'} />
                      <ellipse cx="176" cy="44" rx="13" ry="6" transform="rotate(15 176 44)" fill={isWilting ? '#9EA24A' : '#6AA044'} />
                    </>
                  )}
                </g>
              )}
            </g>
          ) : (
            <g>
              {/* Clear Glass of Water */}
              <rect x="120" y="106" width="80" height="86" rx="6" fill="#E3F0F5" stroke="#85AEC0" strokeWidth="1.8" />
              <g clipPath="url(#glass-jar-clip)">
                <rect x="120" y={submerged ? 108 : 134} width="80" height={submerged ? 84 : 58} fill="#7DC4E0" opacity="0.6" />
                <line x1="122" y1={submerged ? 108 : 134} x2="198" y2={submerged ? 108 : 134} stroke="#FFFFFF" strokeWidth="1.5" opacity="0.7" />
              </g>

              {/* Toothpicks */}
              {hasToothpicks && (
                <g stroke="#C8A26A" strokeWidth="3.2" strokeLinecap="round">
                  <line x1="106" y1="103" x2="146" y2="118" />
                  <line x1="214" y1="103" x2="174" y2="118" />
                </g>
              )}

              {/* Taproot */}
              {hasRoot && (
                <path d="M 160 142 Q 157 166 164 184" stroke="#EFE2C6" strokeWidth="3" fill="none" strokeLinecap="round" />
              )}

              {/* Avocado Pit */}
              <g transform={`translate(160, ${submerged ? 142 : 122}) ${upsideDown ? 'rotate(180)' : ''}`}>
                <path d="M 0 -22 C -14 -22 -22 -6 -22 5 C -22 16 -13 21 0 21 C 13 21 22 16 22 5 C 22 -6 14 -22 0 -22 Z" fill="#9E6A42" stroke="#6E4627" strokeWidth="1.4" />
                <ellipse cx="0" cy="18" rx="9" ry="3" fill="#E3CEAE" opacity="0.75" />
                <line x1="0" y1="-21" x2="0" y2="20" stroke="#5A361C" strokeWidth="1.2" opacity={s >= 4 ? 0.65 : 0.2} />
              </g>

              {/* Shoot + Cut back indicator */}
              {hasShoot && (
                <g>
                  <line x1="160" y1="100" x2="160" y2={isCutBack ? 68 : 42} stroke="#537A32" strokeWidth="3.8" strokeLinecap="round" />
                  {!isCutBack ? (
                    <>
                      <ellipse cx="146" cy="48" rx="13" ry="5.5" transform="rotate(-20 146 48)" fill="#67963E" />
                      <ellipse cx="174" cy="46" rx="13" ry="5.5" transform="rotate(20 174 46)" fill="#537A32" />
                    </>
                  ) : (
                    <>
                      <line x1="146" y1="68" x2="174" y2="68" stroke="#C2412D" strokeWidth="1.4" strokeDasharray="3 3" />
                      <ellipse cx="145" cy="74" rx="11" ry="5" transform="rotate(-22 145 74)" fill="#77AA4B" />
                      <ellipse cx="175" cy="74" rx="11" ry="5" transform="rotate(22 175 74)" fill="#67963E" />
                    </>
                  )}
                </g>
              )}

              {showLabels && !isSim && s === 3 && (
                <text x="16" y="138" fontSize="9" fill="#1B663E" fontWeight="700">
                  Bottom 1/3 wet
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== ORCHIDS ===================== */}
        {lessonId === 'orchids' && (() => {
          const isWateredGreen = sim ? sim?.watering === 'weekly_soak' || sim?.watering === 'daily_heavy' : s === 6;
          const inSoil = isSim && (sim?.medium === 'potting_mix' || sim?.medium === 'garden_soil');
          const rootColor = hasRot || (inSoil && simDays >= 10) ? '#6B4834' : isWateredGreen ? '#6FA663' : '#C3CCC5';
          const buryAirRoots = sim && sim?.depthOffset > 1;
          const showFlowers = !isSim ? s === 0 : health === 'thriving' && simDays >= 15;

          return (
            <g>
              {/* Clear Slotted Orchid Pot */}
              <path d="M 96 108 L 224 108 L 213 192 L 107 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.6" />
              <rect x="91" y="102" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              {/* Vertical ventilation slots */}
              {potFill === '#E9F2F4' && (
                <g fill="#7A9EA6" opacity="0.45">
                  <rect x="118" y="132" width="4" height="36" rx="2" />
                  <rect x="158" y="136" width="4" height="34" rx="2" />
                  <rect x="198" y="132" width="4" height="36" rx="2" />
                </g>
              )}

              {/* Bark or Soil Medium */}
              {(isSim || s >= 4) && (
                <g clipPath="url(#pot-cavity-std)">
                  <rect x="100" y="118" width="120" height="74" fill={mediumColor.base} opacity={potFill === '#E9F2F4' ? 0.88 : 1} />
                  {renderSoilTexture(102, 118, 116, 72, effectiveMedium)}
                </g>
              )}

              {/* Orchid Root Ball (visible through clear pot!) */}
              <g stroke={rootColor} strokeWidth="4" fill="none" strokeLinecap="round">
                <path d="M 152 118 Q 130 138 134 166 Q 140 180 162 178" />
                <path d="M 164 118 Q 186 142 180 168 Q 172 182 146 172" />
                <path d="M 158 120 Q 146 150 156 178" />
              </g>

              {/* Silvery Aerial Roots staying OUTSIDE */}
              {!buryAirRoots && (
                <g stroke="#BFC7C1" strokeWidth="3.2" fill="none" strokeLinecap="round">
                  <path d="M 142 112 Q 108 100 94 78" />
                  <path d="M 178 112 Q 214 98 228 84" />
                </g>
              )}

              {/* Thick Glossy Phalaenopsis Leaves */}
              <g transform={isWilting ? 'rotate(8 160 112)' : undefined}>
                <path d="M 158 110 Q 112 96 98 112 Q 124 122 158 112" fill={isWilting ? '#7D8B4C' : '#3F6F36'} />
                <path d="M 162 110 Q 208 94 222 110 Q 196 122 162 112" fill={isWilting ? '#7D8B4C' : '#386330'} />
                <path d="M 160 106 Q 132 76 118 92 Q 138 104 160 108" fill={isWilting ? '#8C9B55' : '#4E8244'} />
              </g>

              {/* Arching Flower Spike */}
              <path d="M 162 104 Q 168 58 202 36" stroke="#4F7941" strokeWidth="2.8" fill="none" strokeLinecap="round" />
              {showFlowers && (
                <g>
                  <circle cx="192" cy="44" r="9" fill="#B55A8E" />
                  <circle cx="204" cy="36" r="8" fill="#C973A3" />
                  <circle cx="182" cy="54" r="7.5" fill="#A94E82" />
                  <circle cx="192" cy="44" r="2.8" fill="#FDE047" />
                  <circle cx="204" cy="36" r="2.4" fill="#FDE047" />
                </g>
              )}
              {showLabels && !isSim && s === 5 && (
                <text x="16" y="76" fontSize="9" fill="#1B663E" fontWeight="700">
                  Air roots out
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== SUCCULENTS ===================== */}
        {lessonId === 'succulents' && (() => {
          const isBuried = sim && sim?.depthOffset > 1;
          const isCallused = sim ? sim?.prepDone : s >= 2;
          const showRoots = (!isSim && s >= 5) || (isSim && isCallused && !isBuried && simDays >= 10 && health !== 'failing');
          const showBaby = (!isSim && s >= 6) || (isSim && isCallused && !isBuried && simDays >= 20 && health === 'thriving');

          return (
            <g>
              {/* Shallow Tray with Drainage */}
              <path d="M 56 142 L 264 142 L 254 190 L 66 190 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="50" y="136" width="220" height="8" rx="2.5" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <path d="M 64 148 L 256 148 L 248 188 L 72 188 Z" fill="#EFE8DA" />

              <g clipPath="url(#pot-cavity-tray)">
                <rect x="62" y="148" width="196" height="42" fill={mediumColor.base} />
                {renderSoilTexture(66, 148, 188, 38, effectiveMedium)}
                {sim && sim?.watering === 'daily_heavy' && (
                  <rect x="62" y="156" width="196" height="34" fill="#2563EB" opacity="0.28" />
                )}
              </g>
              {hasDrainageHole && (
                <>
                  <rect x="116" y="186" width="14" height="5" rx="2" fill="#5A3623" />
                  <rect x="190" y="186" width="14" height="5" rx="2" fill="#5A3623" />
                </>
              )}

              {/* Mother Succulent Leaf lying on TOP (or wrongly buried) */}
              <g transform={`translate(0, ${isBuried ? 16 : 0})`}>
                <path
                  d="M 104 134 C 118 118 164 120 184 136 C 166 146 116 144 104 134 Z"
                  fill={hasRot || (isBuried && simDays >= 8) ? '#6D6B4B' : '#6AA893'}
                  stroke="#3E7361"
                  strokeWidth="1.2"
                />
                {/* Broken end callus indicator */}
                <ellipse
                  cx="184"
                  cy="136"
                  rx="4"
                  ry="5.5"
                  fill={isCallused ? '#ECE0C6' : '#B6E0C8'}
                  stroke={isCallused ? '#B59E75' : '#D97706'}
                  strokeWidth="1.3"
                />

                {/* Pink Propagating Roots */}
                {showRoots && (
                  <g stroke="#E38A9E" strokeWidth="2.1" fill="none" strokeLinecap="round">
                    <path d="M 185 140 Q 192 154 202 162" />
                    <path d="M 184 142 Q 186 158 194 168" />
                  </g>
                )}

                {/* Tiny New Rosette Baby */}
                {showBaby && (
                  <g transform="translate(190, 128)">
                    <ellipse cx="-6" cy="4" rx="7" ry="3.5" transform="rotate(-25 -6 4)" fill="#77BC9F" />
                    <ellipse cx="6" cy="4" rx="7" ry="3.5" transform="rotate(25 6 4)" fill="#5EA086" />
                    <ellipse cx="0" cy="0" rx="5" ry="6" fill="#92D1B6" />
                  </g>
                )}
              </g>

              {/* Spray Mist indicator */}
              {((!isSim && s === 5) || (sim && sim?.watering === 'mist')) && (
                <g fill="#60A5FA" opacity="0.72">
                  <circle cx="176" cy="108" r="1.8" />
                  <circle cx="192" cy="102" r="1.5" />
                  <circle cx="206" cy="112" r="1.7" />
                  <circle cx="186" cy="116" r="1.4" />
                </g>
              )}

              {showLabels && !isSim && s === 2 && (
                <text x="196" y="122" fontSize="9" fill="#1B663E" fontWeight="700">
                  Sealed callus
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== LAVENDER ===================== */}
        {lessonId === 'lavender' && (() => {
          const raiseOnFeet = sim ? sim?.prepDone : true;
          const proudOffset = isSim ? Math.max(-14, Math.min(14, -(sim?.depthOffset ?? 0) * 5)) : s >= 2 ? 10 : 0; // higher = proud/above rim
          const crownY = 122 - proudOffset;
          const showGritMulch = sim ? sim?.mulch === 'grit' : s >= 3;
          const showFlowers = isSim ? health === 'thriving' && simDays >= 10 : s >= 5;
          const isPruned = !isSim && s === 6;

          return (
            <g>
              {/* Pot Feet keeping drainage open */}
              {raiseOnFeet && (
                <g fill="#9A5334">
                  <rect x="108" y="185" width="18" height="7" rx="2" />
                  <rect x="194" y="185" width="18" height="7" rx="2" />
                </g>
              )}

              {/* Clay Pot */}
              <path d="M 96 108 L 224 108 L 213 186 L 107 186 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="91" y="102" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <path d="M 103 114 L 217 114 L 207 184 L 113 184 Z" fill="#EFE8DA" />

              {/* Gritty Mix sloping away from proud crown */}
              <g clipPath="url(#pot-cavity-std)">
                <path d="M 100 186 L 100 128 Q 160 116 220 128 L 220 186 Z" fill={mediumColor.base} />
                {renderSoilTexture(102, 120, 116, 64, effectiveMedium)}
                {isSim && (sim?.watering === 'daily_heavy' || sim?.medium === 'potting_mix') && (
                  <rect x="100" y="160" width="120" height="28" fill="#2563EB" opacity="0.26" />
                )}
              </g>
              {hasDrainageHole && <rect x="152" y="181" width="16" height="6" rx="2" fill="#5A3623" />}

              {/* Mulch */}
              {showGritMulch && (
                <g fill="#CFCAC0" stroke="#A6A095" strokeWidth="0.6">
                  {[112, 124, 136, 174, 186, 198, 208].map((gx, i) => (
                    <ellipse key={i} cx={gx} cy={123 + (i % 2) * 2} rx="4.5" ry="2.5" />
                  ))}
                </g>
              )}
              {sim && sim?.mulch === 'bark' && (
                <rect x="106" y="118" width="108" height="7" rx="2" fill="#6D4B34" />
              )}

              {/* Woody Root Ball */}
              <g stroke={hasRot ? '#4D3222' : '#D5C3A1'} strokeWidth="2.1" fill="none" strokeLinecap="round">
                <path d={`M 156 ${crownY + 12} Q 134 ${crownY + 32} 126 ${crownY + 54}`} />
                <path d={`M 160 ${crownY + 12} Q 160 ${crownY + 38} 158 ${crownY + 58}`} />
                <path d={`M 164 ${crownY + 12} Q 186 ${crownY + 32} 194 ${crownY + 54}`} />
              </g>

              {/* Compact Silvery-Green Mound */}
              <path
                d={`M 122 ${crownY + 10} Q 160 ${crownY - (isPruned ? 22 : 30)} 198 ${crownY + 10} Z`}
                fill={isWilting ? '#8B8968' : '#7B9682'}
                stroke="#58705E"
                strokeWidth="1.2"
              />

              {/* Pruning dome guide line */}
              {isPruned && (
                <path
                  d="M 118 106 Q 160 66 202 106"
                  stroke="#C2412D"
                  strokeWidth="1.5"
                  strokeDasharray="4 3"
                  fill="none"
                />
              )}

              {/* Purple Flower Spikes */}
              {showFlowers && !isPruned && (
                <g>
                  {[
                    [138, 44, -14],
                    [152, 34, -5],
                    [166, 32, 4],
                    [180, 42, 13],
                  ].map(([tx, ty, rot], idx) => (
                    <g key={idx}>
                      <line x1={160 + (idx - 1.5) * 14} y1={crownY - 12} x2={tx} y2={ty + 10} stroke="#637A68" strokeWidth="2" strokeLinecap="round" />
                      <ellipse cx={tx} cy={ty + 4} rx="4" ry="9" transform={`rotate(${rot} ${tx} ${ty + 4})`} fill={idx % 2 === 0 ? '#6E5AA3' : '#8571B8'} />
                    </g>
                  ))}
                </g>
              )}

              {showLabels && !isSim && s === 2 && (
                <text x="14" y="114" fontSize="9" fill="#1B663E" fontWeight="700">
                  2 cm proud →
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== PEPPERS ===================== */}
        {lessonId === 'peppers' && (() => {
          const soilTopY = isSim ? 122 : s === 0 ? 190 : 122;
          const depthShift = sim ? (sim?.depthOffset ?? 0) * 7 : 0;
          const stemBaseY = Math.min(168, 122 + depthShift);
          const showStake = sim ? simDays > 0 || health === 'thriving' : s >= 5;
          const showFruit = sim ? simDays >= 15 && health === 'thriving' : s >= 5;
          const showWater = sim ? sim?.watering === 'base_deep' || sim?.watering === 'daily_heavy' : s === 4;

          return (
            <g>
              <path d="M 96 108 L 224 108 L 213 192 L 107 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="91" y="102" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <path d="M 103 114 L 217 114 L 207 190 L 113 190 Z" fill="#EFE8DA" />
              {soilTopY < 189 && (
                <g clipPath="url(#pot-cavity-std)">
                  <rect x="100" y={soilTopY} width="120" height={192 - soilTopY} fill={mediumColor.base} />
                  {renderSoilTexture(102, soilTopY, 116, 190 - soilTopY, effectiveMedium)}
                  {sim && (sim?.potType === 'no_drainage' || sim?.watering === 'daily_heavy') && (
                    <rect x="100" y="168" width="120" height="24" fill="#2563EB" opacity="0.28" />
                  )}
                </g>
              )}
              {hasDrainageHole && <rect x="152" y="187" width="16" height="6" rx="2" fill="#5A3623" />}
              {sim && sim?.mulch !== 'none' && (
                <rect x="104" y={soilTopY - 4} width="112" height="5" rx="2" fill={sim?.mulch === 'straw' ? '#DFC170' : '#765037'} />
              )}
              {showStake && (
                <rect x="180" y="38" width="5" height="142" rx="2" fill="#9E7346" stroke="#75522F" strokeWidth="1" />
              )}
              {(isSim || s >= 2) && (
                <g transform={isWilting ? 'rotate(10 160 120)' : undefined}>
                  <g stroke={hasRot ? '#4D3222' : '#E8D9BF'} strokeWidth="2.2" fill="none" strokeLinecap="round">
                    <path d={`M 160 ${stemBaseY + 2} Q 146 ${stemBaseY + 24} 138 ${stemBaseY + 46}`} />
                    <path d={`M 160 ${stemBaseY + 2} Q 160 ${stemBaseY + 28} 158 ${stemBaseY + 50}`} />
                    <path d={`M 160 ${stemBaseY + 2} Q 174 ${stemBaseY + 24} 184 ${stemBaseY + 44}`} />
                  </g>
                  <line x1="160" y1={stemBaseY + 2} x2="160" y2="62" stroke={hasRot ? '#6C543A' : '#3F7636'} strokeWidth="5" strokeLinecap="round" />
                  <path d="M 160 76 Q 140 58 128 52" stroke="#3F7636" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <path d="M 160 76 Q 180 58 192 52" stroke="#3F7636" strokeWidth="3" fill="none" strokeLinecap="round" />
                  <path d="M 160 72 Q 130 62 120 76 Q 138 84 160 78" fill="#4E8B3D" />
                  <path d="M 160 72 Q 190 62 200 76 Q 182 84 160 78" fill="#5A9A47" />
                  <ellipse cx="136" cy="54" rx="14" ry="7" transform="rotate(-18 136 54)" fill="#4D8A3A" />
                  <ellipse cx="184" cy="54" rx="14" ry="7" transform="rotate(18 184 54)" fill="#5E9F4A" />
                  {showFruit && (
                    <g>
                      <path d="M 140 72 C 134 72 134 86 140 90 C 146 86 146 72 140 72 Z" fill="#D94E1F" />
                      <path d="M 178 72 C 172 72 172 86 178 90 C 184 86 184 72 178 72 Z" fill="#EA7B1C" />
                    </g>
                  )}
                </g>
              )}
              {showWater && renderWaterDroplets(160, soilTopY - 22, 192, hasDrainageHole)}
              {showLabels && !isSim && s === 2 && (
                <text x="16" y="122" fontSize="9" fill="#1B663E" fontWeight="700">
                  Keep level →
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== BASIL ===================== */}
        {lessonId === 'basil' && (() => {
          const soilTopY = isSim ? 124 : s === 0 ? 150 : 124;
          const isPinched = sim ? sim?.prepDone : s >= 3;
          const showWater = sim ? sim?.watering === 'base_deep' || sim?.watering === 'daily_heavy' : s === 4;

          return (
            <g>
              <path d="M 74 118 L 246 118 L 234 192 L 86 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="68" y="112" width="184" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <path d="M 80 124 L 240 124 L 228 190 L 92 190 Z" fill="#EFE8DA" />
              <g clipPath="url(#pot-cavity-wide)">
                <rect x="78" y={soilTopY} width="164" height={192 - soilTopY} fill={mediumColor.base} />
                {renderSoilTexture(84, soilTopY + 2, 152, 190 - soilTopY, effectiveMedium)}
              </g>
              {hasDrainageHole && <rect x="150" y="187" width="20" height="6" rx="2" fill="#5A3623" />}

              <g transform={isWilting ? 'rotate(8 160 120)' : undefined}>
                <g stroke={hasRot ? '#4D3222' : '#EADBBF'} strokeWidth="1.9" fill="none" strokeLinecap="round">
                  <path d="M 160 130 Q 140 152 132 174" />
                  <path d="M 160 130 Q 160 156 158 178" />
                  <path d="M 160 130 Q 180 152 188 174" />
                </g>
                <line x1="160" y1="128" x2="160" y2={isPinched ? 74 : 50} stroke="#2E6F2D" strokeWidth="4" strokeLinecap="round" />
                <ellipse cx="136" cy="100" rx="20" ry="11" transform="rotate(-18 136 100)" fill="#3F8F3D" />
                <ellipse cx="184" cy="100" rx="20" ry="11" transform="rotate(18 184 100)" fill="#347E33" />
                <ellipse cx="140" cy="78" rx="16" ry="9" transform="rotate(-22 140 78)" fill="#4EA24B" />
                <ellipse cx="180" cy="78" rx="16" ry="9" transform="rotate(22 180 78)" fill="#459843" />
                {isPinched ? (
                  <>
                    <line x1="146" y1="74" x2="174" y2="74" stroke="#C2412D" strokeWidth="1.4" strokeDasharray="3 3" />
                    <ellipse cx="128" cy="60" rx="14" ry="8" transform="rotate(-26 128 60)" fill="#62B65A" />
                    <ellipse cx="192" cy="60" rx="14" ry="8" transform="rotate(26 192 60)" fill="#58AC52" />
                  </>
                ) : (
                  <ellipse cx="160" cy="46" rx="9" ry="12" fill="#65B85E" />
                )}
              </g>
              {showWater && renderWaterDroplets(160, soilTopY - 22, 192, hasDrainageHole)}
              {showLabels && !isSim && s === 3 && (
                <text x="16" y="76" fontSize="9" fill="#1B663E" fontWeight="700">
                  Snip above node →
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== CARROTS ===================== */}
        {lessonId === 'carrots' && (() => {
          const soilTopY = isSim ? 118 : s === 0 ? 190 : 118;
          const growthScale = isSim ? Math.max(0.25, Math.min(1, 0.3 + simDays / 25)) : s <= 2 ? 0.15 : s === 3 ? 0.45 : s === 4 ? 0.72 : 1;
          const isThinned = sim ? sim?.prepDone : s >= 4;
          const showMist = (!sim && s === 3) || sim?.watering === 'mist';

          return (
            <g>
              {/* Deep Carrot Container */}
              <path d="M 96 104 L 224 104 L 213 192 L 107 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="91" y="98" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <path d="M 103 110 L 217 110 L 207 190 L 113 190 Z" fill="#EFE8DA" />
              {soilTopY < 189 && (
                <g clipPath="url(#pot-cavity-std)">
                  <rect x="100" y={soilTopY} width="120" height={192 - soilTopY} fill="#6A4D35" />
                  {renderSoilTexture(102, soilTopY, 116, 190 - soilTopY, 'potting_mix')}
                </g>
              )}
              {hasDrainageHole && <rect x="152" y="187" width="16" height="6" rx="2" fill="#5A3623" />}

              {/* Taproots growing straight down in fine mix */}
              {(isSim || s >= 2) && (
                <g>
                  {(isThinned ? [136, 160, 184] : [132, 144, 156, 168, 180, 190]).map((cx, i) => {
                    const len = (isThinned ? 56 : 34) * growthScale;
                    const halfW = (isThinned ? 9 : 4.5) * Math.max(0.45, growthScale);
                    const topY = sim && sim?.depthOffset < -1 ? 112 : 118;
                    return (
                      <g key={i}>
                        {/* Tapered orange carrot root */}
                        <path
                          d={`M ${cx - halfW} ${topY} Q ${cx} ${topY + len * 1.15} ${cx + halfW} ${topY} Z`}
                          fill={hasRot ? '#7D4F28' : '#E36E1E'}
                        />
                        {/* Feathery green fern tops */}
                        <path
                          d={`M ${cx} ${topY} Q ${cx - 8} ${topY - 26 * growthScale - 10} ${cx - 12} ${topY - 20 * growthScale - 8} M ${cx} ${topY} Q ${cx} ${topY - 34 * growthScale - 10} ${cx + 2} ${topY - 28 * growthScale - 8} M ${cx} ${topY} Q ${cx + 8} ${topY - 26 * growthScale - 10} ${cx + 12} ${topY - 20 * growthScale - 8}`}
                          stroke="#4E9441"
                          strokeWidth="2.4"
                          fill="none"
                          strokeLinecap="round"
                        />
                      </g>
                    );
                  })}
                </g>
              )}
              {showMist && (
                <g fill="#60A5FA" opacity="0.78">
                  <circle cx="136" cy="96" r="1.9" />
                  <circle cx="156" cy="90" r="1.6" />
                  <circle cx="174" cy="98" r="1.8" />
                  <circle cx="188" cy="92" r="1.5" />
                </g>
              )}
              {showLabels && !isSim && s === 4 && (
                <text x="16" y="106" fontSize="9" fill="#1B663E" fontWeight="700">
                  4–5 cm apart →
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== SEED STARTING ===================== */}
        {lessonId === 'seed_starting' && (() => {
          const showDome = (!sim && s === 2) || (sim ? sim?.prepDone && simDays < 6 : false);
          const grow = sim ? Math.max(0.25, Math.min(1, 0.35 + simDays / 18)) : s === 0 ? 0 : s === 1 ? 0.15 : s === 2 ? 0.38 : s === 3 ? 0.65 : s === 4 ? 0.84 : 1;

          return (
            <g>
              {/* Multi-cell peat tray */}
              <path d="M 52 138 L 268 138 L 256 190 L 64 190 Z" fill="#9A7C5C" stroke="#755A3E" strokeWidth="1.5" />
              <rect x="46" y="132" width="228" height="8" rx="2.5" fill="#B19272" stroke="#755A3E" strokeWidth="1.2" />
              <rect x="64" y="142" width="54" height="44" rx="2" fill="#5A402A" />
              <rect x="133" y="142" width="54" height="44" rx="2" fill="#5A402A" />
              <rect x="202" y="142" width="54" height="44" rx="2" fill="#5A402A" />
              {renderSoilTexture(66, 144, 50, 40, 'potting_mix')}
              {renderSoilTexture(135, 144, 50, 40, 'potting_mix')}
              {renderSoilTexture(204, 144, 50, 40, 'potting_mix')}

              {/* Bottom watering tray */}
              {((!sim && s === 4) || sim?.watering === 'base_deep') && (
                <rect x="52" y="182" width="216" height="10" rx="2" fill="#60A5FA" opacity="0.5" />
              )}

              {/* Seeds & Sprouts in 3 cells */}
              {[91, 160, 229].map((cx, i) => (
                <g key={i}>
                  {s === 1 && !sim ? (
                    <ellipse cx={cx} cy={148 + i * 2} rx="5" ry="3.2" fill="#E3CE9E" />
                  ) : grow > 0.1 ? (
                    <g>
                      <line x1={cx} y1="142" x2={cx} y2={142 - 36 * grow} stroke="#4D8A38" strokeWidth="3.2" strokeLinecap="round" />
                      {grow >= 0.35 && (
                        <>
                          <ellipse cx={cx - 10 * grow} cy={142 - 36 * grow} rx={11 * grow} ry={5.5 * grow} transform={`rotate(-20 ${cx - 10 * grow} ${142 - 36 * grow})`} fill="#62A846" />
                          <ellipse cx={cx + 10 * grow} cy={142 - 36 * grow} rx={11 * grow} ry={5.5 * grow} transform={`rotate(20 ${cx + 10 * grow} ${142 - 36 * grow})`} fill="#509438" />
                        </>
                      )}
                      {grow >= 0.72 && (
                        <ellipse cx={cx} cy={142 - 48 * grow} rx="6" ry="8" fill="#77BE58" />
                      )}
                    </g>
                  ) : null}
                </g>
              ))}

              {/* Clear Humidity Dome */}
              {showDome && (
                <path d="M 48 134 C 48 72, 272 72, 272 134 Z" fill="#DCEEF5" fillOpacity="0.42" stroke="#8EB7C8" strokeWidth="1.6" />
              )}
            </g>
          );
        })()}

        {/* ===================== PROPAGATING CUTTINGS ===================== */}
        {lessonId === 'propagating' && (() => {
          const inSoil = sim ? sim?.potType !== 'glass_jar' : s >= 5;
          const showRoots = sim ? simDays >= 8 && health !== 'failing' : s >= 4;
          const leavesTrimmed = sim ? sim?.prepDone : s >= 2;

          return (
            <g>
              {inSoil ? (
                <>
                  <path d="M 96 108 L 224 108 L 213 192 L 107 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
                  <rect x="91" y="102" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
                  <g clipPath="url(#pot-cavity-std)">
                    <rect x="100" y="122" width="120" height="70" fill="#5A412D" />
                    {renderSoilTexture(102, 122, 116, 68, 'potting_mix')}
                  </g>
                </>
              ) : (
                <>
                  <rect x="120" y="106" width="80" height="86" rx="6" fill="#E3F0F5" stroke="#85AEC0" strokeWidth="1.8" />
                  <g clipPath="url(#glass-jar-clip)">
                    <rect x="120" y="132" width="80" height="60" fill="#7DC4E0" opacity="0.58" />
                    <line x1="122" y1="132" x2="198" y2="132" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.7" />
                  </g>
                </>
              )}

              {/* Cutting Stem & Node */}
              <line x1="160" y1="158" x2="160" y2="60" stroke="#2D784F" strokeWidth="5" strokeLinecap="round" />
              <circle cx="160" cy="146" r="4.5" fill="#469669" stroke="#215B3A" strokeWidth="1.2" />

              {/* Lower leaves if not stripped */}
              {!leavesTrimmed && (
                <g opacity="0.65">
                  <ellipse cx="138" cy="140" rx="14" ry="6" transform="rotate(-14 138 140)" fill="#5C8758" />
                  <ellipse cx="182" cy="140" rx="14" ry="6" transform="rotate(14 182 140)" fill="#5C8758" />
                </g>
              )}

              {/* Top Kept Leaves */}
              <ellipse cx="134" cy="74" rx="18" ry="8.5" transform="rotate(-24 134 74)" fill="#3E915E" />
              <ellipse cx="186" cy="72" rx="18" ry="8.5" transform="rotate(24 186 72)" fill="#317D4F" />
              <ellipse cx="160" cy="54" rx="9" ry="12" fill="#4FA770" />

              {/* Crisp White Node Roots */}
              {showRoots && (
                <g stroke={hasRot ? '#5B4030' : '#F4EBDC'} strokeWidth="2.4" fill="none" strokeLinecap="round">
                  <path d="M 158 146 Q 140 160 134 178" />
                  <path d="M 160 148 Q 156 168 158 184" />
                  <path d="M 162 146 Q 180 162 186 178" />
                </g>
              )}
              {showLabels && !sim && s === 1 && (
                <text x="22" y="148" fontSize="9" fill="#1B663E" fontWeight="700">
                  Cut below node →
                </text>
              )}
            </g>
          );
        })()}

        {/* ===================== GRAFTING ===================== */}
        {lessonId === 'grafting' && (() => {
          const isWrapped = sim ? sim?.prepDone : s >= 4;
          const isJoined = (!sim && s >= 3) || Boolean(sim);
          const scionShift = isJoined ? 0 : -14;

          return (
            <g>
              {/* Potted Rootstock Base */}
              <path d="M 96 126 L 224 126 L 213 192 L 107 192 Z" fill={potFill} stroke={potStroke} strokeWidth="1.5" />
              <rect x="91" y="120" width="138" height="10" rx="3" fill={potRimFill} stroke={potStroke} strokeWidth="1.2" />
              <g clipPath="url(#pot-cavity-std)">
                <rect x="100" y="132" width="120" height="60" fill="#5A412D" />
                {renderSoilTexture(102, 132, 116, 58, 'potting_mix')}
              </g>

              {/* Woody Rootstock Stem with 45° top bevel */}
              <path d="M 149 144 L 149 98 L 171 80 L 171 144 Z" fill="#8C623D" stroke="#624227" strokeWidth="1.3" />
              {/* Thin Green Cambium Line */}
              <line x1="150" y1="97" x2="170" y2="81" stroke="#A3E635" strokeWidth="2.8" />

              {/* Scion Upper Stem with matching bevel */}
              <g transform={`translate(0, ${scionShift})`}>
                <path d="M 149 96 L 171 78 L 171 38 L 149 38 Z" fill="#558438" stroke="#365A21" strokeWidth="1.3" />
                <ellipse cx="132" cy="48" rx="16" ry="7.5" transform="rotate(-22 132 48)" fill="#58963D" />
                <ellipse cx="188" cy="46" rx="16" ry="7.5" transform="rotate(22 188 46)" fill="#66A649" />
              </g>

              {/* Snug Grafting Tape Wrap */}
              {isWrapped && (
                <g>
                  <rect x="142" y="76" width="36" height="24" rx="5" fill="#F2E4C8" stroke="#C7B28A" strokeWidth="1.5" opacity="0.94" />
                  <line x1="143" y1="84" x2="177" y2="84" stroke="#D5C09A" strokeWidth="1.2" />
                  <line x1="143" y1="92" x2="177" y2="92" stroke="#D5C09A" strokeWidth="1.2" />
                </g>
              )}

              {showLabels && !sim && s === 3 && (
                <text x="16" y="88" fontSize="9" fill="#1B663E" fontWeight="700">
                  Align green ring →
                </text>
              )}
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
