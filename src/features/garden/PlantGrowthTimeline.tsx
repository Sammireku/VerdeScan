// T-090: Horizontal Growth Stage Timeline Component for PlantsView
// Displays the 5 developmental stages (Seedling, Vegetative, Flowering, Fruiting, Mature)
// with visual track, current stage highlight, AI-detected botanical markers from /api/plant/identify,
// and interactive stage care protocols.
import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Calendar,
  Layers,
  Sun,
  Droplets,
  ShieldAlert,
  Loader2,
  Camera,
  Check,
  ChevronRight,
  Info,
} from 'lucide-react';
import type { Plant, PlantGrowthMilestone, PlantLifeStage } from '@verdescan/shared';
import { triggerHaptic } from '../../lib/haptics';

export interface PlantGrowthTimelineProps {
  plant: Plant;
  milestones: PlantGrowthMilestone[];
  onStageChange?: (newStage: PlantLifeStage) => void;
  onLogMilestoneClick?: () => void;
  onVerifyWithAi?: () => Promise<void>;
  isAiAnalyzing?: boolean;
}

export interface StageInfo {
  id: PlantLifeStage;
  label: string;
  sublabel: string;
  icon: string;
  cues: string[];
  care: {
    sunlight: string;
    watering: string;
    nutrition: string;
    watchouts: string;
  };
}

export const STAGES_CONFIG: StageInfo[] = [
  {
    id: 'seedling',
    label: 'Seedling',
    sublabel: 'Sprout & Cotyledons',
    icon: '🌱',
    cues: ['Smooth cotyledons open', 'First true leaves emerging', 'Hypocotyl stem lengthening'],
    care: {
      sunlight: 'Gentle, bright light (14-16 hrs under nursery lights or warm windowsill)',
      watering: 'Bottom-water gently; keep potting mix moist but never saturated',
      nutrition: 'Zero or 1/4 strength dilute organic seaweed extract only',
      watchouts: 'Damping-off fungus at soil line and stem legginess',
    },
  },
  {
    id: 'vegetative',
    label: 'Vegetative',
    sublabel: 'Canopy & Branches',
    icon: '🌿',
    cues: ['Rapid foliar expansion', 'Lateral branch/sucker development', 'Deep chlorophyll coloration'],
    care: {
      sunlight: '6-8+ hours of direct daily sunlight or high PAR light',
      watering: 'Deep root zone hydration 2-3x weekly when top 2cm dries',
      nutrition: 'High nitrogen organic compost tea, fish emulsion or rich loam',
      watchouts: 'Bottom leaf splash pathogens and aphid/whitefly colonization',
    },
  },
  {
    id: 'flowering',
    label: 'Flowering',
    sublabel: 'Buds & Anthesis',
    icon: '🌸',
    cues: ['Floral trusses visible', 'Yellow/white open blossoms', 'Active anthers shedding pollen'],
    care: {
      sunlight: 'Full sunlight to sustain fertile pollen release and flower retention',
      watering: 'Strictly even moisture; drought spikes trigger flower abortion',
      nutrition: 'Shift to high phosphorus and potassium feed (bone meal, wood ash tea)',
      watchouts: 'Night temperatures <13°C or >32°C causing flower drop',
    },
  },
  {
    id: 'fruiting',
    label: 'Fruiting',
    sublabel: 'Pod / Berry Sizing',
    icon: '🍅',
    cues: ['Enlarging green fruit pods', 'Firm pericarp expansion', 'Breaker color shift starting'],
    care: {
      sunlight: 'Direct sunlight; protect fruit from sunscald with adequate foliage',
      watering: 'Consistent irrigation; fluctuations cause blossom-end rot and cracking',
      nutrition: 'Calcium availability and steady potassium supplementation',
      watchouts: 'Caterpillar bores, stink bugs, and blossom-end rot on fruit tips',
    },
  },
  {
    id: 'mature',
    label: 'Mature',
    sublabel: 'Adult / Harvest Ready',
    icon: '🌳',
    cues: ['Full cultivar coloration', 'Aromatic natural aroma', 'Easy pedicel snap or woody crown'],
    care: {
      sunlight: 'Full daylight to concentrate flavors and lycopene synthesis',
      watering: 'Taper watering slightly 48h before picking to concentrate sugars',
      nutrition: 'Top-dress mulch layer; clear fallen leaf debris',
      watchouts: 'Fruit skin splitting if heavy rain follows a dry phase',
    },
  },
];

