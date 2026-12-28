// Unified cross-feature bridge connecting Lessons, Garden Game, Diagnosis, Recovery & Weather
import {
  loadGardenGameState,
  saveGardenGameState,
  type GardenGameState,
} from './garden-game';
import { recordGardenActivity } from './garden-streaks';
import type { LessonId } from './planting-lessons';
import type { FullWeatherReport } from './weather';
import type { CropRecoveryLog } from '@verdescan/shared';

const CLAIMED_REWARDS_KEY = 'verdescan_lesson_game_rewards_v1';
const RECOVERY_LOGS_KEY = 'verdescan_recovery_logs';

export function getClaimedLessonRewards(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CLAIMED_REWARDS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

export interface LessonRewardOutcome {
  awarded: boolean;
  xpBonus: number;
  seedLabel: string;
}

/**
 * Grants a one-time starter XP & seed reward in Grow Your Garden when a lesson is completed.
 */
export function claimLessonCompletionReward(
  lessonId: LessonId,
  lessonPlantName: string
): LessonRewardOutcome {
  const claimed = getClaimedLessonRewards();
  if (claimed[lessonId]) {
    recordGardenActivity('lesson', 15);
    return { awarded: false, xpBonus: 0, seedLabel: lessonPlantName };
  }

  const xpBonus = 75;
  try {
    const nextClaimed = { ...claimed, [lessonId]: true };
    window.localStorage.setItem(CLAIMED_REWARDS_KEY, JSON.stringify(nextClaimed));
  } catch {
    // ignore
  }

  try {
    const game: GardenGameState = loadGardenGameState();
    const updatedGame: GardenGameState = {
      ...game,
      xp: game.xp + xpBonus,
      coins: game.coins + 40,
    };
    saveGardenGameState(updatedGame);
  } catch {
    // ignore game save errors
  }

  recordGardenActivity('lesson', xpBonus);
  return { awarded: true, xpBonus, seedLabel: `${lessonPlantName} Starter Seed` };
}

/**
 * Matches a diagnosis name, crop, or category to the most helpful planting lesson.
 */
export function matchLessonForProblem(
  problemName: string,
  category?: string
): { lessonId: LessonId; label: string; reason: string } | null {
  const text = `${problemName} ${category ?? ''}`.toLowerCase();

  if (text.includes('tomato') || text.includes('blight')) {
    return {
      lessonId: 'tomatoes',
      label: 'Planting Tomatoes',
      reason: 'Learn deep planting & lower-leaf pruning to reduce soil splash',
    };
  }
  if (text.includes('pepper') || text.includes('aphid') || text.includes('chili')) {
    return {
      lessonId: 'peppers',
      label: 'Growing Peppers',
      reason: 'Master pot airflow and node spacing for resilient pepper foliage',
    };
  }
  if (text.includes('strawberr') || text.includes('crown')) {
    return {
      lessonId: 'strawberries',
      label: 'Strawberry Crowns',
      reason: 'Prevent crown rot with proper planting height & straw mulch',
    };
  }
  if (text.includes('mildew') || text.includes('rust') || text.includes('fung')) {
    return {
      lessonId: 'basil',
      label: 'Bushy Basil Herbs',
      reason: 'Pinch & space canopies to boost airflow and fight leaf fungi',
    };
  }
  if (text.includes('clubroot') || text.includes('nematode') || text.includes('root')) {
    return {
      lessonId: 'carrots',
      label: 'Loose-Soil Carrots',
      reason: 'Prepare stone-free, well-draining beds for healthier roots',
    };
  }
  if (text.includes('mosaic') || text.includes('viral') || text.includes('cutting')) {
    return {
      lessonId: 'propagating',
      label: 'Propagating Cuttings',
      reason: 'Propagate clean, disease-free replacement starts safely',
    };
  }
  if (text.includes('seed') || text.includes('damping')) {
    return {
      lessonId: 'seed_starting',
      label: 'Starting from Seeds',
      reason: 'Build sterile airflow habits with humidity dome venting',
    };
  }
  if (text.includes('graft') || text.includes('stem') || text.includes('canker')) {
    return {
      lessonId: 'grafting',
      label: 'Stem Grafting Basics',
      reason: 'Learn clean cambium cuts and protective stem healing',
    };
  }

  return {
    lessonId: 'tomatoes',
    label: 'Planting Tomatoes',
    reason: 'Review foundational spacing, drainage & watering habits',
  };
}

/**
 * Adds a new case file directly to CropRecoveryTracker localStorage so Diagnosis flows into Recovery.
 */
export function startRecoveryCaseFromDiagnosis(input: {
  cropName: string;
  diagnosisTitle: string;
  notes: string;
  photoUrl?: string;
}): CropRecoveryLog {
  const today = new Date().toISOString().split('T')[0];
  const newCase: CropRecoveryLog = {
    id: `rec-${Date.now()}`,
    plantId: `plt-${Date.now()}`,
    cropName: input.cropName,
    diagnosisTitle: input.diagnosisTitle,
    initialSeverity: 'moderate',
    initialDate: today,
    recoveryScore: 25,
    beforePhotoUrl: input.photoUrl || '/assets/plants/tomato_leaf_blight.jpg',
    afterPhotoUrl: '/assets/plants/tomato_leaf_healthy.jpg',
    resolved: false,
    lastUpdated: today,
    treatmentTimeline: [
      {
        id: `tt-${Date.now()}`,
        date: today,
        action: 'Initial Diagnosis & Sanitation Plan',
        notes: input.notes,
        symptomsResolved: ['Case logged from Diagnosis'],
      },
    ],
  };

  try {
    const raw = window.localStorage.getItem(RECOVERY_LOGS_KEY);
    const existing: CropRecoveryLog[] = raw ? (JSON.parse(raw) as CropRecoveryLog[]) : [];
    const next = [newCase, ...existing];
    window.localStorage.setItem(RECOVERY_LOGS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }

  recordGardenActivity('scan', 20);
  return newCase;
}

export interface WeatherWateringNudge {
  action: 'skip' | 'water' | 'check';
  headline: string;
  detail: string;
  tone: 'emerald' | 'blue' | 'amber';
}

/**
 * Converts live weather data into a smart watering nudge for My Plants reminders.
 */
export function computeWeatherWateringNudge(weather: FullWeatherReport): WeatherWateringNudge {
  if (weather.rainChance >= 55 || weather.sceneMode === 'rain') {
    return {
      action: 'skip',
      headline: 'Rain likely — skip outdoor watering today',
      detail: `${weather.rainChance}% rain chance with ${weather.humidity}% humidity. Water only sheltered indoor pots if dry.`,
      tone: 'blue',
    };
  }
  if (weather.temperature >= 30 || weather.windSpeed >= 22 || weather.humidity <= 40) {
    return {
      action: 'water',
      headline: 'Warm/drying air — check topsoil moisture early',
      detail: `${weather.temperature}°C, ${weather.windSpeed} km/h wind, ${weather.humidity}% humidity increase evaporation. Water at the base before 9 AM.`,
      tone: 'amber',
    };
  }
  return {
    action: 'check',
    headline: 'Balanced watering day',
    detail: `Mild conditions (${weather.temperature}°C, ${weather.humidity}% humidity). Use the 2 cm finger test before watering.`,
    tone: 'emerald',
  };
}
