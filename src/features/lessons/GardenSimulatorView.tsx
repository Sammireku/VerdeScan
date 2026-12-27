// Interactive 3D Potting Bench & Garden Simulator powered by the six tricky-plant rules
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Play,
  RotateCcw,
  Sparkles,
  BookOpen,
  Box,
  Layers,
} from 'lucide-react';
import {
  PLANTING_LESSONS,
  getLessonById,
  type LessonId,
} from '../../lib/planting-lessons';
import {
  LessonPlantIcon,
  PottingCutawayDiagram,
  type CutawaySimState,
  type SimHealthStatus,
} from './PottingCutawayDiagram';
import { PottingBench3DStage } from './PottingBench3DStage';
import { triggerHaptic } from '../../lib/haptics';

export interface GardenSimulatorViewProps {
  onClose: () => void;
  onOpenLesson: (lessonId: LessonId) => void;
  initialPlantId?: LessonId;
}

type StageMode = '3d' | 'diagram';
const PB_EASE = [0.22, 0.8, 0.24, 1] as const;

interface SimFeedbackItem {
  factor: string;
  status: 'good' | 'warn' | 'bad';
  message: string;
}

interface PlantSimConfig {
  ideal: Omit<CutawaySimState, 'simulatedDays' | 'healthStatus'>;
  depthLabel: string;
  depthUnit: string;
  depthMinLabel: string;
  depthMaxLabel: string;
  prepToggleLabel: string;
  prepHelper: string;
}

const PLANT_SIM_CONFIGS: Record<LessonId, PlantSimConfig> = {
  tomatoes: {
    ideal: {
      potType: 'terracotta',
      medium: 'potting_mix',
      depthOffset: 3,
      mulch: 'straw',
      watering: 'base_deep',
      sunlight: 'full_sun',
      prepDone: true,
    },
    depthLabel: 'Planting depth',
    depthUnit: 'cm deeper',
    depthMinLabel: 'Shallow',
    depthMaxLabel: 'Deep (+stem)',
    prepToggleLabel: 'Strip lower leaves before burying',
    prepHelper: 'Buried leaves rot and invite disease.',
  },
  strawberries: {
    ideal: {
      potType: 'wide_pot',
      medium: 'potting_mix',
      depthOffset: 0,
      mulch: 'straw',
      watering: 'base_deep',
      sunlight: 'full_sun',
      prepDone: true,
    },
    depthLabel: 'Crown position',
    depthUnit: 'cm vs soil',
    depthMinLabel: 'Too high',
    depthMaxLabel: 'Buried deep',
    prepToggleLabel: 'Build soil mound & soak roots 20–30 min',
    prepHelper: 'Spreads roots down so they don’t bend upward.',
  },
  avocado: {
    ideal: {
      potType: 'glass_jar',
      medium: 'water',
      depthOffset: 0,
      mulch: 'none',
      watering: 'weekly_soak',
      sunlight: 'bright_indirect',
      prepDone: true,
    },
    depthLabel: 'Pit orientation & height',
    depthUnit: 'offset',
    depthMinLabel: 'Upside down',
    depthMaxLabel: 'Submerged',
    prepToggleLabel: 'Pinch / cut stem back by half at 15 cm',
    prepHelper: 'Encourages side branching instead of one tall stalk.',
  },
  orchids: {
    ideal: {
      potType: 'clear_slotted',
      medium: 'orchid_bark',
      depthOffset: 0,
      mulch: 'none',
      watering: 'weekly_soak',
      sunlight: 'bright_indirect',
      prepDone: true,
    },
    depthLabel: 'Aerial root depth',
    depthUnit: 'offset',
    depthMinLabel: 'Air roots out',
    depthMaxLabel: 'Roots buried',
    prepToggleLabel: 'Trim brown, mushy dead roots cleanly',
    prepHelper: 'Keep every firm silvery or green root.',
  },
  succulents: {
    ideal: {
      potType: 'shallow_tray',
      medium: 'cactus_grit',
      depthOffset: 0,
      mulch: 'none',
      watering: 'mist',
      sunlight: 'bright_indirect',
      prepDone: true,
    },
    depthLabel: 'Leaf placement',
    depthUnit: 'offset',
    depthMinLabel: 'Resting on top',
    depthMaxLabel: 'Buried in mix',
    prepToggleLabel: 'Let broken end callus 3–7 days',
    prepHelper: 'Fresh open wounds rot on damp mix.',
  },
  lavender: {
    ideal: {
      potType: 'terracotta',
      medium: 'lavender_grit',
      depthOffset: -2,
      mulch: 'grit',
      watering: 'rare_dry',
      sunlight: 'full_sun',
      prepDone: true,
    },
    depthLabel: 'Root ball height',
    depthUnit: 'cm vs rim',
    depthMinLabel: '2 cm proud',
    depthMaxLabel: 'Sunk deep',
    prepToggleLabel: 'Raise clay pot on pot feet',
    prepHelper: 'Prevents winter water pooling under the hole.',
  },
};

