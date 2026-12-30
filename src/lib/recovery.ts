// Local Photo Recovery Timeline & Organic Treatment Tracker (EXIF-stripped photos stored locally)

export type RecoveryStatus = 'improving' | 'steady' | 'worsening' | 'resolved';

export interface RecoveryLogEntry {
  id: string;
  plantId: string;
  plantName: string;
  concernName: string;
  treatmentApplied: string;
  status: RecoveryStatus;
  notes: string;
  photoDataUrl?: string;
  loggedAt: string; // YYYY-MM-DD
  createdAt: number;
}

const STORAGE_KEY = 'verdescan_recovery_timeline_v1';
const EVENT_NAME = 'verdescan-recovery-updated';
const MAX_TOTAL_ENTRIES = 60;

export function loadAllRecoveryEntries(): RecoveryLogEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllRecoveryEntries(entries: RecoveryLogEntry[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_TOTAL_ENTRIES)));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    // Handle localStorage quota pressure by stripping oldest embedded photos first
    const trimmed = entries.slice(0, 20).map((e, idx) =>
      idx > 5 ? { ...e, photoDataUrl: undefined } : e
    );
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
      window.dispatchEvent(new CustomEvent(EVENT_NAME));
    } catch {
      // ignore if still full
    }
  }
}

export function getRecoveryEntriesForPlant(plantId: string): RecoveryLogEntry[] {
  return loadAllRecoveryEntries()
    .filter((e) => e.plantId === plantId)
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function addRecoveryEntry(
  entry: Omit<RecoveryLogEntry, 'id' | 'createdAt' | 'loggedAt'> & { loggedAt?: string }
): RecoveryLogEntry {
  const newEntry: RecoveryLogEntry = {
    ...entry,
    id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    loggedAt: entry.loggedAt || new Date().toISOString().slice(0, 10),
    createdAt: Date.now(),
  };
  const next = [newEntry, ...loadAllRecoveryEntries()];
  saveAllRecoveryEntries(next);
  return newEntry;
}

export function deleteRecoveryEntry(entryId: string) {
  const next = loadAllRecoveryEntries().filter((e) => e.id !== entryId);
  saveAllRecoveryEntries(next);
}

export function subscribeRecovery(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener(EVENT_NAME, callback);
  return () => window.removeEventListener(EVENT_NAME, callback);
}
