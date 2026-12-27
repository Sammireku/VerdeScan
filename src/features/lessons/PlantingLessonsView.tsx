// Planting Lessons Library & Interactive 3D Potting Bench Lesson Player
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Info,
  Lightbulb,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Box,
  Layers,
  Tag,
} from 'lucide-react';
import {
  PLANTING_LESSONS,
  TOTAL_LESSON_STEPS,
  loadLessonProgress,
  toggleLessonStep,
  toggleLessonMaterial,
  countCompletedSteps,
  type LessonId,
  type LessonLevel,
  type LessonProgressState,
  type PlantingLesson,
} from '../../lib/planting-lessons';
import { LessonPlantIcon, PottingCutawayDiagram } from './PottingCutawayDiagram';
import { PottingBench3DStage } from './PottingBench3DStage';
import { triggerHaptic } from '../../lib/haptics';

export interface PlantingLessonsViewProps {
  onClose: () => void;
  onOpenSimulator: (lessonId: LessonId) => void;
  initialLessonId?: LessonId | null;
}

type LevelFilter = 'All' | LessonLevel;
type DetailTab = 'steps' | 'materials' | 'tips';
type StageMode = '3d' | 'diagram';

const PB_EASE = [0.22, 0.8, 0.24, 1] as const;
const TOUR_STEP_MS = 5200;