const POT_OPTIONS: { value: CutawaySimState['potType']; label: string }[] = [
  { value: 'terracotta', label: 'Terracotta' },
  { value: 'wide_pot', label: 'Wide pot' },
  { value: 'clear_slotted', label: 'Clear slotted' },
  { value: 'shallow_tray', label: 'Shallow tray' },
  { value: 'glass_jar', label: 'Glass jar' },
  { value: 'no_drainage', label: 'No drain hole' },
];

const MEDIUM_OPTIONS: { value: CutawaySimState['medium']; label: string }[] = [
  { value: 'potting_mix', label: 'Potting mix' },
  { value: 'garden_soil', label: 'Garden soil' },
  { value: 'orchid_bark', label: 'Orchid bark' },
  { value: 'cactus_grit', label: 'Cactus + grit' },
  { value: 'lavender_grit', label: '2:1 Mix + grit' },
  { value: 'water', label: 'Fresh water' },
];

const MULCH_OPTIONS: { value: CutawaySimState['mulch']; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'straw', label: 'Straw' },
  { value: 'bark', label: 'Bark chips' },
  { value: 'grit', label: 'Fine grit' },
];

const WATER_OPTIONS: { value: CutawaySimState['watering']; label: string }[] = [
  { value: 'mist', label: 'Light mist' },
  { value: 'rare_dry', label: 'Rare (dry 3 cm)' },
  { value: 'weekly_soak', label: 'Weekly soak' },
  { value: 'base_deep', label: 'Deep at base' },
  { value: 'daily_heavy', label: 'Daily heavy' },
];

const SUN_OPTIONS: { value: CutawaySimState['sunlight']; label: string }[] = [
  { value: 'shade', label: 'Shade' },
  { value: 'bright_indirect', label: 'Bright indirect' },
  { value: 'full_sun', label: 'Full sun (6–8h)' },
];

