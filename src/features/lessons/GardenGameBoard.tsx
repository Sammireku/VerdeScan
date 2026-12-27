// Interactive Cozy Potting Bench Game Board: 2x3 raised-bench plots, animated crop SVG stages,
// seed shop, transplant mini-challenge, organic fertilizer menu, mulch & Badges trophy case.
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Droplet,
  Sprout,
  Sparkles,
  Sun,
  Cloud,
  CloudRain,
  Wind,
  ThermometerSun,
  Lock,
  ArrowUpRight,
  Award,
  Coins,
  Leaf,
  FlaskConical,
  Layers,
  Scissors,
  CheckCircle2,
  X,
  BookOpen,
  RotateCcw,
} from 'lucide-react';
import type { LessonId } from '../../lib/planting-lessons';
import {
  BADGE_DEFS,
  CROP_DEFS,
  CROP_ORDER,
  MULCH_INFO,
  ORGANIC_FERTILIZERS,
  WEATHER_META,
  getLevelInfo,
  type BadgeDefinition,
  type BadgeTier,
  type CropStage,
  type GardenGameState,
  type MulchId,
  type OrganicFertilizerId,
  type PlotState,
  type WeatherType,
} from '../../lib/garden-game';
import { LessonPlantIcon } from './PottingCutawayDiagram';
import { triggerHaptic } from '../../lib/haptics';

const PB_EASE = [0.22, 0.8, 0.24, 1] as const;

export interface FloatingFX {
  id: number;
  plotIndex: number;
  text: string;
  tone: 'xp' | 'water' | 'coin' | 'warn' | 'fert';
}

export interface GardenGameBoardProps {
  state: GardenGameState;
  fxList: FloatingFX[];
  onPlant: (plotIndex: number, cropId: LessonId) => void;
  onWater: (plotIndex: number) => void;
  onTransplant: (plotIndex: number, choseIdeal: boolean) => void;
  onFertilize: (plotIndex: number, fertilizerId: OrganicFertilizerId) => void;
  onMulch: (plotIndex: number, mulchId: Exclude<MulchId, 'none'>) => void;
  onPrep: (plotIndex: number) => void;
  onHarvest: (plotIndex: number) => void;
  onUnlockPlot: (plotIndex: number) => void;
  onAdvanceDay: () => void;
  onOpenLesson: (lessonId: LessonId) => void;
}

export function WeatherGlyph({ weather, className = 'w-4 h-4' }: { weather: WeatherType; className?: string }) {
  if (weather === 'rainy') return <CloudRain className={`${className} text-[#3B82C4]`} />;
  if (weather === 'cloudy') return <Cloud className={`${className} text-[#7A7566]`} />;
  if (weather === 'breezy') return <Wind className={`${className} text-[#5E826E]`} />;
  if (weather === 'heatwave') return <ThermometerSun className={`${className} text-[#C96D2E]`} />;
  return <Sun className={`${className} text-[#D4921D]`} />;
}