export function PlantingLessonsView({
  onClose,
  onOpenSimulator,
  initialLessonId = null,
}: PlantingLessonsViewProps) {
  const [progress, setProgress] = useState<LessonProgressState>(() => loadLessonProgress());
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('All');
  const [activeLessonId, setActiveLessonId] = useState<LessonId | null>(initialLessonId);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [detailTab, setDetailTab] = useState<DetailTab>('steps');
  const [stageMode, setStageMode] = useState<StageMode>('3d');
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isPlayingTour, setIsPlayingTour] = useState<boolean>(false);
  const [tourProgress, setTourProgress] = useState<number>(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Respect prefers-reduced-motion as gentle initial default
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStageMode('diagram');
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const activeLesson: PlantingLesson | null = useMemo(
    () => (activeLessonId ? PLANTING_LESSONS.find((l) => l.id === activeLessonId) ?? null : null),
    [activeLessonId]
  );

  // Smooth auto-play step tour timer
  useEffect(() => {
    if (!isPlayingTour || !activeLesson) {
      setTourProgress(0);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const loop = () => {
      const elapsed = performance.now() - start;
      const pct = Math.min(1, elapsed / TOUR_STEP_MS);
      setTourProgress(pct);
      if (pct >= 1) {
        if (activeStepIndex < activeLesson.steps.length - 1) {
          setActiveStepIndex((i) => i + 1);
          setTourProgress(0);
        } else {
          setIsPlayingTour(false);
          setTourProgress(0);
          showToast(`Finished ${activeLesson.title} tour`);
        }
        return;
      }
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(raf);
  }, [isPlayingTour, activeStepIndex, activeLesson]);

  const filteredLessons = useMemo(() => {
    if (levelFilter === 'All') return PLANTING_LESSONS;
    return PLANTING_LESSONS.filter((l) => l.level === levelFilter);
  }, [levelFilter]);

  const totalCompleted = countCompletedSteps(progress);
  const overallPct = Math.round((totalCompleted / TOTAL_LESSON_STEPS) * 100);

  const handleSelectLesson = (lesson: PlantingLesson) => {
    triggerHaptic('tap');
    setIsPlayingTour(false);
    setTourProgress(0);
    setDetailTab('steps');
    const done = new Set(progress.completedSteps[lesson.id] ?? []);
    const firstIncomplete = lesson.steps.findIndex((s) => !done.has(s.id));
    setActiveLessonId(lesson.id);
    setActiveStepIndex(firstIncomplete >= 0 ? firstIncomplete : 0);
  };

  const handleToggleStep = (lessonId: LessonId, stepId: string, forceComplete?: boolean) => {
    triggerHaptic('success');
    const before = new Set(progress.completedSteps[lessonId] ?? []).size;
    const next = toggleLessonStep(lessonId, stepId, forceComplete);
    const after = new Set(next.completedSteps[lessonId] ?? []).size;
    setProgress(next);
    const targetLesson = PLANTING_LESSONS.find((l) => l.id === lessonId);
    if (targetLesson && after > before) {
      if (after === targetLesson.steps.length) {
        showToast(`${targetLesson.title} complete!`);
      } else {
        showToast(`Step marked done (${after}/${targetLesson.steps.length})`);
      }
    }
  };

  const handleToggleMaterial = (lessonId: LessonId, materialId: string) => {
    triggerHaptic('tap');
    const next = toggleLessonMaterial(lessonId, materialId);
    setProgress(next);
  };

  const handleResetLesson = (lesson: PlantingLesson) => {
    triggerHaptic('tap');
    setIsPlayingTour(false);
    const next: LessonProgressState = {
      ...progress,
      completedSteps: {
        ...progress.completedSteps,
        [lesson.id]: [],
      },
    };
    setProgress(next);
    try {
      window.localStorage.setItem('verdescan_planting_lessons_progress_v1', JSON.stringify(next));
    } catch {
      // ignore
    }
    setActiveStepIndex(0);
    showToast(`Reset progress for ${lesson.plant}`);
  };

  // ==================== LESSON PLAYER ====================
  if (activeLesson) {
    const step = activeLesson.steps[activeStepIndex] ?? activeLesson.steps[0];
    const completedSet = new Set(progress.completedSteps[activeLesson.id] ?? []);
    const checkedMatSet = new Set(progress.checkedMaterials[activeLesson.id] ?? []);
    const isStepDone = completedSet.has(step.id);
    const doneCount = completedSet.size;
    const lessonPct = Math.round((doneCount / activeLesson.steps.length) * 100);
    const isLastStep = activeStepIndex === activeLesson.steps.length - 1;

    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: PB_EASE }}
        className="px-4 pb-10 pt-3 space-y-4 bg-[#F6F2EA] min-h-full"
      >
        {/* Top Navigation Row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setIsPlayingTour(false);
              setActiveLessonId(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A3B29] hover:text-[#1B663E] min-h-[44px] pr-2 whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All lessons</span>
          </button>
          <div className="text-xs text-[#5E6D65] font-medium tabular-nums whitespace-nowrap shrink-0">
            {doneCount}/{activeLesson.steps.length} done · {activeLesson.duration}
          </div>
        </div>

        {/* Horizontal 6-Lesson Switcher Carousel */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
          aria-label="Switch lesson"
        >
          {PLANTING_LESSONS.map((item) => {
            const selected = item.id === activeLesson.id;
            const itemDone = countCompletedSteps(progress, item.id);
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => handleSelectLesson(item)}
                className={`relative flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 min-h-[42px] transition-colors ${
                  selected
                    ? 'bg-[#FBF7EF] text-[#19201D] border-[#C8BEA9] shadow-xs'
                    : 'bg-[#ECE6DA] text-[#5B594F] border-transparent hover:bg-[#F5F0E6]'
                }`}
              >
                <LessonPlantIcon lessonId={item.id} className="w-6 h-6" />
                <span>{item.plant}</span>
                {itemDone === item.steps.length && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1B663E]" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Lesson Header with Animated Progress */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeLesson.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.28, ease: PB_EASE }}
            className="space-y-2"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-[#19201D] tracking-tight leading-snug">
                  {activeLesson.title}
                </h1>
                <p className="text-xs text-[#5B594F] mt-0.5">
                  {activeLesson.level} · {activeLesson.steps.length} interactive steps
                </p>
              </div>
              <span
                className="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0"
                style={{
                  backgroundColor: activeLesson.tintBg,
                  color: activeLesson.accentHex,
                }}
              >
                {lessonPct}%
              </span>
            </div>

            <div className="w-full h-1.5 bg-[#E2DACB] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-[#1B663E] rounded-full"
                initial={false}
                animate={{ width: `${lessonPct}%` }}
                transition={{ duration: 0.45, ease: PB_EASE }}
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Interactive 3D Potting Bench Stage Card */}
        <div className="bg-[#FBF7EF] rounded-2xl border border-[#E2D9C8] p-3.5 space-y-3 shadow-xs">
          {/* Stage Toolbar: 3D Bench | Diagram + Labels + Tour Play */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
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
                        layoutId="lesson-stage-mode-pill"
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

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setShowLabels((v) => !v);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border min-h-[34px] transition-colors ${
                  showLabels
                    ? 'bg-[#E6F4EC] text-[#145331] border-[#BCDDC9]'
                    : 'bg-[#F2EDE4] text-[#5B594F] border-[#DFD6C6]'
                }`}
              >
                <Tag className="w-3 h-3" />
                <span>Labels</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setIsPlayingTour((p) => !p);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold min-h-[34px] transition-colors ${
                  isPlayingTour
                    ? 'bg-[#5C5F26] text-white'
                    : 'bg-[#1A3B29] text-white hover:bg-[#143021]'
                }`}
              >
                {isPlayingTour ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3" />
                    <span>Tour</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3D Bench / Diagram Viewport */}
          <div className="relative">
            {stageMode === '3d' ? (
              <PottingBench3DStage
                lessonId={activeLesson.id}
                stepIndex={activeStepIndex}
                hotspots={step.hotspots}
                showLabels={showLabels}
              />
            ) : (
              <PottingCutawayDiagram
                lessonId={activeLesson.id}
                stepIndex={activeStepIndex}
                showLabels={showLabels}
              />
            )}
          </div>

          {/* Interactive Step Progress Scrubber Strip */}
          <div className="space-y-1.5">
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${activeLesson.steps.length}, minmax(0, 1fr))` }}
              role="tablist"
              aria-label="Lesson steps"
            >
              {activeLesson.steps.map((st, idx) => {
                const active = idx === activeStepIndex;
                const done = completedSet.has(st.id);
                const fill =
                  active && isPlayingTour
                    ? `${Math.round(tourProgress * 100)}%`
                    : done
                    ? '100%'
                    : active
                    ? '100%'
                    : '0%';
                return (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Step ${idx + 1}: ${st.title}`}
                    onClick={() => {
                      triggerHaptic('tap');
                      setIsPlayingTour(false);
                      setActiveStepIndex(idx);
                    }}
                    className="group py-2 flex flex-col items-center gap-1 focus:outline-none"
                  >
                    <div className="w-full h-1.5 rounded-full bg-[#E3DACB] overflow-hidden">
                      <div
                        className={`h-full transition-colors ${
                          active
                            ? 'bg-[#1B663E]'
                            : done
                            ? 'bg-[#6D9D7D]'
                            : 'bg-transparent'
                        }`}
                        style={{ width: fill }}
                      />
                    </div>
                    <span
                      className={`text-[10.5px] font-semibold tabular-nums transition-colors ${
                        active
                          ? 'text-[#1B663E]'
                          : done
                          ? 'text-[#4D7759]'
                          : 'text-[#847D6E] group-hover:text-[#19201D]'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Animated Step Header & Copy */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeLesson.id}-${step.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: PB_EASE }}
              className="space-y-2 pt-1 border-t border-[#EAE2D3]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#625D52] font-medium tabular-nums">
                  Step {activeStepIndex + 1} of {activeLesson.steps.length} · {step.seconds}s
                  {step.tricky ? ' · Key tricky step' : ''}
                </p>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleToggleStep(activeLesson.id, step.id)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold min-h-[34px] px-2.5 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    isStepDone
                      ? 'text-[#1B663E] bg-[#E6F4EC]'
                      : 'text-[#5B594F] hover:text-[#19201D] bg-[#EFE9DC]'
                  }`}
                >
                  {isStepDone ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Done</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-3.5 h-3.5" />
                      <span>Mark done</span>
                    </>
                  )}
                </motion.button>
              </div>

              <h2 className="text-lg font-bold text-[#19201D] leading-snug">{step.title}</h2>
              <p className="text-sm font-semibold text-[#1A3B29] leading-relaxed">{step.short}</p>
              <p className="text-sm text-[#4F4B41] leading-relaxed">{step.detail}</p>

              {step.tricky && (
                <div className="rounded-xl bg-[#FDF5E4] border border-[#E9D19E] px-3.5 py-2.5 flex items-start gap-2.5 mt-2">
                  <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                  <p className="text-xs text-[#78350F] leading-relaxed">
                    <span className="font-semibold">Common sticking point:</span> {activeLesson.tricky}
                  </p>
                </div>
              )}

              {/* Checkpoints */}
              {step.hotspots.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2">
                  {step.hotspots.map((hs, idx) => (
                    <div
                      key={`${step.id}-hs-${idx}`}
                      className={`flex items-start gap-2 text-xs leading-snug py-1.5 px-2.5 rounded-lg border ${
                        hs.tone === 'good'
                          ? 'bg-[#EDF7F1] text-[#145331] border-[#CBE5D6]'
                          : hs.tone === 'warn'
                          ? 'bg-[#FDF1F0] text-[#991B1B] border-[#F0CFCB]'
                          : 'bg-[#F2EDE3] text-[#454239] border-[#E3DBCB]'
                      }`}
                    >
                      {hs.tone === 'good' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : hs.tone === 'warn' ? (
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      )}
                      <span>{hs.label}</span>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Step Prev / Next Footer */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAE2D3]">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              disabled={activeStepIndex === 0}
              onClick={() => {
                triggerHaptic('tap');
                setIsPlayingTour(false);
                setActiveStepIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#DDD4C4] bg-white text-[#19201D] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F7F3EB] min-h-[44px] whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setIsPlayingTour(false);
                handleToggleStep(activeLesson.id, step.id, true);
                if (!isLastStep) {
                  setActiveStepIndex((i) => Math.min(activeLesson.steps.length - 1, i + 1));
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#1B663E] hover:bg-[#145331] text-white min-h-[44px] whitespace-nowrap shrink-0 transition-colors"
            >
              <span>{isLastStep ? 'Complete lesson' : 'Complete & next'}</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Tabbed Detail Panel: Steps | Materials | Tips */}
        <div className="bg-[#FBF7EF] rounded-2xl border border-[#E2D9C8] overflow-hidden">
          <div className="grid grid-cols-3 border-b border-[#E5DDD0] px-2 pt-1.5" role="tablist">
            {(
              [
                { id: 'steps', label: 'Steps', meta: `${doneCount}/${activeLesson.steps.length}` },
                {
                  id: 'materials',
                  label: 'Materials',
                  meta: `${checkedMatSet.size}/${activeLesson.materials.length}`,
                },
                { id: 'tips', label: 'Tips', meta: `${activeLesson.tips.length}` },
              ] as const
            ).map((t) => {
              const active = detailTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    triggerHaptic('tap');
                    setDetailTab(t.id);
                  }}
                  className={`relative pb-2.5 pt-2 text-xs font-semibold transition-colors ${
                    active ? 'text-[#19201D]' : 'text-[#6A6457] hover:text-[#19201D]'
                  }`}
                >
                  <span>
                    {t.label}{' '}
                    <span className="font-normal text-[#878072] tabular-nums">{t.meta}</span>
                  </span>
                  {active && (
                    <motion.span
                      layoutId="lesson-detail-tab-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-3 bottom-0 h-[2.5px] rounded-full bg-[#1B663E]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {detailTab === 'steps' && (
              <motion.div
                key="tab-steps"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: PB_EASE }}
                className="divide-y divide-[#EDE5D7]"
              >
                {activeLesson.steps.map((st, idx) => {
                  const active = idx === activeStepIndex;
                  const done = completedSet.has(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        setIsPlayingTour(false);
                        setActiveStepIndex(idx);
                      }}
                      className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors min-h-[50px] ${
                        active ? 'bg-[#F0ECE0]' : 'hover:bg-[#F5F0E6]'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full text-xs font-bold tabular-nums flex items-center justify-center shrink-0 mt-0.5 ${
                          done
                            ? 'bg-[#1B663E] text-white'
                            : active
                            ? 'bg-[#5C5F26] text-white'
                            : 'bg-[#E5DEC9] text-[#5B594F]'
                        }`}
                      >
                        {done ? '✓' : idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#19201D] leading-snug">
                          {st.title}
                        </p>
                        <p className="text-xs text-[#625D52] line-clamp-1 mt-0.5">{st.short}</p>
                      </div>
                      <span className="text-xs text-[#878072] tabular-nums shrink-0 mt-0.5">
                        {st.seconds}s
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            )}

            {detailTab === 'materials' && (
              <motion.div
                key="tab-materials"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: PB_EASE }}
                className="divide-y divide-[#EDE5D7]"
              >
                {activeLesson.materials.map((mat) => {
                  const checked = checkedMatSet.has(mat.id);
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => handleToggleMaterial(activeLesson.id, mat.id)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-[#F5F0E6] transition-colors min-h-[48px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <motion.span
                          initial={false}
                          animate={{ scale: checked ? [1, 1.2, 1] : 1 }}
                          transition={{ duration: 0.24 }}
                          className="shrink-0"
                        >
                          {checked ? (
                            <CheckCircle2 className="w-4 h-4 text-[#1B663E]" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#9B9486]" />
                          )}
                        </motion.span>
                        <span
                          className={`text-sm font-medium ${
                            checked ? 'line-through text-[#878072]' : 'text-[#19201D]'
                          }`}
                        >
                          {mat.name}
                        </span>
                      </div>
                      {mat.note && (
                        <span className="text-xs text-[#625D52] shrink-0">{mat.note}</span>
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}

            {detailTab === 'tips' && (
              <motion.div
                key="tab-tips"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22, ease: PB_EASE }}
                className="p-3.5 space-y-2.5"
              >
                {activeLesson.tips.map((tip, idx) => (
                  <div
                    key={`${activeLesson.id}-tip-${idx}`}
                    className="bg-white rounded-xl border border-[#E6DFD0] p-3.5 flex items-start gap-3"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        tip.type === 'mistake'
                          ? 'bg-[#FDF1F0] text-[#991B1B]'
                          : tip.type === 'why'
                          ? 'bg-[#EDF7F1] text-[#1B663E]'
                          : 'bg-[#FEF7E6] text-[#B45309]'
                      }`}
                    >
                      {tip.type === 'mistake' ? (
                        <AlertTriangle className="w-4 h-4" />
                      ) : tip.type === 'why' ? (
                        <BookOpen className="w-4 h-4" />
                      ) : (
                        <Lightbulb className="w-4 h-4" />
                      )}
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[11px] text-[#6A6457] font-medium">
                        {tip.type === 'mistake'
                          ? 'Mistake to avoid'
                          : tip.type === 'why'
                          ? 'Why it matters'
                          : 'Helpful tip'}
                      </p>
                      <p className="text-sm font-bold text-[#19201D]">{tip.title}</p>
                      <p className="text-xs text-[#4F4B41] leading-relaxed">{tip.text}</p>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Practice in Simulator CTA */}
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          onClick={() => {
            triggerHaptic('tap');
            setIsPlayingTour(false);
            onOpenSimulator(activeLesson.id);
          }}
          className="w-full bg-[#1A3B29] hover:bg-[#143021] text-white rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 transition-colors min-h-[56px]"
        >
          <div className="text-left">
            <p className="text-sm font-bold leading-snug">
              Practice {activeLesson.plant} in the 3D Simulator
            </p>
            <p className="text-xs text-stone-300">
              Test soil mix, depth, watering &amp; mulch before planting
            </p>
          </div>
          <Play className="w-4 h-4 text-[#78C441] shrink-0" />
        </motion.button>

        {doneCount > 0 && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => handleResetLesson(activeLesson)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6A6457] hover:text-[#19201D] min-h-[40px] px-2"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset lesson progress</span>
            </button>
          </div>
        )}

        {/* Toast Notification */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              transition={{ duration: 0.25, ease: PB_EASE }}
              className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#1A3B29] text-white text-xs font-semibold shadow-lg whitespace-nowrap"
            >
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }

  // ==================== LESSON LIBRARY ====================
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: PB_EASE }}
      className="px-4 pb-10 pt-3 space-y-5 bg-[#F6F2EA] min-h-full"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onClose();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A3B29] hover:text-[#1B663E] min-h-[44px] pr-2 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>My plants</span>
        </button>
        <span className="text-xs text-[#625D52] font-medium tabular-nums whitespace-nowrap shrink-0">
          {totalCompleted}/{TOTAL_LESSON_STEPS} steps done
        </span>
      </div>

      {/* Editorial Intro */}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-[#19201D] tracking-tight leading-tight">
          Planting Lessons
        </h1>
        <p className="text-sm text-[#4F4B41] leading-relaxed">
          Six tricky plants taught step by step on an interactive 3D cutaway potting bench — rotate
          every pot, inspect the roots, and skip the common mistakes.
        </p>

        <div className="pt-1 space-y-1">
          <div className="w-full h-1.5 bg-[#E2DACB] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#1B663E] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${overallPct}%` }}
              transition={{ duration: 0.6, ease: PB_EASE }}
            />
          </div>
          <p className="text-xs text-[#625D52] tabular-nums">
            {overallPct}% complete · 6 interactive 3D lessons
          </p>
        </div>
      </div>

      {/* Animated Level Filter */}
      <div className="inline-flex items-center gap-1 p-1 bg-[#E7E0D2] rounded-xl">
        {(['All', 'Beginner', 'Intermediate'] as LevelFilter[]).map((lvl) => {
          const active = levelFilter === lvl;
          return (
            <button
              key={lvl}
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setLevelFilter(lvl);
              }}
              className={`relative px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] whitespace-nowrap shrink-0 ${
                active ? 'text-[#19201D]' : 'text-[#625D52] hover:text-[#19201D]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="library-level-pill"
                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                  className="absolute inset-0 bg-[#FBF7EF] rounded-lg shadow-xs"
                />
              )}
              <span className="relative z-10">{lvl}</span>
            </button>
          );
        })}
      </div>

      {/* Staggered Lessons Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {filteredLessons.map((lesson, idx) => {
          const doneCount = countCompletedSteps(progress, lesson.id);
          const pct = Math.round((doneCount / lesson.steps.length) * 100);
          return (
            <motion.button
              key={lesson.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, delay: idx * 0.045, ease: PB_EASE }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => handleSelectLesson(lesson)}
              className="bg-[#FBF7EF] hover:bg-white text-left rounded-2xl border border-[#E2D9C8] p-4 space-y-3 flex flex-col justify-between shadow-xs transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: lesson.tintBg }}
                  >
                    <LessonPlantIcon lessonId={lesson.id} className="w-11 h-11" />
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#9B9486] shrink-0 mt-1" />
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-[#625D52]">
                    {lesson.level} · {lesson.steps.length} steps · {lesson.duration}
                  </p>
                  <h2 className="text-base font-bold text-[#19201D] leading-snug">
                    {lesson.title}
                  </h2>
                  <p className="text-xs text-[#4F4B41] leading-relaxed line-clamp-2">
                    {lesson.summary}
                  </p>
                </div>

                <p className="text-xs text-[#1A3B29] font-medium leading-snug border-t border-[#ECE4D6] pt-2.5">
                  Key rule: {lesson.tricky}
                </p>
              </div>

              <div className="space-y-1 pt-1 w-full">
                <div className="w-full h-1 bg-[#EAE2D3] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-[#1B663E] rounded-full"
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.4, ease: PB_EASE }}
                  />
                </div>
                <p className="text-xs text-[#625D52] tabular-nums">
                  {doneCount === lesson.steps.length
                    ? 'Completed'
                    : doneCount > 0
                    ? `${doneCount} of ${lesson.steps.length} steps done`
                    : 'Start 3D lesson'}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Simulator Quick Link */}
      <motion.button
        type="button"
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.985 }}
        onClick={() => {
          triggerHaptic('tap');
          onOpenSimulator('tomatoes');
        }}
        className="w-full bg-[#1A3B29] hover:bg-[#143021] text-white rounded-2xl p-4 flex items-center justify-between gap-3 transition-colors min-h-[56px]"
      >
        <div className="text-left">
          <p className="text-sm font-bold leading-snug">Open 3D Garden Simulator</p>
          <p className="text-xs text-stone-300">
            Experiment with depth, soil mix, drainage &amp; watering live
          </p>
        </div>
        <Play className="w-4 h-4 text-[#78C441] shrink-0" />
      </motion.button>
    </motion.div>
  );
}