function evaluateSimulation(
  plantId: LessonId,
  state: Omit<CutawaySimState, 'simulatedDays' | 'healthStatus'>
): { status: SimHealthStatus; score: number; headline: string; items: SimFeedbackItem[] } {
  const items: SimFeedbackItem[] = [];
  let badCount = 0;
  let warnCount = 0;

  const add = (factor: string, status: SimFeedbackItem['status'], message: string) => {
    items.push({ factor, status, message });
    if (status === 'bad') badCount += 1;
    if (status === 'warn') warnCount += 1;
  };

  if (state.potType === 'no_drainage' && plantId !== 'avocado') {
    add('Drainage', 'bad', 'No drainage hole traps water at the bottom and suffocates roots.');
  } else if (plantId !== 'avocado' && state.watering === 'daily_heavy') {
    add('Watering', 'bad', 'Daily heavy watering keeps roots waterlogged and triggers root rot.');
  }

  if (plantId === 'tomatoes') {
    if (state.medium === 'potting_mix') {
      add('Medium', 'good', 'Airy potting mix with perlite drains cleanly around new stem roots.');
    } else if (state.medium === 'garden_soil') {
      add('Medium', 'bad', 'Garden soil compacts in pots and starves tomato roots of oxygen.');
    } else {
      add('Medium', 'warn', 'Tomatoes perform best in rich, airy potting mix rather than specialty grit or bark.');
    }

    if (state.depthOffset >= 2) {
      add('Depth', 'good', 'Deep planting turns the buried stem into extra roots for a sturdier plant.');
    } else if (state.depthOffset >= 0) {
      add('Depth', 'warn', 'Plant deeper — burying the bare stem unlocks extra drought-resilient roots.');
    } else {
      add('Depth', 'bad', 'Too shallow leaves a leggy seedling vulnerable to heat and wind.');
    }

    if (state.depthOffset >= 1 && !state.prepDone) {
      add('Lower leaves', 'warn', 'Unstripped buried leaves rot in damp soil and invite blight.');
    } else if (state.prepDone) {
      add('Lower leaves', 'good', 'Bare lower stem prevents rot when buried deep.');
    }

    if (state.sunlight === 'full_sun') {
      add('Sunlight', 'good', '6–8 hours of direct sun powers strong stems and fruiting.');
    } else {
      add('Sunlight', 'warn', 'Tomatoes grow leggy and crop poorly without full direct sun.');
    }
  }

  if (plantId === 'strawberries') {
    if (state.depthOffset === 0) {
      add('Crown depth', 'good', 'Crown sits right at soil level — roots covered, growing tip clear.');
    } else if (state.depthOffset > 0) {
      add('Crown depth', 'bad', 'Crown buried too deep traps moisture and quickly causes crown rot.');
    } else {
      add('Crown depth', 'bad', 'Crown perched too high exposes upper roots so they dry out.');
    }

    if (state.mulch === 'straw') {
      add('Mulch', 'good', 'Straw holds moisture and keeps berries clean off wet soil.');
    } else if (state.mulch === 'none') {
      add('Mulch', 'warn', 'Add straw around the crown so developing berries don’t rot on soil.');
    }

    if (state.prepDone) {
      add('Root prep', 'good', 'Soil mound & soaked roots keep roots fanned downward.');
    } else {
      add('Root prep', 'warn', 'Soaking bare roots and using a cone mound avoids cramped upward roots.');
    }

    if (state.potType === 'wide_pot') {
      add('Pot', 'good', 'Wide pot fits shallow, spreading strawberry roots comfortably.');
    }
  }

  if (plantId === 'avocado') {
    if (state.depthOffset < -1) {
      add('Orientation', 'bad', 'Upside down — the root grows into dry air and the pit fails to sprout.');
    } else if (state.depthOffset > 2) {
      add('Water line', 'bad', 'Fully submerged pit cannot breathe and turns mouldy.');
    } else {
      add('Orientation', 'good', 'Pointy end up with only the bottom third resting in water.');
    }

    if (state.potType === 'glass_jar' && state.medium === 'water') {
      add('Sprouting setup', 'good', 'Clear glass lets you monitor the taproot and refresh water weekly.');
    } else if (state.potType !== 'glass_jar' && state.medium === 'potting_mix') {
      add('Potting up', 'good', 'Once rooted and leafed out, half-exposed in potting mix drains cleanly.');
    } else {
      add('Medium', 'warn', 'Start in a glass of fresh water, then pot into airy potting mix.');
    }

    if (state.prepDone) {
      add('Pruning', 'good', 'Cutting the 15 cm stem back by half triggers bushy side shoots.');
    } else {
      add('Pruning', 'warn', 'Without cutting back, the avocado grows into one tall, bare stalk.');
    }
  }

  if (plantId === 'orchids') {
    if (state.medium === 'orchid_bark') {
      add('Medium', 'good', 'Chunky bark keeps epiphytic orchid roots airy and fast-draining.');
    } else if (state.medium === 'potting_mix' || state.medium === 'garden_soil') {
      add('Medium', 'bad', 'Soil smothers moth orchid roots and causes rapid root rot.');
    } else {
      add('Medium', 'warn', 'Chunky orchid bark is the ideal airy medium for moth orchids.');
    }

    if (state.potType === 'clear_slotted') {
      add('Pot', 'good', 'Clear slotted pot lets you check root colour (silver = thirsty, green = watered).');
    } else {
      add('Pot', 'warn', 'A clear pot with slots makes airflow and watering timing much easier.');
    }

    if (state.depthOffset > 1) {
      add('Air roots', 'warn', 'Silvery air roots are adapted to open air — forcing them under bark suffocates them.');
    } else {
      add('Air roots', 'good', 'Leaving silvery air roots outside matches how orchids grow in nature.');
    }

    if (state.watering === 'weekly_soak') {
      add('Watering', 'good', 'Watering bark only when roots turn silver prevents crown & root rot.');
    }
  }

  if (plantId === 'succulents') {
    if (!state.prepDone) {
      add('Callus', 'bad', 'A fresh broken end is an open wound that soaks up moisture and rots.');
    } else {
      add('Callus', 'good', 'Dry sealed callus lets the leaf grow pink roots without rotting.');
    }

    if (state.depthOffset > 1) {
      add('Placement', 'bad', 'Burying the leaf keeps the base wet and causes rot — lay it on top.');
    } else {
      add('Placement', 'good', 'Resting flat on top lets new roots find the mix naturally.');
    }

    if (state.medium === 'cactus_grit') {
      add('Medium', 'good', '50/50 cactus mix and grit dries fast between light mistings.');
    } else if (state.medium === 'garden_soil' || state.medium === 'potting_mix') {
      add('Medium', 'warn', 'Too moisture-retentive — blend in half perlite or pumice for sharp drainage.');
    }

    if (state.watering === 'mist') {
      add('Watering', 'good', 'Light misting coaxes roots without soaking the unrooted leaf.');
    } else if (state.watering === 'base_deep' || state.watering === 'daily_heavy') {
      add('Watering', 'bad', 'Soaking unrooted cuttings rots them before rosettes can form.');
    }

    if (state.sunlight === 'full_sun') {
      add('Sunlight', 'warn', 'Direct sun scorches unrooted leaves — use bright, indirect light first.');
    }
  }

  if (plantId === 'lavender') {
    if (state.medium === 'lavender_grit') {
      add('Medium', 'good', '1 part grit to 2 parts compost lets water drain in seconds.');
    } else if (state.medium === 'potting_mix' || state.medium === 'garden_soil') {
      add('Medium', 'bad', 'Rich damp compost causes cold winter root rot — kindness kills lavender.');
    } else {
      add('Medium', 'warn', 'Blend horticultural grit right through the compost for Mediterranean drainage.');
    }

    if (state.mulch === 'grit') {
      add('Mulch', 'good', 'Fine grit mulch keeps the crown dry and reflects warmth.');
    } else if (state.mulch === 'bark' || state.mulch === 'straw') {
      add('Mulch', 'bad', 'Organic mulch traps moisture right against the woody lavender stem.');
    }

    if (state.depthOffset <= -1) {
      add('Height', 'good', 'Planted 2 cm proud so water runs away from the stem base.');
    } else if (state.depthOffset >= 1) {
      add('Height', 'warn', 'Plant slightly higher (2 cm proud) so water never pools at the woody crown.');
    }

    if (state.watering === 'rare_dry') {
      add('Watering', 'good', 'Letting the mix dry 3 cm down matches dry hillside conditions.');
    } else if (state.watering === 'daily_heavy' || state.watering === 'base_deep') {
      add('Watering', 'warn', 'Water sparingly — lavender flowers best lean and on the dry side.');
    }

    if (state.sunlight !== 'full_sun') {
      add('Sunlight', 'bad', 'Needs 6+ hours of direct sun or it grows leggy and stops flowering.');
    }
  }

  const status: SimHealthStatus = badCount > 0 ? 'failing' : warnCount > 0 ? 'risk' : 'thriving';
  const score = Math.max(12, Math.min(100, 100 - badCount * 28 - warnCount * 12));
  const headline =
    status === 'thriving'
      ? 'Thriving setup'
      : status === 'risk'
      ? 'Needs adjustment'
      : 'At high risk of failure';

  return { status, score, headline, items };
}