/** Crisp illustrated crop growth visual synced to moisture, mulch, transplant & stage */
function PlotCropIllustration({ plot }: { plot: PlotState }) {
  const stage: CropStage = plot.stage;
  const cropId = plot.cropId ?? 'tomatoes';
  const accent = plot.cropId ? CROP_DEFS[plot.cropId].accentColor : '#C94A29';

  // Soil color darkens naturally with higher moisture!
  const soilColor =
    plot.moisture >= 72
      ? '#4A311F'
      : plot.moisture >= 42
      ? '#64452C'
      : plot.moisture >= 18
      ? '#836143'
      : '#A08264';

  const potFill = !plot.transplanted
    ? '#6B7738' // Olive nursery starter pot before transplanting!
    : cropId === 'orchids'
    ? '#CBD9D4'
    : '#C46431';
  const potRim = !plot.transplanted ? '#7E8A44' : cropId === 'orchids' ? '#DCE8E3' : '#D3723E';

  const foliageMain =
    plot.health >= 70 ? '#4B8236' : plot.health >= 40 ? '#849446' : '#9B7B42';
  const foliageHi =
    plot.health >= 70 ? '#74B248' : plot.health >= 40 ? '#A5B257' : '#B59457';

  if (stage === 'empty') {
    return (
      <svg viewBox="0 0 120 96" className="w-full h-24" aria-hidden="true">
        <ellipse cx="60" cy="70" rx="44" ry="15" fill="#DFD5C2" />
        <ellipse cx="60" cy="67" rx="37" ry="12" fill="#8C6B4B" />
        <ellipse cx="60" cy="65" rx="30" ry="8.5" fill="#77583B" />
        <line x1="42" y1="65" x2="78" y2="65" stroke="#5B412A" strokeWidth="1.5" strokeDasharray="3 4" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 96" className="w-full h-24 overflow-visible" aria-hidden="true">
      {/* Ground bench shadow */}
      <ellipse cx="60" cy="85" rx="34" ry="6.5" fill="#D9CEB8" />

      {/* Pot body (transitions from olive nursery cup to larger terracotta pot on transplant!) */}
      {plot.transplanted ? (
        <g>
          <path d="M31 53 L89 53 L81 84 Q60 88 39 84 Z" fill={potFill} />
          <rect x="27" y="47" width="66" height="8" rx="4" fill={potRim} />
          <ellipse cx="60" cy="51" rx="28" ry="5" fill={soilColor} />
        </g>
      ) : (
        <g>
          <path d="M40 58 L80 58 L75 84 Q60 87 45 84 Z" fill={potFill} />
          <rect x="37" y="53" width="46" height="6.5" rx="3" fill={potRim} />
          <ellipse cx="60" cy="56" rx="19" ry="4" fill={soilColor} />
        </g>
      )}

      {/* Mulch layer on top of soil */}
      {plot.mulch === 'straw' && (
        <g stroke="#E3C776" strokeWidth="2.2" strokeLinecap="round">
          <line x1="40" y1="52" x2="54" y2="50" />
          <line x1="56" y1="53" x2="72" y2="50" />
          <line x1="47" y1="54" x2="64" y2="52" />
          <line x1="68" y1="53" x2="80" y2="51" />
        </g>
      )}
      {plot.mulch === 'grit' && (
        <g fill="#B9B2A4">
          <circle cx="44" cy="51" r="2.2" />
          <circle cx="52" cy="53" r="1.9" />
          <circle cx="67" cy="52" r="2.2" />
          <circle cx="75" cy="50.5" r="1.9" />
          <circle cx="58" cy="50" r="1.7" />
        </g>
      )}
      {plot.mulch === 'bark' && (
        <g fill="#7A5236">
          <rect x="41" y="50" width="9" height="3.5" rx="1.2" transform="rotate(-8 45 51)" />
          <rect x="64" y="49.5" width="10" height="3.5" rx="1.2" transform="rotate(10 69 51)" />
          <rect x="52" y="51.5" width="8" height="3" rx="1.2" />
        </g>
      )}

      {/* Stage 1: Seed mound */}
      {stage === 'seed' && (
        <g>
          <ellipse cx="60" cy="53" rx="3.4" ry="2.2" fill="#E8D2A4" />
          <ellipse cx="55" cy="54" rx="2.4" ry="1.8" fill="#D5BC87" />
          <ellipse cx="65" cy="54" rx="2.4" ry="1.8" fill="#D5BC87" />
        </g>
      )}

      {/* Stage 2: Tiny sprout */}
      {stage === 'sprout' && (
        <g>
          <path d="M60 55 Q60 46 60 42" stroke="#5A8C38" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <ellipse cx="53.5" cy="41.5" rx="6.5" ry="3.5" fill={foliageHi} transform="rotate(-22 53.5 41.5)" />
          <ellipse cx="66.5" cy="41.5" rx="6.5" ry="3.5" fill={foliageMain} transform="rotate(22 66.5 41.5)" />
        </g>
      )}

      {/* Stage 3: Leafy Seedling (ready for transplant!) */}
      {stage === 'seedling' && (
        <g>
          <path d="M60 55 Q59 42 60 30" stroke="#4D7F32" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <ellipse cx="50" cy="41" rx="9" ry="4.6" fill={foliageMain} transform="rotate(-26 50 41)" />
          <ellipse cx="70" cy="40" rx="9" ry="4.6" fill={foliageHi} transform="rotate(26 70 40)" />
          <ellipse cx="53" cy="29" rx="7.5" ry="4" fill={foliageHi} transform="rotate(-30 53 29)" />
          <ellipse cx="67" cy="29" rx="7.5" ry="4" fill={foliageMain} transform="rotate(30 67 29)" />
        </g>
      )}

      {/* Stage 4-6: Growing, Flowering & Harvest */}
      {(stage === 'growing' || stage === 'flowering' || stage === 'harvest') && (
        <g>
          <path d="M60 51 Q59 34 60 19" stroke="#3F6E2A" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <path d="M60 38 Q48 34 42 28" stroke="#3F6E2A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M60 35 Q72 31 78 24" stroke="#3F6E2A" strokeWidth="2.4" strokeLinecap="round" fill="none" />

          {/* Lush foliage clusters */}
          <ellipse cx="44" cy="36" rx="11.5" ry="6" fill={foliageMain} transform="rotate(-24 44 36)" />
          <ellipse cx="76" cy="35" rx="11.5" ry="6" fill={foliageHi} transform="rotate(22 76 35)" />
          <ellipse cx="46" cy="23" rx="10" ry="5.5" fill={foliageHi} transform="rotate(-30 46 23)" />
          <ellipse cx="74" cy="22" rx="10" ry="5.5" fill={foliageMain} transform="rotate(28 74 22)" />
          <ellipse cx="60" cy="17" rx="9" ry="5.5" fill={foliageHi} />

          {/* Lavender flower spikes */}
          {cropId === 'lavender' && (stage === 'flowering' || stage === 'harvest') && (
            <g fill={accent}>
              <rect x="49" y="5" width="4.5" height="12" rx="2.2" transform="rotate(-12 51 11)" />
              <rect x="58" y="2" width="5" height="14" rx="2.5" />
              <rect x="67" y="6" width="4.5" height="12" rx="2.2" transform="rotate(14 69 12)" />
            </g>
          )}

          {/* Blossoms on Flowering stage */}
          {stage === 'flowering' && cropId !== 'lavender' && (
            <g>
              <circle cx="48" cy="24" r="3.6" fill="#FBE68A" stroke="#E0A729" strokeWidth="1" />
              <circle cx="72" cy="23" r="3.6" fill="#FBE68A" stroke="#E0A729" strokeWidth="1" />
              <circle cx="60" cy="14" r="3.2" fill="#FFF7D6" stroke="#E0A729" strokeWidth="1" />
            </g>
          )}

          {/* Ripe Harvest fruits! */}
          {stage === 'harvest' && cropId !== 'lavender' && (
            <g>
              <circle cx="47" cy="29" r="5.5" fill={accent} />
              <circle cx="45.2" cy="27.2" r="1.6" fill="#FFFFFF" fillOpacity="0.45" />
              <circle cx="72" cy="28" r="5.6" fill={accent} />
              <circle cx="70.2" cy="26.2" r="1.6" fill="#FFFFFF" fillOpacity="0.45" />
              <circle cx="60" cy="22" r="5.2" fill={accent} />
              <circle cx="58.3" cy="20.4" r="1.4" fill="#FFFFFF" fillOpacity="0.45" />
              {/* Subtle golden sparkle dots */}
              <circle cx="38" cy="14" r="2" fill="#E8B93A" />
              <circle cx="82" cy="16" r="2.2" fill="#E8B93A" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

export function GardenGameBoard({
  state,
  fxList,
  onPlant,
  onWater,
  onTransplant,
  onFertilize,
  onMulch,
  onPrep,
  onHarvest,
  onUnlockPlot,
  onAdvanceDay,
  onOpenLesson,
}: GardenGameBoardProps) {
  const [selectedPlotIdx, setSelectedPlotIdx] = useState<number>(0);
  const [drawer, setDrawer] = useState<'none' | 'seeds' | 'transplant' | 'fertilizer' | 'mulch'>('none');

  const plot = state.plots[selectedPlotIdx] ?? state.plots[0];
  const crop = plot.cropId ? CROP_DEFS[plot.cropId] : null;
  const levelInfo = getLevelInfo(state.xp);
  const weatherMeta = WEATHER_META[state.weather];

  const stageLabel = (p: PlotState): string => {
    if (!p.unlocked) return 'Locked';
    if (!p.cropId) return 'Empty';
    if (p.stage === 'harvest') return 'Ready!';
    if (p.stage === 'seedling' && !p.transplanted) return 'Transplant';
    if (p.stage === 'seed') return 'Seed';
    if (p.stage === 'sprout') return 'Sprout';
    if (p.stage === 'flowering') return 'Flowering';
    return 'Growing';
  };

  // Determine shuffled transplant options deterministically per plot/day so it feels fresh
  const idealFirst = (plot.index + state.day) % 2 === 0;

  return (
    <div className="space-y-3.5">
      {/* Compact Weather & Advance Day Strip */}
      <div className="bg-[#FBF8F1] rounded-2xl border border-[#E2D9C8] p-3 flex items-center justify-between gap-2.5 shadow-2xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#F2ECE0] border border-[#E5DEC9] flex items-center justify-center shrink-0">
            <WeatherGlyph weather={state.weather} className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#5E6130] tabular-nums">
              Day {state.day} · {weatherMeta.label}
            </p>
            <p className="text-[12px] text-[#4F4B41] truncate">{weatherMeta.tip}</p>
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            triggerHaptic('tap');
            setDrawer('none');
            onAdvanceDay();
          }}
          className="h-10 px-3.5 rounded-xl bg-[#5C5F26] hover:bg-[#4A4D1E] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 shadow-xs transition-colors"
        >
          <Sun className="w-3.5 h-3.5" />
          <span>Next Day</span>
        </motion.button>
      </div>

      {/* 2 x 3 INTERACTIVE POTTING BENCH PLOTS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {state.plots.map((p) => {
          const isSelected = p.index === selectedPlotIdx;
          const pCrop = p.cropId ? CROP_DEFS[p.cropId] : null;
          const needsTransplant = p.unlocked && p.stage === 'seedling' && !p.transplanted;
          const isRipe = p.unlocked && p.stage === 'harvest';
          const isDry = p.unlocked && Boolean(p.cropId) && p.moisture < 24;
          const plotFx = fxList.filter((f) => f.plotIndex === p.index);

          return (
            <motion.button
              key={p.index}
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => {
                triggerHaptic('tap');
                setSelectedPlotIdx(p.index);
                if (!p.unlocked) {
                  setDrawer('none');
                } else if (!p.cropId) {
                  setDrawer('seeds');
                } else if (needsTransplant) {
                  setDrawer('transplant');
                } else {
                  setDrawer('none');
                }
              }}
              className={`relative rounded-2xl border p-2.5 text-left transition-all flex flex-col justify-between min-h-[164px] ${
                isSelected
                  ? 'bg-[#FFFDF8] border-[#5C5F26] ring-2 ring-[#5C5F26]/20 shadow-sm'
                  : p.unlocked
                  ? 'bg-[#FBF8F1] border-[#E2D9C8] hover:bg-[#FFFDF8]'
                  : 'bg-[#EDE6D8] border-[#DDD4C2] border-dashed'
              }`}
            >
              {/* Floating Reward Popups */}
              <AnimatePresence>
                {plotFx.map((fx) => (
                  <motion.span
                    key={fx.id}
                    initial={{ opacity: 0, y: 12, scale: 0.85 }}
                    animate={{ opacity: 1, y: -18, scale: 1 }}
                    exit={{ opacity: 0, y: -36 }}
                    transition={{ duration: 0.7, ease: PB_EASE }}
                    className={`pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded-full text-[10.5px] font-bold whitespace-nowrap shadow-sm ${
                      fx.tone === 'coin'
                        ? 'bg-[#F6E1BF] text-[#8F4A12]'
                        : fx.tone === 'water'
                        ? 'bg-[#E1F1FC] text-[#1E5F96]'
                        : fx.tone === 'fert'
                        ? 'bg-[#E6F4EC] text-[#1B663E]'
                        : fx.tone === 'warn'
                        ? 'bg-[#FDF1F0] text-[#991B1B]'
                        : 'bg-[#343818] text-white'
                    }`}
                  >
                    {fx.text}
                  </motion.span>
                ))}
              </AnimatePresence>

              {/* Top plot status row */}
              <div className="flex items-center justify-between gap-1 w-full">
                <span className="text-[10.5px] font-bold text-[#6B6657] truncate">
                  {pCrop ? pCrop.shortName : `Plot ${p.index + 1}`}
                </span>
                {p.unlocked && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-bold leading-none shrink-0 ${
                      isRipe
                        ? 'bg-[#C96D2E] text-white'
                        : needsTransplant
                        ? 'bg-[#F6E1BF] text-[#9A4E15]'
                        : isDry
                        ? 'bg-[#FDF1F0] text-[#991B1B]'
                        : p.cropId
                        ? 'bg-[#EAE3D3] text-[#4C483A]'
                        : 'bg-[#EAE3D3] text-[#6B6657]'
                    }`}
                  >
                    {isDry && !isRipe && !needsTransplant ? 'Dry!' : stageLabel(p)}
                  </span>
                )}
              </div>

              {/* Center Crop Illustration or Locked State */}
              {!p.unlocked ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-1.5 py-3 text-center">
                  <div className="w-10 h-10 rounded-full bg-[#E1D8C5] flex items-center justify-center text-[#6B6657]">
                    <Lock className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] font-bold text-[#4C483A] tabular-nums inline-flex items-center gap-1">
                    <Coins className="w-3 h-3 text-[#B47A17]" />
                    <span>{p.unlockCost}</span>
                  </p>
                </div>
              ) : (
                <motion.div
                  animate={isRipe ? { y: [0, -3, 0] } : undefined}
                  transition={isRipe ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } : undefined}
                  className="my-0.5"
                >
                  <PlotCropIllustration plot={p} />
                </motion.div>
              )}

              {/* Bottom Micro Gauges */}
              {p.unlocked && p.cropId ? (
                <div className="space-y-1 w-full">
                  <div className="w-full h-1.5 rounded-full bg-[#EAE2D3] overflow-hidden">
                    <motion.div
                      initial={false}
                      animate={{ width: `${p.growth}%` }}
                      transition={{ duration: 0.3 }}
                      className={`h-full rounded-full ${isRipe ? 'bg-[#C96D2E]' : 'bg-[#5C5F26]'}`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-semibold tabular-nums text-[#676253]">
                    <span className={p.moisture < 24 ? 'text-[#B91C1C]' : 'text-[#2D6EA4]'}>
                      💧 {p.moisture}%
                    </span>
                    <span className="text-[#5C5F26]">🌿 {p.nutrients}%</span>
                  </div>
                </div>
              ) : p.unlocked ? (
                <p className="text-[10.5px] font-semibold text-[#5C5F26] text-center">
                  Tap to plant seed
                </p>
              ) : (
                <p className="text-[10px] font-medium text-[#6B6657] text-center">Tap to expand</p>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* SELECTED PLOT CARE & ACTION DECK */}
      <div className="bg-[#FBF8F1] rounded-2xl border border-[#E2D9C8] p-3.5 space-y-3 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {crop ? (
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: crop.tintBg }}
              >
                <LessonPlantIcon lessonId={crop.id} className="w-7 h-7" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-xl bg-[#EFE8D9] flex items-center justify-center text-[#5C5F26] shrink-0">
                <Sprout className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#2F3218] truncate">
                {!plot.unlocked
                  ? `Locked Plot #${plot.index + 1}`
                  : crop
                  ? `${crop.name} · Plot ${plot.index + 1}`
                  : `Empty Plot #${plot.index + 1}`}
              </p>
              <p className="text-[11.5px] text-[#625D52] truncate">
                {!plot.unlocked
                  ? `Expand your bench for ${plot.unlockCost} coins (+25 XP)`
                  : crop
                  ? `Growth ${plot.growth}% · Health ${plot.health}%${
                      plot.yieldBonusPct > 0 ? ` · +${plot.yieldBonusPct}% yield` : ''
                    }`
                  : 'Choose a seed packet to start growing'}
              </p>
            </div>
          </div>

          {crop && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onOpenLesson(crop.id);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-[#F1ECE0] border border-[#E4DDCE] text-[11px] font-semibold text-[#3C3A2C] inline-flex items-center gap-1 shrink-0"
            >
              <BookOpen className="w-3 h-3 text-[#5C5F26]" />
              <span>Guide</span>
            </button>
          )}
        </div>

        {/* Action Buttons */}
        {!plot.unlocked ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            disabled={state.coins < plot.unlockCost}
            onClick={() => {
              triggerHaptic('success');
              onUnlockPlot(plot.index);
            }}
            className="w-full h-12 rounded-2xl bg-[#C96D2E] hover:bg-[#B45E23] disabled:opacity-45 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <Coins className="w-4 h-4" />
            <span>
              Unlock Plot #{plot.index + 1} ({plot.unlockCost} coins)
            </span>
          </motion.button>
        ) : !crop ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              triggerHaptic('tap');
              setDrawer((d) => (d === 'seeds' ? 'none' : 'seeds'));
            }}
            className="w-full h-12 rounded-2xl bg-[#1A3B29] hover:bg-[#143021] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <Sprout className="w-4 h-4 text-[#78C441]" />
            <span>Pick a Seed Packet</span>
          </motion.button>
        ) : plot.stage === 'harvest' ? (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              triggerHaptic('success');
              setDrawer('none');
              onHarvest(plot.index);
            }}
            className="w-full h-12 rounded-2xl bg-[#C96D2E] hover:bg-[#B45E23] text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>
              Harvest {crop.name} (+{crop.xpOnHarvest} XP)
            </span>
          </motion.button>
        ) : (
          <div className="space-y-2">
            {/* Highlighted Transplant CTA when seedling is ready */}
            {plot.stage === 'seedling' && !plot.transplanted && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  triggerHaptic('tap');
                  setDrawer('transplant');
                }}
                className="w-full h-11 rounded-xl bg-[#C96D2E] hover:bg-[#B45E23] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-xs"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Transplant Seedling (+28 XP bonus)</span>
              </motion.button>
            )}

            <div className="grid grid-cols-4 gap-1.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  triggerHaptic('tap');
                  onWater(plot.index);
                }}
                className="flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl bg-[#EBF4FC] hover:bg-[#DCEBF9] border border-[#C6DFF3] text-[#1D5B8F] text-[11px] font-bold min-h-[54px]"
              >
                <Droplet className="w-4 h-4" />
                <span>Water</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  triggerHaptic('tap');
                  setDrawer((d) => (d === 'fertilizer' ? 'none' : 'fertilizer'));
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] font-bold min-h-[54px] transition-colors ${
                  drawer === 'fertilizer'
                    ? 'bg-[#1A3B29] border-[#1A3B29] text-white'
                    : 'bg-[#EDF7F1] hover:bg-[#DFEFE5] border-[#C1E0CD] text-[#1B663E]'
                }`}
              >
                <FlaskConical className="w-4 h-4" />
                <span>Feed</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  triggerHaptic('tap');
                  setDrawer((d) => (d === 'mulch' ? 'none' : 'mulch'));
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] font-bold min-h-[54px] transition-colors ${
                  drawer === 'mulch'
                    ? 'bg-[#5C5F26] border-[#5C5F26] text-white'
                    : 'bg-[#F8F1E2] hover:bg-[#EFE5CF] border-[#E4D5B8] text-[#6B541B]'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Mulch</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.94 }}
                disabled={plot.prepDone}
                onClick={() => {
                  triggerHaptic('success');
                  onPrep(plot.index);
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-xl border text-[11px] font-bold min-h-[54px] ${
                  plot.prepDone
                    ? 'bg-[#EFEAE0] border-[#DFD6C6] text-[#837D6F]'
                    : 'bg-[#F6EFEA] hover:bg-[#ECE1D8] border-[#E1CFC3] text-[#7D4424]'
                }`}
              >
                {plot.prepDone ? (
                  <CheckCircle2 className="w-4 h-4 text-[#5C5F26]" />
                ) : (
                  <Scissors className="w-4 h-4" />
                )}
                <span>{plot.prepDone ? 'Prepped' : 'Prep'}</span>
              </motion.button>
            </div>
          </div>
        )}

        {/* Contextual Drawers: Seeds, Transplant Challenge, Organic Fertilizer, Mulch */}
        <AnimatePresence mode="wait">
          {drawer === 'seeds' && plot.unlocked && !crop && (
            <motion.div
              key="drawer-seeds"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: PB_EASE }}
              className="overflow-hidden border-t border-[#ECE4D5] pt-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#2F3218]">Seed Packets</p>
                <button
                  type="button"
                  onClick={() => setDrawer('none')}
                  className="p-1 text-[#6B6657] hover:text-[#2F3218]"
                  aria-label="Close seed picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {CROP_ORDER.map((id) => {
                  const def = CROP_DEFS[id];
                  const locked = levelInfo.level < def.unlockLevel;
                  const affordable = state.coins >= def.seedCost;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={locked || !affordable}
                      onClick={() => {
                        triggerHaptic('success');
                        onPlant(plot.index, id);
                        setDrawer('none');
                      }}
                      className="flex items-center gap-2 p-2 rounded-xl border border-[#E5DEC9] bg-white hover:bg-[#F7F2E8] disabled:opacity-45 text-left transition-colors"
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                        style={{ backgroundColor: def.tintBg }}
                      >
                        <LessonPlantIcon lessonId={id} className="w-7 h-7" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[12px] font-bold text-[#2F3218] truncate">
                          {def.shortName}
                        </p>
                        <p className="text-[10.5px] font-semibold text-[#6A6454] tabular-nums">
                          {locked ? `Lv ${def.unlockLevel}` : `${def.seedCost} → ${def.sellValue}c`}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {drawer === 'transplant' && crop && !plot.transplanted && (
            <motion.div
              key="drawer-transplant"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: PB_EASE }}
              className="overflow-hidden border-t border-[#ECE4D5] pt-3 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-bold text-[#2F3218] leading-snug">
                  {crop.transplantPrompt}
                </p>
                <button
                  type="button"
                  onClick={() => setDrawer('none')}
                  className="p-0.5 text-[#6B6657]"
                  aria-label="Close transplant quiz"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                {(idealFirst
                  ? [
                      { label: crop.transplantCorrect, ideal: true },
                      { label: crop.transplantWrong, ideal: false },
                    ]
                  : [
                      { label: crop.transplantWrong, ideal: false },
                      { label: crop.transplantCorrect, ideal: true },
                    ]
                ).map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      triggerHaptic(opt.ideal ? 'success' : 'tap');
                      onTransplant(plot.index, opt.ideal);
                      setDrawer('none');
                    }}
                    className="w-full p-2.5 rounded-xl border border-[#DFD6C6] bg-white hover:bg-[#F3ECE0] text-left text-xs font-semibold text-[#2F3218] transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {drawer === 'fertilizer' && crop && (
            <motion.div
              key="drawer-fert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: PB_EASE }}
              className="overflow-hidden border-t border-[#ECE4D5] pt-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#2F3218]">Organic Fertilizers</p>
                <button
                  type="button"
                  onClick={() => setDrawer('none')}
                  className="p-1 text-[#6B6657]"
                  aria-label="Close fertilizer picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {ORGANIC_FERTILIZERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    disabled={state.coins < f.cost}
                    onClick={() => {
                      triggerHaptic('success');
                      onFertilize(plot.index, f.id);
                      setDrawer('none');
                    }}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#E5DEC9] bg-white hover:bg-[#F4F8F4] disabled:opacity-45 text-left"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: f.color }}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#2F3218] truncate">{f.name}</p>
                        <p className="text-[10.5px] text-[#625D52] truncate">{f.note}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-[#9A4E15] tabular-nums shrink-0">
                      {f.cost}c
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {drawer === 'mulch' && crop && (
            <motion.div
              key="drawer-mulch"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: PB_EASE }}
              className="overflow-hidden border-t border-[#ECE4D5] pt-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#2F3218]">Apply Surface Mulch</p>
                <button
                  type="button"
                  onClick={() => setDrawer('none')}
                  className="p-1 text-[#6B6657]"
                  aria-label="Close mulch picker"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['straw', 'grit', 'bark'] as Exclude<MulchId, 'none'>[]).map((mid) => {
                  const info = MULCH_INFO[mid];
                  const active = plot.mulch === mid;
                  return (
                    <button
                      key={mid}
                      type="button"
                      disabled={active || state.coins < info.cost}
                      onClick={() => {
                        triggerHaptic('tap');
                        onMulch(plot.index, mid);
                        setDrawer('none');
                      }}
                      className={`p-2 rounded-xl border text-center disabled:opacity-50 ${
                        active
                          ? 'bg-[#5C5F26] border-[#5C5F26] text-white'
                          : 'bg-white border-[#E5DEC9] text-[#2F3218] hover:bg-[#F7F2E8]'
                      }`}
                    >
                      <span
                        className="block w-5 h-2 rounded-full mx-auto mb-1"
                        style={{ backgroundColor: info.swatch }}
                      />
                      <p className="text-[11px] font-bold">{info.name}</p>
                      <p className="text-[10px] opacity-80 tabular-nums">
                        {active ? 'Active' : `${info.cost}c`}
                      </p>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Last-Action Note */}
      <p className="text-[12px] text-[#5C5947] px-1 flex items-center gap-1.5">
        <Leaf className="w-3.5 h-3.5 text-[#5C5F26] shrink-0" />
        <span>{state.lastActionNote}</span>
      </p>
    </div>
  );
}

