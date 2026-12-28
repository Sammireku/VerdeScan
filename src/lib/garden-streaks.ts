// Daily Care Streaks & Weekly Garden Digest tracker persisted in localStorage
const STORAGE_KEY = 'verdescan_garden_streaks_v1';

export interface CareActivityEntry {
  date: string; // YYYY-MM-DD
  lessonsCompleted: number;
  careActions: number;
  scansLogged: number;
  xpEarned: number;
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  history: Record<string, CareActivityEntry>;
}

function getTodayIso(): string {
  return new Date().toISOString().split('T')[0];
}

function getDaysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split('T')[0];
}

export function loadStreakState(): StreakState {
  const fallback: StreakState = {
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    history: {},
  };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StreakState>;
    return {
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      longestStreak: typeof parsed.longestStreak === 'number' ? parsed.longestStreak : 0,
      lastActiveDate: typeof parsed.lastActiveDate === 'string' ? parsed.lastActiveDate : null,
      history: parsed.history && typeof parsed.history === 'object' ? parsed.history : {},
    };
  } catch {
    return fallback;
  }
}

function saveStreakState(state: StreakState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function recordGardenActivity(kind: 'lesson' | 'care' | 'scan', xpAmount = 10): StreakState {
  const state = loadStreakState();
  const today = getTodayIso();
  const yesterday = getDaysAgoIso(1);

  let nextStreak = state.currentStreak;
  if (state.lastActiveDate === today) {
    nextStreak = Math.max(1, nextStreak);
  } else if (state.lastActiveDate === yesterday) {
    nextStreak = nextStreak + 1;
  } else {
    nextStreak = 1;
  }

  const prevEntry: CareActivityEntry = state.history[today] ?? {
    date: today,
    lessonsCompleted: 0,
    careActions: 0,
    scansLogged: 0,
    xpEarned: 0,
  };

  const nextEntry: CareActivityEntry = {
    ...prevEntry,
    lessonsCompleted: prevEntry.lessonsCompleted + (kind === 'lesson' ? 1 : 0),
    careActions: prevEntry.careActions + (kind === 'care' ? 1 : 0),
    scansLogged: prevEntry.scansLogged + (kind === 'scan' ? 1 : 0),
    xpEarned: prevEntry.xpEarned + Math.max(0, xpAmount),
  };

  // Prune entries older than 30 days to keep localStorage lightweight
  const cutoff = getDaysAgoIso(30);
  const prunedHistory: Record<string, CareActivityEntry> = {};
  for (const [k, v] of Object.entries(state.history)) {
    if (k >= cutoff) prunedHistory[k] = v;
  }
  prunedHistory[today] = nextEntry;

  const updated: StreakState = {
    currentStreak: nextStreak,
    longestStreak: Math.max(state.longestStreak, nextStreak),
    lastActiveDate: today,
    history: prunedHistory,
  };

  saveStreakState(updated);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('verdescan-streak-updated'));
  }
  return updated;
}

export interface WeeklyDigestSummary {
  currentStreak: number;
  longestStreak: number;
  activeDaysThisWeek: number;
  lessonsThisWeek: number;
  careActionsThisWeek: number;
  scansThisWeek: number;
  xpThisWeek: number;
  last7Days: { date: string; label: string; active: boolean }[];
}

export function getWeeklyGardenDigest(): WeeklyDigestSummary {
  const state = loadStreakState();
  const today = getTodayIso();
  const yesterday = getDaysAgoIso(1);
  const activeStreak =
    state.lastActiveDate === today || state.lastActiveDate === yesterday ? state.currentStreak : 0;

  let activeDaysThisWeek = 0;
  let lessonsThisWeek = 0;
  let careActionsThisWeek = 0;
  let scansThisWeek = 0;
  let xpThisWeek = 0;

  const dayNames = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const last7Days: { date: string; label: string; active: boolean }[] = [];

  for (let i = 6; i >= 0; i--) {
    const iso = getDaysAgoIso(i);
    const d = new Date(`${iso}T12:00:00`);
    const entry = state.history[iso];
    const isActive = Boolean(
      entry && (entry.lessonsCompleted > 0 || entry.careActions > 0 || entry.scansLogged > 0)
    );
    if (isActive && entry) {
      activeDaysThisWeek++;
      lessonsThisWeek += entry.lessonsCompleted;
      careActionsThisWeek += entry.careActions;
      scansThisWeek += entry.scansLogged;
      xpThisWeek += entry.xpEarned;
    }
    last7Days.push({
      date: iso,
      label: dayNames[d.getDay()] ?? '?',
      active: isActive,
    });
  }

  return {
    currentStreak: activeStreak,
    longestStreak: state.longestStreak,
    activeDaysThisWeek,
    lessonsThisWeek,
    careActionsThisWeek,
    scansThisWeek,
    xpThisWeek,
    last7Days,
  };
}