export function PlantGrowthTimeline({
  plant,
  milestones,
  onStageChange,
  onLogMilestoneClick,
  onVerifyWithAi,
  isAiAnalyzing = false,
}: PlantGrowthTimelineProps) {
  // Current active stage derived from plant or default to 'vegetative'
  const currentStage: PlantLifeStage = plant.currentStage || 'vegetative';
  const currentStageIndex = STAGES_CONFIG.findIndex((s) => s.id === currentStage);

  // Inspector tab to view info for any selected stage
  const [inspectedStageId, setInspectedStageId] = useState<PlantLifeStage>(currentStage);
  const inspectedStage = STAGES_CONFIG.find((s) => s.id === inspectedStageId) || STAGES_CONFIG[0];

  // Count photos per stage in longitudinal log
  const stagePhotoCounts = React.useMemo(() => {
    const counts: Record<PlantLifeStage, number> = {
      seedling: 0,
      vegetative: 0,
      flowering: 0,
      fruiting: 0,
      mature: 0,
    };
    for (const m of milestones) {
      if (counts[m.stage] !== undefined) {
        counts[m.stage] += 1;
      }
    }
    return counts;
  }, [milestones]);

  const handleStageClick = (stageId: PlantLifeStage) => {
    triggerHaptic('tap');
    setInspectedStageId(stageId);
  };

  const handleSetCurrentStage = (stageId: PlantLifeStage) => {
    triggerHaptic('success');
    if (onStageChange) {
      onStageChange(stageId);
    }
  };

  // Progress percentage (0% for seedling, 100% for mature)
  const progressPercent = Math.round((currentStageIndex / (STAGES_CONFIG.length - 1)) * 100);

  return (
    <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-4">
      {/* 1. HEADER: CURRENT STAGE & AI VERIFICATION BADGE */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
              <span>Growth Stage Timeline</span>
            </span>
            <span className="bg-[#D8F3DC] text-[#1A3B29] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
              <span>Stage {currentStageIndex + 1} of 5</span>
              <span>•</span>
              <span className="capitalize">{currentStage}</span>
            </span>
          </div>
          <p className="text-[11px] text-[#5E6D65] mt-0.5">
            Longitudinal developmental progression tracked via botanical milestones &amp; AI vision
          </p>
        </div>

        {/* AI Verify Button */}
        {onVerifyWithAi && (
          <button
            type="button"
            onClick={onVerifyWithAi}
            disabled={isAiAnalyzing}
            className="touch-target text-xs font-bold bg-[#E8F5E9] hover:bg-[#D8F3DC] text-[#2D6A4F] border border-[#A3D995] px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 active:scale-95 disabled:opacity-60 shadow-2xs"
            title="Scan with /api/plant/identify"
          >
            {isAiAnalyzing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Analyzing Stage...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>Verify with AI</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* 2. HORIZONTAL TIMELINE TRACK (Interactive 5-node stepper) */}
      <div className="pt-2 pb-1 relative">
        {/* Background Track Line */}
        <div className="absolute top-6 left-6 right-6 h-1.5 bg-[#E6EBE4] rounded-full z-0" />

        {/* Active Progress Line */}
        <div
          className="absolute top-6 left-6 h-1.5 bg-gradient-to-r from-[#2D6A4F] to-[#78C441] rounded-full z-0 transition-all duration-500"
          style={{ width: `calc(${progressPercent}% * (100% - 48px) / 100)` }}
        />

        {/* 5 Stage Nodes */}
        <div className="relative z-10 grid grid-cols-5 gap-1">
          {STAGES_CONFIG.map((stage, idx) => {
            const isCurrent = stage.id === currentStage;
            const isCompleted = idx < currentStageIndex;
            const isInspected = stage.id === inspectedStageId;
            const photoCount = stagePhotoCounts[stage.id];

            return (
              <div key={stage.id} className="flex flex-col items-center">
                {/* Node Button */}
                <button
                  type="button"
                  onClick={() => handleStageClick(stage.id)}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all relative touch-target ${
                    isCurrent
                      ? 'bg-[#1A3B29] text-white ring-4 ring-[#78C441]/40 shadow-md scale-105'
                      : isCompleted
                      ? 'bg-[#78C441] text-white shadow-xs'
                      : 'bg-white border-2 border-[#E6EBE4] text-stone-400 hover:border-stone-400'
                  } ${isInspected ? 'ring-2 ring-[#19201D]' : ''}`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 stroke-[3]" />
                  ) : (
                    <span className="text-base select-none">{stage.icon}</span>
                  )}

                  {/* Photo count pill */}
                  {photoCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-[#182635] text-white text-[9px] font-mono px-1 rounded-full border border-white">
                      {photoCount}p
                    </span>
                  )}
                </button>

                {/* Labels */}
                <div
                  onClick={() => handleStageClick(stage.id)}
                  className="mt-2 text-center cursor-pointer select-none"
                >
                  <p
                    className={`text-[11px] font-black leading-tight truncate w-16 ${
                      isCurrent
                        ? 'text-[#1A3B29]'
                        : isCompleted
                        ? 'text-[#2D6A4F]'
                        : 'text-stone-400'
                    }`}
                  >
                    {stage.label}
                  </p>
                  <span
                    className={`text-[9px] font-medium leading-tight hidden sm:block ${
                      isCurrent ? 'text-[#78C441] font-bold' : 'text-stone-400'
                    }`}
                  >
                    {isCurrent ? 'Current' : isCompleted ? 'Completed' : 'Pending'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. INSPECTED STAGE DETAILS CARD */}
      <div className="bg-[#F6F8F5] rounded-2xl p-4 border border-[#E6EBE4] space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-[#E6EBE4] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="text-xl">{inspectedStage.icon}</span>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="text-xs font-black text-[#19201D] uppercase tracking-wide">
                  {inspectedStage.label} Stage Details
                </h4>
                {inspectedStage.id === currentStage && (
                  <span className="bg-[#78C441] text-white text-[9px] font-extrabold px-1.5 py-0.2 rounded-full uppercase">
                    Active
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#5E6D65]">{inspectedStage.sublabel}</p>
            </div>
          </div>

          {/* Quick Mark Stage action */}
          {inspectedStage.id !== currentStage && onStageChange && (
            <button
              type="button"
              onClick={() => handleSetCurrentStage(inspectedStage.id)}
              className="text-[11px] font-bold text-[#2D6A4F] bg-[#D8F3DC] hover:bg-[#c3ebd0] px-2.5 py-1 rounded-xl transition-all touch-target"
            >
              Set as Current Stage
            </button>
          )}
        </div>

        {/* Visual Cues */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-black text-[#5E6D65] uppercase tracking-wider flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-[#78C441]" />
            <span>Key Visual Ripening &amp; Botanical Markers:</span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
            {inspectedStage.cues.map((cue, idx) => (
              <div
                key={idx}
                className="text-[11px] text-[#19201D] bg-white p-2 rounded-xl border border-[#E6EBE4] flex items-center gap-1.5 shadow-2xs"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#78C441] shrink-0" />
                <span className="leading-tight">{cue}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Stage Care Protocol Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
          <div className="bg-white p-2.5 rounded-xl border border-[#E6EBE4] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-[#92400E]">
              <Sun className="w-3 h-3 text-[#D97706]" />
              <span>Light &amp; Photoperiod</span>
            </div>
            <p className="text-[11px] text-[#5E6D65] leading-snug">{inspectedStage.care.sunlight}</p>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-[#E6EBE4] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-[#1E40AF]">
              <Droplets className="w-3 h-3 text-[#3B82F6]" />
              <span>Watering &amp; Soil VWC</span>
            </div>
            <p className="text-[11px] text-[#5E6D65] leading-snug">{inspectedStage.care.watering}</p>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-[#E6EBE4] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-[#166534]">
              <Layers className="w-3 h-3 text-[#22C55E]" />
              <span>Organic Nutrition</span>
            </div>
            <p className="text-[11px] text-[#5E6D65] leading-snug">{inspectedStage.care.nutrition}</p>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-[#E6EBE4] space-y-0.5">
            <div className="flex items-center gap-1 text-[10px] font-bold text-[#991B1B]">
              <ShieldAlert className="w-3 h-3 text-[#EF4444]" />
              <span>Stage Watchouts</span>
            </div>
            <p className="text-[11px] text-[#5E6D65] leading-snug">{inspectedStage.care.watchouts}</p>
          </div>
        </div>

        {/* Action Button: Log milestone for this stage */}
        {onLogMilestoneClick && (
          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={onLogMilestoneClick}
              className="text-xs font-extrabold text-white bg-[#78C441] hover:bg-[#6BB536] px-3.5 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 touch-target active:scale-95"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>+ Log Milestone for {inspectedStage.label}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