// ==================== GAMIFIED BADGES & TROPHY CASE ====================
const TIER_STYLES: Record<BadgeTier, { bg: string; ring: string; text: string; badge: string }> = {
  bronze: {
    bg: 'bg-[#F8EFE4]',
    ring: 'border-[#E0C29F]',
    text: 'text-[#8C5422]',
    badge: 'bg-[#C9864C]',
  },
  silver: {
    bg: 'bg-[#F0F3F2]',
    ring: 'border-[#C8D1CE]',
    text: 'text-[#445450]',
    badge: 'bg-[#6F827D]',
  },
  gold: {
    bg: 'bg-[#FCF5E1]',
    ring: 'border-[#E6CE82]',
    text: 'text-[#8C6812]',
    badge: 'bg-[#D19E24]',
  },
};

export function GardenBadgesPanel({
  state,
  onResetGame,
}: {
  state: GardenGameState;
  onResetGame: () => void;
}) {
  const unlockedSet = new Set(state.unlockedBadgeIds);
  const levelInfo = getLevelInfo(state.xp);

  const tierIcon = (b: BadgeDefinition) => {
    if (b.tier === 'gold') return <Sparkles className="w-4 h-4 text-white" />;
    if (b.category === 'care') return <Droplet className="w-4 h-4 text-white" />;
    if (b.category === 'collection') return <Sprout className="w-4 h-4 text-white" />;
    return <Award className="w-4 h-4 text-white" />;
  };

  return (
    <div className="space-y-4">
      {/* Gardener Rank Summary Card */}
      <div className="bg-[#1A3B29] text-white rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#B9DF9E]">
              Gardener Rank · Lv {levelInfo.level}
            </p>
            <h2 className="text-xl font-bold leading-tight">{levelInfo.title}</h2>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold tabular-nums leading-none">
              {unlockedSet.size}/{BADGE_DEFS.length}
            </p>
            <p className="text-[10.5px] text-stone-300 mt-0.5">badges earned</p>
          </div>
        </div>

        <div className="space-y-1">
          <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#78C441] rounded-full"
              initial={false}
              animate={{ width: `${levelInfo.pct}%` }}
              transition={{ duration: 0.45, ease: PB_EASE }}
            />
          </div>
          <p className="text-[11px] text-stone-200 tabular-nums">
            {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP to Level {levelInfo.level + 1} ·{' '}
            {state.stats.cropsHarvested} harvested · {state.stats.idealTransplants} clean transplants
          </p>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {BADGE_DEFS.map((b) => {
          const earned = unlockedSet.has(b.id);
          const value = b.getValue(state.stats, state);
          const pct = Math.min(100, Math.round((value / b.goal) * 100));
          const style = TIER_STYLES[b.tier];

          return (
            <div
              key={b.id}
              className={`rounded-2xl border p-3.5 flex items-start gap-3 transition-all ${
                earned
                  ? `${style.bg} ${style.ring} shadow-2xs`
                  : 'bg-[#FBF8F1] border-[#E5DEC9] opacity-80'
              }`}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  earned ? style.badge : 'bg-[#D5CEBF]'
                }`}
              >
                {tierIcon(b)}
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        earned ? style.text : 'text-[#7A7566]'
                      }`}
                    >
                      {b.tier} · {earned ? 'Unlocked' : 'In progress'}
                    </p>
                    <p className="text-sm font-bold text-[#2F3218] leading-snug">{b.title}</p>
                  </div>
                  <span className="text-[11px] font-bold tabular-nums text-[#5C5947] shrink-0">
                    {Math.min(value, b.goal)}/{b.goal}
                  </span>
                </div>
                <p className="text-xs text-[#544F42] leading-snug">{b.description}</p>
                <div className="w-full h-1.5 bg-white/75 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${earned ? style.badge : 'bg-[#A6A090]'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Harvest Collection Row */}
      <div className="bg-[#FBF8F1] rounded-2xl border border-[#E2D9C8] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-xs font-bold text-[#2F3218]">Crop Collection</p>
          <span className="text-[11px] font-semibold text-[#625D52] tabular-nums">
            {state.stats.uniqueCropsHarvested.length}/{CROP_ORDER.length} grown
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {CROP_ORDER.map((id) => {
            const def = CROP_DEFS[id];
            const count = state.stats.harvestsByCrop[id] ?? 0;
            return (
              <div
                key={id}
                className={`rounded-xl border p-2 text-center ${
                  count > 0
                    ? 'bg-white border-[#DDD4C4]'
                    : 'bg-[#F0EBE1] border-[#E5DEC9] opacity-50 grayscale'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg mx-auto flex items-center justify-center mb-1"
                  style={{ backgroundColor: def.tintBg }}
                >
                  <LessonPlantIcon lessonId={id} className="w-8 h-8" />
                </div>
                <p className="text-[10.5px] font-bold text-[#2F3218] truncate">{def.shortName}</p>
                <p className="text-[10px] text-[#6B6657] tabular-nums">×{count}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onResetGame}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6657] hover:text-[#2F3218] min-h-[40px] px-2"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Start fresh garden</span>
        </button>
      </div>
    </div>
  );
}