export function GardenSimulatorView({
  onClose,
  onOpenLesson,
  initialPlantId = 'tomatoes',
}: GardenSimulatorViewProps) {
  const [plantId, setPlantId] = useState<LessonId>(initialPlantId);
  const [stageMode, setStageMode] = useState<StageMode>('3d');
  const [setup, setSetup] = useState<Omit<CutawaySimState, 'simulatedDays' | 'healthStatus'>>({
    potType: 'terracotta',
    medium: 'potting_mix',
    depthOffset: 0,
    mulch: 'none',
    watering: 'base_deep',
    sunlight: 'full_sun',
    prepDone: false,
  });
  const [simulatedDays, setSimulatedDays] = useState<number>(0);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStageMode('diagram');
    }
  }, []);

  const config = PLANT_SIM_CONFIGS[plantId];
  const lesson = getLessonById(plantId);

  const evaluation = useMemo(() => evaluateSimulation(plantId, setup), [plantId, setup]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, []);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsSimulating(false);
  };

  const handleSelectPlant = (nextId: LessonId) => {
    triggerHaptic('tap');
    stopTimer();
    setPlantId(nextId);
    setSimulatedDays(0);
    setSetup({
      potType:
        nextId === 'avocado'
          ? 'glass_jar'
          : nextId === 'orchids'
          ? 'clear_slotted'
          : nextId === 'succulents'
          ? 'shallow_tray'
          : nextId === 'strawberries'
          ? 'wide_pot'
          : 'terracotta',
      medium:
        nextId === 'avocado'
          ? 'water'
          : nextId === 'orchids'
          ? 'orchid_bark'
          : nextId === 'succulents'
          ? 'cactus_grit'
          : nextId === 'lavender'
          ? 'lavender_grit'
          : 'potting_mix',
      depthOffset: 0,
      mulch: 'none',
      watering:
        nextId === 'succulents'
          ? 'mist'
          : nextId === 'lavender'
          ? 'rare_dry'
          : nextId === 'orchids' || nextId === 'avocado'
          ? 'weekly_soak'
          : 'base_deep',
      sunlight:
        nextId === 'tomatoes' || nextId === 'strawberries' || nextId === 'lavender'
          ? 'full_sun'
          : 'bright_indirect',
      prepDone: false,
    });
  };

  const handleApplyIdeal = () => {
    triggerHaptic('success');
    stopTimer();
    setSetup({ ...config.ideal });
    setSimulatedDays(0);
  };

  const handleRunSimulation = () => {
    triggerHaptic('tap');
    stopTimer();
    setSimulatedDays(0);
    setIsSimulating(true);
    let d = 0;
    timerRef.current = window.setInterval(() => {
      d += 2;
      if (d >= 30) {
        setSimulatedDays(30);
        stopTimer();
      } else {
        setSimulatedDays(d);
      }
    }, 110);
  };

  const handleReset = () => {
    triggerHaptic('tap');
    stopTimer();
    setSimulatedDays(0);
  };

  const updateSetup = <K extends keyof typeof setup>(key: K, value: (typeof setup)[K]) => {
    setSimulatedDays(0);
    setSetup((prev) => ({ ...prev, [key]: value }));
  };

  const healthBarColor =
    evaluation.status === 'thriving'
      ? '#1B663E'
      : evaluation.status === 'risk'
      ? '#D97706'
      : '#B91C1C';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: PB_EASE }}
      className="px-4 pb-10 pt-3 space-y-4 bg-[#F6F2EA] min-h-full"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            stopTimer();
            onClose();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A3B29] hover:text-[#1B663E] min-h-[44px] pr-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>My plants</span>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onOpenLesson(plantId);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B663E] hover:text-[#145331] min-h-[40px] px-3 rounded-xl bg-[#E6F4EC] whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Open lesson</span>
        </button>
      </div>

      {/* Heading */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-[#19201D] tracking-tight leading-tight">
          Simulate a Garden
        </h1>
        <p className="text-sm text-[#4F4B41] leading-relaxed">
          Tune pot, medium, depth, mulch, and watering on the live 3D potting bench — then preview
          30 days of root and canopy growth.
        </p>
      </div>

      {/* Plant Selector Carousel */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        role="tablist"
        aria-label="Choose plant to simulate"
      >
        {PLANTING_LESSONS.map((item) => {
          const active = item.id === plantId;
          return (
            <motion.button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleSelectPlant(item.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 min-h-[44px] transition-colors ${
                active
                  ? 'bg-[#1A3B29] text-white border-[#1A3B29] shadow-xs'
                  : 'bg-[#FBF7EF] text-[#4F4B41] border-[#E2D9C8] hover:text-[#19201D]'
              }`}
            >
              <LessonPlantIcon lessonId={item.id} className="w-6 h-6" />
              <span>{item.plant}</span>
            </motion.button>
          );
        })}
      </div>

      {/* ZONE 1: Live 3D Cutaway Stage + Animated Health Readout */}
      <div className="bg-[#FBF7EF] rounded-2xl border border-[#E2D9C8] p-3.5 space-y-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center p-0.5 bg-[#ECE5D7] rounded-lg">
            {(['3d', 'diagram'] as StageMode[]).map((mode) => {
              const active = stageMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setStageMode(mode);
                  }}
                  className={`relative px-2.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1 min-h-[32px] transition-colors ${
                    active ? 'text-[#19201D]' : 'text-[#625D52] hover:text-[#19201D]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="sim-stage-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[#FBF7EF] rounded-md shadow-xs"
                    />
                  )}
                  <span className="relative z-10 inline-flex items-center gap-1">
                    {mode === '3d' ? (
                      <>
                        <Box className="w-3.5 h-3.5" />
                        <span>3D Bench</span>
                      </>
                    ) : (
                      <>
                        <Layers className="w-3.5 h-3.5" />
                        <span>Diagram</span>
                      </>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="text-xs font-medium text-[#625D52] tabular-nums">
            {simulatedDays > 0 ? `Day ${simulatedDays} of 30` : 'Live setup'}
          </span>
        </div>

        {stageMode === '3d' ? (
          <PottingBench3DStage
            lessonId={plantId}
            sim={{
              ...setup,
              simulatedDays,
              healthStatus: evaluation.status,
            }}
          />
        ) : (
          <PottingCutawayDiagram
            lessonId={plantId}
            sim={{
              ...setup,
              simulatedDays,
              healthStatus: evaluation.status,
            }}
            showLabels
          />
        )}

        {/* 30-Day Simulation Timeline Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-1.5 bg-[#E3DACB] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: healthBarColor }}
              initial={false}
              animate={{ width: `${(simulatedDays / 30) * 100}%` }}
              transition={{ duration: 0.14 }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleRunSimulation}
                disabled={isSimulating}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B663E] hover:bg-[#145331] disabled:opacity-65 text-white text-xs font-semibold min-h-[42px] whitespace-nowrap shrink-0 transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isSimulating ? `Day ${simulatedDays}...` : 'Simulate 30 days'}</span>
              </motion.button>

              {simulatedDays > 0 && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#DDD4C4] bg-white text-[#4F4B41] hover:text-[#19201D] text-xs font-semibold min-h-[42px] whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </motion.button>
              )}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleApplyIdeal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#EDE6D8] hover:bg-[#E2DAC9] text-[#1A3B29] text-xs font-semibold min-h-[42px] whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Apply ideal</span>
            </motion.button>
          </div>
        </div>

        {/* Animated Status Summary & Health Gauge */}
        <motion.div
          layout
          transition={{ duration: 0.25, ease: PB_EASE }}
          className={`rounded-xl p-3 space-y-2 border transition-colors ${
            evaluation.status === 'thriving'
              ? 'bg-[#EDF7F1] border-[#C6E3D2] text-[#145331]'
              : evaluation.status === 'risk'
              ? 'bg-[#FDF6E7] border-[#EAD6AA] text-[#92400E]'
              : 'bg-[#FDF1F0] border-[#F2C6C2] text-[#991B1B]'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {evaluation.status === 'thriving' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : evaluation.status === 'risk' ? (
                <AlertTriangle className="w-5 h-5 shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug">{evaluation.headline}</p>
                <p className="text-xs opacity-90">{lesson.tricky}</p>
              </div>
            </div>
            <motion.span
              key={evaluation.score}
              initial={{ scale: 1.15, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.25, ease: PB_EASE }}
              className="text-lg font-bold tabular-nums shrink-0"
            >
              {evaluation.score}%
            </motion.span>
          </div>
          <div className="w-full h-1.5 bg-white/60 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: healthBarColor }}
              initial={false}
              animate={{ width: `${evaluation.score}%` }}
              transition={{ duration: 0.45, ease: PB_EASE }}
            />
          </div>
        </motion.div>

        {/* Live Factor Diagnosis */}
        <div className="space-y-1">
          <AnimatePresence initial={false}>
            {evaluation.items.map((item) => (
              <motion.div
                key={`${plantId}-${item.factor}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2, ease: PB_EASE }}
                className="flex items-start gap-2 text-xs py-1.5 border-b border-[#EDE5D7] last:border-b-0"
              >
                {item.status === 'good' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1B663E] shrink-0 mt-0.5" />
                ) : item.status === 'warn' ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-[#B45309] shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-[#B91C1C] shrink-0 mt-0.5" />
                )}
                <p className="text-[#4F4B41] leading-snug">
                  <span className="font-semibold text-[#19201D]">{item.factor}:</span>{' '}
                  {item.message}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* ZONE 2: Potting Bench Control Deck */}
      <div className="bg-[#FBF7EF] rounded-2xl border border-[#E2D9C8] p-4 space-y-4 shadow-xs">
        <h2 className="text-sm font-bold text-[#19201D]">Potting bench controls</h2>

        {/* Planting Depth / Orientation Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="sim-depth-slider" className="font-semibold text-[#19201D]">
              {config.depthLabel}
            </label>
            <span className="font-mono tabular-nums text-[#625D52]">
              {setup.depthOffset > 0 ? `+${setup.depthOffset}` : setup.depthOffset}{' '}
              {config.depthUnit}
            </span>
          </div>
          <input
            id="sim-depth-slider"
            type="range"
            min={-3}
            max={4}
            step={1}
            value={setup.depthOffset}
            onChange={(e) => updateSetup('depthOffset', Number(e.target.value))}
            className="w-full accent-[#1B663E] min-h-[36px]"
          />
          <div className="flex justify-between text-xs text-[#625D52]">
            <span>{config.depthMinLabel}</span>
            <span>Level</span>
            <span>{config.depthMaxLabel}</span>
          </div>
        </div>

        {/* Plant-specific Preparation Toggle */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.985 }}
          onClick={() => {
            triggerHaptic('tap');
            updateSetup('prepDone', !setup.prepDone);
          }}
          className={`w-full rounded-xl border p-3 flex items-center justify-between gap-3 text-left transition-colors min-h-[52px] ${
            setup.prepDone
              ? 'bg-[#EDF7F1] border-[#B7DBC5]'
              : 'bg-white border-[#E2D9C8]'
          }`}
        >
          <div className="space-y-0.5 min-w-0">
            <p className="text-xs font-bold text-[#19201D]">{config.prepToggleLabel}</p>
            <p className="text-xs text-[#625D52]">{config.prepHelper}</p>
          </div>
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0 transition-colors ${
              setup.prepDone ? 'bg-[#1B663E] text-white' : 'bg-[#E5DEC9] text-[#4F4B41]'
            }`}
          >
            {setup.prepDone ? 'Done' : 'Off'}
          </span>
        </motion.button>

        {/* Option Groups */}
        {(
          [
            { title: 'Pot / vessel', key: 'potType', options: POT_OPTIONS },
            { title: 'Growing medium', key: 'medium', options: MEDIUM_OPTIONS },
            { title: 'Surface mulch', key: 'mulch', options: MULCH_OPTIONS },
            { title: 'Watering habit', key: 'watering', options: WATER_OPTIONS },
            { title: 'Sunlight exposure', key: 'sunlight', options: SUN_OPTIONS },
          ] as const
        ).map((group) => (
          <div key={group.key} className="space-y-1.5">
            <p className="text-xs font-semibold text-[#19201D]">{group.title}</p>
            <div className="flex flex-wrap gap-1.5">
              {group.options.map((opt) => {
                const active = setup[group.key] === opt.value;
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      triggerHaptic('tap');
                      updateSetup(
                        group.key,
                        opt.value as (typeof setup)[typeof group.key]
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border min-h-[38px] transition-colors ${
                      active
                        ? 'bg-[#1A3B29] text-white border-[#1A3B29]'
                        : 'bg-white text-[#4F4B41] border-[#E2D9C8] hover:text-[#19201D]'
                    }`}
                  >
                    {opt.label}
                  </motion.button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
