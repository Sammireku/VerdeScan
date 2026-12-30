// Planting Lessons Library & Interactive 3D Potting Bench Lesson Player
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Lightbulb,
  BookOpen,
  Play,
  Pause,
  RotateCcw,
  Box,
  Layers,
  Tag,
  Bookmark,
  Clock,
  ListChecks,
  Sprout,
  X,
  Volume2,
  VolumeX,
  Headphones,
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
import { PottingBenchLoadingOverlay } from './PottingBenchLoadingOverlay';
import { triggerHaptic } from '../../lib/haptics';
import { isSoundEnabled, setSoundEnabled, playGardenSound } from '../../lib/sound';
import { useTextToSpeech } from '../../lib/speech';
import { claimLessonCompletionReward } from '../../lib/garden-bridge';
import { LeafCelebrationBurst } from '../../components/LeafCelebrationBurst';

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
  const [activeSheet, setActiveSheet] = useState<'none' | 'details' | 'lessons'>('none');
  const [isStageLoading, setIsStageLoading] = useState<boolean>(Boolean(initialLessonId));
  const [loadProgress, setLoadProgress] = useState<number>(initialLessonId ? 14 : 0);
  const [stageReady, setStageReady] = useState<boolean>(false);
  const [shouldMountStage, setShouldMountStage] = useState<boolean>(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundEnabled());
  const [autoNarrate, setAutoNarrate] = useState<boolean>(false);
  const [celebrateBurst, setCelebrateBurst] = useState<boolean>(false);
  const { speak, stop: stopSpeech, isSpeaking } = useTextToSpeech();
  const loadStartRef = useRef<number>(0);
  const stageBootedRef = useRef<boolean>(false);
  const toastTimerRef = useRef<number | null>(null);
  const voiceAdvanceTimerRef = useRef<number | null>(null);
  const dockSwipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const DOCK_SAFE_PX = 122;

  const playStepCue = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('water') || t.includes('mist') || t.includes('soak')) {
      playGardenSound('water');
    } else if (t.includes('soil') || t.includes('mix') || t.includes('fill') || t.includes('mulch') || t.includes('base') || t.includes('bed')) {
      playGardenSound('soil');
    } else if (t.includes('prune') || t.includes('strip') || t.includes('cut') || t.includes('pinch') || t.includes('trim')) {
      playGardenSound('snip');
    } else {
      playGardenSound('tap');
    }
  };

  useEffect(() => {
    return () => {
      if (voiceAdvanceTimerRef.current !== null) {
        window.clearTimeout(voiceAdvanceTimerRef.current);
      }
      stopSpeech();
    };
  }, [stopSpeech]);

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

  // Trigger Potting Bench soil-fill loader whenever entering the 3D stage (not when switching crops inside an already-mounted stage)
  useEffect(() => {
    if (!activeLessonId || stageMode !== '3d') {
      stageBootedRef.current = false;
      setShouldMountStage(false);
      setIsStageLoading(false);
      setStageReady(false);
      setLoadProgress(0);
      return;
    }
    if (stageBootedRef.current) return;

    loadStartRef.current = performance.now();
    setStageReady(false);
    setShouldMountStage(false);
    setIsStageLoading(true);
    setLoadProgress(16);

    // Let the browser paint the animated pot & falling soil particles FIRST before initializing WebGL
    let raf1 = 0;
    let raf2 = 0;
    let mountTimer = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        mountTimer = window.setTimeout(() => {
          setShouldMountStage(true);
        }, 45);
      });
    });

    // Smoothly ramp soil fill upward while WebGL shaders/textures compile
    const rampTimer = window.setInterval(() => {
      setLoadProgress((prev) => {
        if (prev >= 86) return prev;
        const step = prev < 45 ? 10 : prev < 70 ? 6 : 3;
        return Math.min(86, prev + step);
      });
    }, 100);

    // Safety fallback so overlay can never stall indefinitely
    const safetyTimer = window.setTimeout(() => {
      stageBootedRef.current = true;
      setShouldMountStage(true);
      setStageReady(true);
    }, 4800);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(mountTimer);
      window.clearInterval(rampTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [activeLessonId, stageMode]);

  // Complete fill cleanly to 100% once scene renders its first frame (with a brief showcase floor)
  useEffect(() => {
    if (!isStageLoading || !stageReady) return;
    const elapsed = performance.now() - loadStartRef.current;
    const minShowcaseMs = 820;
    const waitMs = Math.max(0, minShowcaseMs - elapsed);

    let finishTimer = 0;
    const completeTimer = window.setTimeout(() => {
      setLoadProgress(100);
      finishTimer = window.setTimeout(() => {
        setIsStageLoading(false);
      }, 280);
    }, waitMs);

    return () => {
      window.clearTimeout(completeTimer);
      window.clearTimeout(finishTimer);
    };
  }, [isStageLoading, stageReady]);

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

  // Offline hands-free voice guide: narrate current slide and auto-advance after a short pause
  useEffect(() => {
    if (voiceAdvanceTimerRef.current !== null) {
      window.clearTimeout(voiceAdvanceTimerRef.current);
      voiceAdvanceTimerRef.current = null;
    }
    if (!autoNarrate || !activeLesson) return;

    const currentStep = activeLesson.steps[activeStepIndex];
    if (!currentStep) return;

    const script = `Step ${activeStepIndex + 1} of ${activeLesson.steps.length}: ${currentStep.title}. ${currentStep.detail}`;
    speak(script, 'en-US', () => {
      if (activeStepIndex < activeLesson.steps.length - 1) {
        voiceAdvanceTimerRef.current = window.setTimeout(() => {
          setActiveStepIndex((prev) =>
            prev < activeLesson.steps.length - 1 ? prev + 1 : prev
          );
        }, 1400);
      } else {
        setAutoNarrate(false);
        showToast('Hands-free voice guide complete');
      }
    });

    return () => {
      if (voiceAdvanceTimerRef.current !== null) {
        window.clearTimeout(voiceAdvanceTimerRef.current);
        voiceAdvanceTimerRef.current = null;
      }
    };
  }, [autoNarrate, activeLesson, activeStepIndex, speak]);

  const filteredLessons = useMemo(() => {
    if (levelFilter === 'All') return PLANTING_LESSONS;
    return PLANTING_LESSONS.filter((l) => l.level === levelFilter);
  }, [levelFilter]);

  const totalCompleted = countCompletedSteps(progress);
  const overallPct = Math.round((totalCompleted / TOTAL_LESSON_STEPS) * 100);

  // Keyboard navigation inside active lesson player (desktop convenience)
  useEffect(() => {
    if (!activeLesson) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (activeSheet !== 'none') {
          setActiveSheet('none');
        } else {
          setIsPlayingTour(false);
          setActiveLessonId(null);
        }
      } else if (activeSheet === 'none' && e.key === 'ArrowRight') {
        setIsPlayingTour(false);
        setActiveStepIndex((i) => Math.min(activeLesson.steps.length - 1, i + 1));
      } else if (activeSheet === 'none' && e.key === 'ArrowLeft') {
        setIsPlayingTour(false);
        setActiveStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLesson, activeSheet]);

  const handleSelectLesson = (lesson: PlantingLesson) => {
    triggerHaptic('tap');
    setIsPlayingTour(false);
    setTourProgress(0);
    setDetailTab('steps');
    setActiveSheet('none');
    setActiveLessonId(lesson.id);
    setActiveStepIndex(0);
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
        const reward = claimLessonCompletionReward(lessonId, targetLesson.plant);
        playGardenSound(reward.awarded ? 'badge' : 'complete');
        setCelebrateBurst(true);
        window.setTimeout(() => setCelebrateBurst(false), 1850);
        showToast(
          reward.awarded
            ? `Lesson complete! +${reward.xpBonus} XP & seed unlocked`
            : `${targetLesson.title} complete!`
        );
      } else {
        playGardenSound('tap');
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

  // ==================== FULL-SCREEN ONE-HANDED LESSON PLAYER ====================
  if (activeLesson) {
    const step = activeLesson.steps[activeStepIndex] ?? activeLesson.steps[0];
    const completedSet = new Set(progress.completedSteps[activeLesson.id] ?? []);
    const checkedMatSet = new Set(progress.checkedMaterials[activeLesson.id] ?? []);
    const isStepDone = completedSet.has(step.id);
    const doneCount = completedSet.size;
    const isFirstStep = activeStepIndex === 0;
    const isLastStep = activeStepIndex === activeLesson.steps.length - 1;
    const lessonNumber = PLANTING_LESSONS.findIndex((l) => l.id === activeLesson.id) + 1;
    const totalLessons = PLANTING_LESSONS.length;
    const minLabel = `${Math.round(activeLesson.totalSeconds / 60)} min`;
    const stepEyebrow = `STEP ${String(activeStepIndex + 1).padStart(2, '0')} / ${String(
      activeLesson.steps.length
    ).padStart(2, '0')}`;

    const goPrevStep = () => {
      if (isFirstStep) return;
      triggerHaptic('tap');
      setIsPlayingTour(false);
      const nextIdx = Math.max(0, activeStepIndex - 1);
      const nextStep = activeLesson.steps[nextIdx];
      if (nextStep) {
        playStepCue(nextStep.title);
      }
      setActiveStepIndex(nextIdx);
    };

    const goNextStep = () => {
      setIsPlayingTour(false);
      handleToggleStep(activeLesson.id, step.id, true);
      if (!isLastStep) {
        const nextIdx = Math.min(activeLesson.steps.length - 1, activeStepIndex + 1);
        const nextStep = activeLesson.steps[nextIdx];
        if (nextStep) {
          playStepCue(nextStep.title);
        }
        setActiveStepIndex(nextIdx);
      }
    };

    const handleDockTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
      const t = e.touches[0];
      if (!t) return;
      dockSwipeStartRef.current = { x: t.clientX, y: t.clientY };
    };

    const handleDockTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
      const start = dockSwipeStartRef.current;
      dockSwipeStartRef.current = null;
      const t = e.changedTouches[0];
      if (!start || !t) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      if (dx < 0 && !isLastStep) {
        triggerHaptic('tap');
        setIsPlayingTour(false);
        setActiveStepIndex((i) => Math.min(activeLesson.steps.length - 1, i + 1));
      } else if (dx > 0 && !isFirstStep) {
        triggerHaptic('tap');
        setIsPlayingTour(false);
        setActiveStepIndex((i) => Math.max(0, i - 1));
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.28, ease: PB_EASE }}
        className="fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden bg-[#EAE4D8] select-none"
      >
        <LeafCelebrationBurst active={celebrateBurst} />
        {/* FULL-BLEED ANIMATED STAGE LAYER */}
        <div className="absolute inset-0">
          {stageMode === '3d' ? (
            shouldMountStage ? (
              <PottingBench3DStage
                lessonId={activeLesson.id}
                stepIndex={activeStepIndex}
                hotspots={step.hotspots}
                showLabels={showLabels}
                stepNumberLabel={stepEyebrow}
                stepTitle={step.title}
                stepShort={step.short}
                stepDetail={step.detail}
                isTricky={Boolean(step.tricky)}
                fullScreen
                bottomSafePx={DOCK_SAFE_PX}
                onReady={() => {
                  stageBootedRef.current = true;
                  setStageReady(true);
                }}
              />
            ) : (
              <div className="w-full h-full bg-[#F4EFE6]" aria-hidden="true" />
            )
          ) : (
            <div className="relative w-full h-full flex flex-col justify-center bg-[#EAE4D8] px-4 pt-20 pb-36 overflow-hidden">
              <div className="pointer-events-none absolute top-0 left-0 right-0 px-4 pt-16 max-w-[88%] sm:max-w-[68%]">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-[10.5px] font-bold tracking-[0.08em] uppercase text-[#5C5947]">
                    {stepEyebrow}
                  </span>
                  {step.tricky && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold uppercase bg-[#F6E1BF] border border-[#E3BE85] text-[#9A4E15]">
                      <AlertTriangle className="w-2.5 h-2.5" />
                      <span>Tricky step</span>
                    </span>
                  )}
                </div>
                <h2 className="text-[24px] sm:text-[28px] font-bold text-[#343818] tracking-tight leading-[1.08]">
                  {step.title}
                </h2>
                <p className="mt-1.5 text-[12.5px] text-[#3F3C2F] leading-snug line-clamp-2 max-w-[34ch]">
                  {step.short}
                </p>
              </div>
              <div className="w-full max-w-md mx-auto mt-14">
                <PottingCutawayDiagram
                  lessonId={activeLesson.id}
                  stepIndex={activeStepIndex}
                  showLabels={showLabels}
                />
              </div>
            </div>
          )}
        </div>

        {/* SLIM NON-OBSTRUCTING TOP OVERLAY (solid warm linen, NO backdrop-blur over WebGL) */}
        <header className="pointer-events-none absolute top-0 inset-x-0 z-20 px-3 pt-[max(env(safe-area-inset-top),10px)] flex items-center justify-between gap-2">
          <div className="pointer-events-auto flex items-center gap-1.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setIsPlayingTour(false);
                setActiveSheet('none');
                setActiveLessonId(null);
              }}
              aria-label="Back to all lessons"
              style={{ backgroundColor: 'rgba(251, 248, 241, 0.92)' }}
              className="w-10 h-10 rounded-full border border-[#DFD6C6] flex items-center justify-center text-[#343818] shadow-xs hover:bg-white transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setActiveSheet((s) => (s === 'lessons' ? 'none' : 'lessons'));
              }}
              style={{ backgroundColor: 'rgba(251, 248, 241, 0.92)' }}
              className="h-10 pl-1.5 pr-3 rounded-full border border-[#DFD6C6] inline-flex items-center gap-2 text-[13px] font-bold text-[#2F3218] shadow-xs hover:bg-white transition-colors min-w-0 max-w-[178px] sm:max-w-[240px]"
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                style={{ backgroundColor: activeLesson.tintBg }}
              >
                <LessonPlantIcon lessonId={activeLesson.id} className="w-5 h-5" />
              </span>
              <span className="truncate">{activeLesson.plant}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#6A6454] shrink-0 transition-transform ${
                  activeSheet === 'lessons' ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 shrink-0">
            <div
              style={{ backgroundColor: 'rgba(230, 223, 206, 0.92)' }}
              className="inline-flex items-center p-0.5 rounded-full border border-[#DCD3C2]"
            >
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
                    className={`relative px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 min-h-[30px] transition-colors ${
                      active ? 'text-[#2F3219]' : 'text-[#6A6454] hover:text-[#2F3219]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lesson-stage-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#FBF8F1] rounded-full shadow-xs"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      {mode === '3d' ? <Box className="w-3 h-3" /> : <Layers className="w-3 h-3" />}
                      <span>{mode === '3d' ? '3D' : '2D'}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                if (autoNarrate) {
                  if (voiceAdvanceTimerRef.current !== null) {
                    window.clearTimeout(voiceAdvanceTimerRef.current);
                    voiceAdvanceTimerRef.current = null;
                  }
                  setAutoNarrate(false);
                  stopSpeech();
                  showToast('Hands-free voice guide OFF');
                } else if (isSpeaking) {
                  stopSpeech();
                } else {
                  setIsPlayingTour(false);
                  setAutoNarrate(true);
                  showToast('Hands-free voice guide ON · Auto-advancing');
                }
              }}
              aria-label={autoNarrate ? 'Stop hands-free voice guide' : 'Start hands-free voice guide'}
              title={autoNarrate ? 'Stop hands-free voice guide' : 'Offline hands-free voice guide (auto-advances)'}
              style={
                autoNarrate || isSpeaking
                  ? undefined
                  : { backgroundColor: 'rgba(251, 248, 241, 0.92)' }
              }
              className={`w-9 h-9 rounded-full border flex items-center justify-center shadow-xs transition-colors ${
                autoNarrate || isSpeaking
                  ? 'bg-[#1B663E] text-white border-[#1B663E] ring-2 ring-[#78C441]/50'
                  : 'text-[#5B594F] border-[#DFD6C6]'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                setSoundEnabled(next);
                if (next) playGardenSound('tap');
                triggerHaptic('tap');
              }}
              aria-label={soundOn ? 'Mute sound effects' : 'Enable sound effects'}
              style={
                soundOn
                  ? undefined
                  : { backgroundColor: 'rgba(251, 248, 241, 0.92)' }
              }
              className={`w-9 h-9 rounded-full border flex items-center justify-center shadow-xs transition-colors ${
                soundOn
                  ? 'bg-[#5C5F26] text-white border-[#5C5F26]'
                  : 'text-[#5B594F] border-[#DFD6C6]'
              }`}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setShowLabels((v) => !v);
              }}
              aria-label="Toggle callout labels"
              style={
                showLabels
                  ? undefined
                  : { backgroundColor: 'rgba(251, 248, 241, 0.92)' }
              }
              className={`w-9 h-9 rounded-full border flex items-center justify-center shadow-xs transition-colors ${
                showLabels
                  ? 'bg-[#5C5F26] text-white border-[#5C5F26]'
                  : 'text-[#5B594F] border-[#DFD6C6]'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* ONE-HANDED BOTTOM THUMB-ZONE DOCK (swipe left/right to change steps) */}
        <div
          onTouchStart={handleDockTouchStart}
          onTouchEnd={handleDockTouchEnd}
          style={{ backgroundColor: 'rgba(251, 248, 241, 0.94)' }}
          className="absolute bottom-0 inset-x-0 z-20 border-t border-[#E2D9C8] rounded-t-[24px] shadow-[0_-6px_24px_rgba(52,56,24,0.08)] px-3.5 pt-2.5 pb-[max(env(safe-area-inset-bottom),14px)] space-y-2"
        >
          {/* Compact Step Scrubber & Swipe Hint Row */}
          <div className="flex items-center gap-2.5 px-0.5">
            <div
              className="grid gap-1.5 flex-1"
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
                    : done || active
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
                    className="py-1.5 focus:outline-none"
                  >
                    <div className="w-full h-1.5 rounded-full bg-[#E6DFCE] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-colors ${
                          active ? 'bg-[#C96D2E]' : done ? 'bg-[#5C5F26]' : 'bg-transparent'
                        }`}
                        style={{ width: fill }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] font-bold tabular-nums text-[#5C5947] shrink-0">
              {activeStepIndex + 1}/{activeLesson.steps.length}
            </span>
          </div>

          {/* Primary Thumb-Arc Action Row (all 48px minimum touch targets) */}
          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              disabled={isFirstStep}
              onClick={goPrevStep}
              aria-label="Previous step"
              className="w-12 h-12 rounded-2xl border border-[#DFD6C6] bg-white text-[#343818] flex items-center justify-center shrink-0 disabled:opacity-35 shadow-2xs"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={goNextStep}
              className="flex-1 h-12 rounded-2xl px-4 bg-[#C96D2E] hover:bg-[#B45E23] text-white text-[14px] font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition-colors"
            >
              <span className="truncate">
                {isLastStep ? 'Complete Lesson' : 'Next Step'}
              </span>
              {isLastStep ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 shrink-0" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                triggerHaptic('tap');
                setIsPlayingTour((p) => !p);
              }}
              aria-label={isPlayingTour ? 'Pause auto tour' : 'Play auto tour'}
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 transition-colors shadow-2xs ${
                isPlayingTour
                  ? 'bg-[#5C5F26] border-[#5C5F26] text-white'
                  : 'bg-white border-[#DFD6C6] text-[#343818]'
              }`}
            >
              {isPlayingTour ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                triggerHaptic('tap');
                setActiveSheet((s) => (s === 'details' ? 'none' : 'details'));
              }}
              aria-label="Open lesson details, steps, tips and materials"
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 transition-colors shadow-2xs ${
                activeSheet === 'details'
                  ? 'bg-[#343818] border-[#343818] text-white'
                  : 'bg-white border-[#DFD6C6] text-[#343818]'
              }`}
            >
              <ListChecks className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* EXPANDABLE DETAILS BOTTOM SHEET (Steps | Tips | Materials + Simulator) */}
        <AnimatePresence>
          {activeSheet === 'details' && (
            <>
              <motion.button
                key="details-backdrop"
                type="button"
                aria-label="Close details"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setActiveSheet('none')}
                className="fixed inset-0 z-30 bg-black/25"
              />
              <motion.section
                key="details-sheet"
                role="dialog"
                aria-label={`${activeLesson.title} details`}
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 320 }}
                dragElastic={{ top: 0, bottom: 0.35 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 90 || info.velocity.y > 420) {
                    triggerHaptic('tap');
                    setActiveSheet('none');
                  }
                }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                className="fixed bottom-0 inset-x-0 z-40 max-h-[72dvh] bg-[#FBF8F1] rounded-t-[28px] border-t border-[#E2D9C8] shadow-2xl flex flex-col overflow-hidden"
              >
                {/* Grab Handle + Header */}
                <div className="px-4 pt-2.5 pb-3 border-b border-[#ECE4D5] shrink-0 space-y-2.5">
                  <div className="w-10 h-1 rounded-full bg-[#D5CBB8] mx-auto" />
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-[10.5px] font-bold tracking-[0.06em] uppercase text-[#5E6130]">
                        <span>Current Lesson</span>
                        <span className="tabular-nums text-[#6B6657]">
                          {String(lessonNumber).padStart(2, '0')} / {String(totalLessons).padStart(2, '0')}
                        </span>
                      </div>
                      <h3 className="text-[20px] font-bold text-[#2F3218] leading-tight">
                        {activeLesson.title}
                      </h3>
                      <p className="text-[12.5px] text-[#4A473A] leading-snug line-clamp-2">
                        {activeLesson.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('tap');
                          handleToggleStep(activeLesson.id, step.id);
                        }}
                        aria-label={isStepDone ? 'Mark step incomplete' : 'Mark current step done'}
                        className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                          isStepDone
                            ? 'bg-[#5C5F26] border-[#5C5F26] text-white'
                            : 'bg-[#F2ECE0] border-[#DFD6C6] text-[#454334]'
                        }`}
                      >
                        <Bookmark className={`w-4 h-4 ${isStepDone ? 'fill-current' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSheet('none')}
                        aria-label="Close sheet"
                        className="w-10 h-10 rounded-full border border-[#DFD6C6] bg-[#F2ECE0] text-[#454334] flex items-center justify-center"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Metadata Pills */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1ECE0] border border-[#E5DEC9] text-[11px] font-semibold text-[#3C3A2C]">
                      <Sprout className="w-3 h-3 text-[#5C5F26]" />
                      <span>{activeLesson.level}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1ECE0] border border-[#E5DEC9] text-[11px] font-semibold text-[#3C3A2C]">
                      <Clock className="w-3 h-3 text-[#5C5F26]" />
                      <span>{minLabel}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1ECE0] border border-[#E5DEC9] text-[11px] font-semibold text-[#3C3A2C]">
                      <ListChecks className="w-3 h-3 text-[#5C5F26]" />
                      <span>
                        {doneCount}/{activeLesson.steps.length} done
                      </span>
                    </span>
                  </div>

                  {/* Pill-style Steps | Tips | Materials Tab Switcher */}
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-[#ECE5D7]" role="tablist">
                    {(
                      [
                        { id: 'steps', label: 'Steps', meta: `${activeLesson.steps.length}` },
                        { id: 'tips', label: 'Tips', meta: `${activeLesson.tips.length}` },
                        { id: 'materials', label: 'Materials', meta: `${activeLesson.materials.length}` },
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
                          className={`relative py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                            active ? 'text-[#2F3218]' : 'text-[#676253] hover:text-[#2F3218]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="lesson-detail-tab-pill"
                              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                              className="absolute inset-0 bg-[#FBF8F1] rounded-xl shadow-xs"
                            />
                          )}
                          <span className="relative z-10 inline-flex items-center gap-1.5">
                            <span>{t.label}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums leading-none ${
                                active ? 'bg-[#5C5F26] text-white' : 'bg-[#DDD5C4] text-[#5B5647]'
                              }`}
                            >
                              {t.meta}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scrollable Sheet Body */}
                <div className="flex-1 overflow-y-auto overscroll-contain">
                  <AnimatePresence mode="wait">
                    {detailTab === 'steps' && (
                      <motion.div
                        key="tab-steps"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: PB_EASE }}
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
                                setActiveSheet('none');
                              }}
                              className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors min-h-[52px] ${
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
                                <p className="text-xs text-[#625D52] mt-0.5 leading-snug">
                                  {st.short}
                                </p>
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
                        transition={{ duration: 0.2, ease: PB_EASE }}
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
                        transition={{ duration: 0.2, ease: PB_EASE }}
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

                  {/* Simulator CTA & Reset inside sheet */}
                  <div className="px-4 pt-3 pb-[max(env(safe-area-inset-bottom),18px)] space-y-2 border-t border-[#ECE4D5] mt-2">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.985 }}
                      onClick={() => {
                        triggerHaptic('tap');
                        setIsPlayingTour(false);
                        setActiveSheet('none');
                        onOpenSimulator(activeLesson.id);
                      }}
                      className="w-full bg-[#1A3B29] hover:bg-[#143021] text-white rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 transition-colors min-h-[54px]"
                    >
                      <div className="text-left">
                        <p className="text-sm font-bold leading-snug">
                          Practice {activeLesson.plant} in 3D Simulator
                        </p>
                        <p className="text-xs text-stone-300">
                          Test soil mix, depth, watering &amp; mulch
                        </p>
                      </div>
                      <Play className="w-4 h-4 text-[#78C441] shrink-0" />
                    </motion.button>

                    {doneCount > 0 && (
                      <button
                        type="button"
                        onClick={() => handleResetLesson(activeLesson)}
                        className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-[#6A6457] hover:text-[#19201D] min-h-[40px]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset lesson progress</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.section>
            </>
          )}
        </AnimatePresence>

        {/* LESSON PICKER BOTTOM SHEET (triggered from top-bar pill) */}
        <AnimatePresence>
          {activeSheet === 'lessons' && (
            <>
              <motion.button
                key="lessons-backdrop"
                type="button"
                aria-label="Close lesson picker"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setActiveSheet('none')}
                className="fixed inset-0 z-30 bg-black/25"
              />
              <motion.section
                key="lessons-sheet"
                role="dialog"
                aria-label="Switch lesson"
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                drag="y"
                dragConstraints={{ top: 0, bottom: 320 }}
                dragElastic={{ top: 0, bottom: 0.35 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 90 || info.velocity.y > 420) {
                    triggerHaptic('tap');
                    setActiveSheet('none');
                  }
                }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                className="fixed bottom-0 inset-x-0 z-40 max-h-[70dvh] bg-[#FBF8F1] rounded-t-[28px] border-t border-[#E2D9C8] shadow-2xl flex flex-col overflow-hidden"
              >
                <div className="px-4 pt-2.5 pb-3 border-b border-[#ECE4D5] shrink-0 space-y-2">
                  <div className="w-10 h-1 rounded-full bg-[#D5CBB8] mx-auto" />
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#5E6130]">
                        All Lessons · {totalLessons}
                      </p>
                      <h3 className="text-[18px] font-bold text-[#2F3218]">Switch planting guide</h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSheet('none')}
                      aria-label="Close lesson picker"
                      className="w-10 h-10 rounded-full border border-[#DFD6C6] bg-[#F2ECE0] text-[#454334] flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain p-3 pb-[max(env(safe-area-inset-bottom),18px)] space-y-2">
                  {PLANTING_LESSONS.map((item, idx) => {
                    const selected = item.id === activeLesson.id;
                    const itemDone = countCompletedSteps(progress, item.id);
                    const complete = itemDone === item.steps.length;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectLesson(item)}
                        className={`w-full flex items-center gap-3 p-2.5 pr-3.5 rounded-2xl border text-left transition-colors min-h-[64px] ${
                          selected
                            ? 'bg-[#5C5F26] text-white border-[#4F521F]'
                            : 'bg-white text-[#2F3218] border-[#E5DEC9] hover:bg-[#F5F0E6]'
                        }`}
                      >
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                          style={{ backgroundColor: item.tintBg }}
                        >
                          <LessonPlantIcon lessonId={item.id} className="w-9 h-9" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-[10.5px] font-bold tabular-nums ${
                              selected ? 'text-[#E3E5C5]' : 'text-[#75705F]'
                            }`}
                          >
                            {String(idx + 1).padStart(2, '0')} · {item.level}
                          </p>
                          <p className="text-[14.5px] font-bold truncate leading-snug">
                            {item.title}
                          </p>
                          <p
                            className={`text-[11px] tabular-nums ${
                              selected ? 'text-[#E3E5C5]' : 'text-[#75705F]'
                            }`}
                          >
                            {itemDone}/{item.steps.length} done · {item.duration}
                          </p>
                        </div>
                        {complete ? (
                          <CheckCircle2
                            className={`w-5 h-5 shrink-0 ${
                              selected ? 'text-white' : 'text-[#1B663E]'
                            }`}
                          />
                        ) : (
                          <ChevronRight
                            className={`w-4 h-4 shrink-0 ${
                              selected ? 'text-[#E3E5C5]' : 'text-[#9B9486]'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            </>
          )}
        </AnimatePresence>

        {/* Toast Notification (positioned cleanly above thumb dock) */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.22, ease: PB_EASE }}
              style={{ bottom: `${DOCK_SAFE_PX + 12}px` }}
              className="fixed left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#1A3B29] text-white text-xs font-semibold shadow-lg whitespace-nowrap"
            >
              {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Potting Bench Soil-Filling Loading Screen */}
        <AnimatePresence>
          {isStageLoading && (
            <PottingBenchLoadingOverlay
              progress={loadProgress}
              subtitle="PREPARING THE GARDEN"
            />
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
          {PLANTING_LESSONS.length} tricky plants taught step by step on an interactive 3D cutaway
          potting bench — rotate every pot, inspect the roots, and skip the common mistakes.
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
            {overallPct}% complete · {PLANTING_LESSONS.length} interactive 3D lessons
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
