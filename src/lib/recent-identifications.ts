// Persistent store for Recently Identified plants captured from the camera
import type { PlantIdentificationResult } from '@verdescan/shared';
import { db } from './db';

const RECENT_ID_STORAGE_KEY = 'verdescan_recent_identifications_v1';
const MAX_RECENT_ITEMS = 16;

export interface RecentIdentificationItem {
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  growthStage: PlantIdentificationResult['growthStage'];
  confidence: number;
  source?: string;
  thumbnailUrl: string;
  identifiedAt: string; // ISO string
  result: PlantIdentificationResult;
}

const listeners = new Set<() => void>();
let inMemoryRecentItems: RecentIdentificationItem[] = [];

export function subscribeRecentIdentifications(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function notifyListeners() {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // Ignore subscriber error
    }
  });
}

/**
 * Compresses a camera base64 or object URL into a compact persistent JPEG data URL thumbnail
 * so Recently Identified thumbnails survive page reloads and URL revocations.
 */
export async function createPersistentThumbnail(sourceUrl?: string | null): Promise<string> {
  if (!sourceUrl || typeof document === 'undefined') {
    return sourceUrl || '';
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxSide = 240;
        const scale = Math.min(1, maxSide / Math.max(img.width || 240, img.height || 240));
        const width = Math.max(1, Math.round((img.width || 240) * scale));
        const height = Math.max(1, Math.round((img.height || 240) * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(sourceUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      } catch {
        resolve(sourceUrl);
      }
    };
    img.onerror = () => resolve(sourceUrl);
    img.src =
      sourceUrl.startsWith('data:') ||
      sourceUrl.startsWith('blob:') ||
      sourceUrl.startsWith('http') ||
      sourceUrl.startsWith('/')
        ? sourceUrl
        : `data:image/jpeg;base64,${sourceUrl}`;
  });
}

export function getRecentIdentificationsSync(): RecentIdentificationItem[] {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(RECENT_ID_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          inMemoryRecentItems = parsed;
          return parsed;
        }
      }
    }
  } catch {
    // Fallback to in-memory copy
  }
  return inMemoryRecentItems;
}

export async function getRecentIdentifications(): Promise<RecentIdentificationItem[]> {
  const local = getRecentIdentificationsSync();
  if (local.length > 0) return local;

  try {
    const metaRow = await db.meta.get(RECENT_ID_STORAGE_KEY);
    if (metaRow && Array.isArray(metaRow.value)) {
      inMemoryRecentItems = metaRow.value as RecentIdentificationItem[];
      return inMemoryRecentItems;
    }
  } catch {
    // Ignore Dexie read failure
  }

  return inMemoryRecentItems;
}

export async function saveRecentIdentification(
  result: PlantIdentificationResult,
  cameraImageSource?: string | null
): Promise<RecentIdentificationItem> {
  const thumbnailUrl = await createPersistentThumbnail(
    cameraImageSource || result.referenceImageUrl || ''
  );

  const entry: RecentIdentificationItem = {
    id: result.id || `recent-${Date.now()}`,
    commonName: result.commonName,
    scientificName: result.scientificName,
    family: result.family,
    growthStage: result.growthStage,
    confidence: result.confidence,
    source: result.source,
    thumbnailUrl,
    identifiedAt: new Date().toISOString(),
    result,
  };

  const existing = await getRecentIdentifications();
  const filtered = existing.filter((item) => item.id !== entry.id);
  const next = [entry, ...filtered].slice(0, MAX_RECENT_ITEMS);
  inMemoryRecentItems = next;

  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(RECENT_ID_STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(RECENT_ID_STORAGE_KEY, JSON.stringify(next.slice(0, 6)));
      }
    } catch {
      // Ignore quota error
    }
  }

  try {
    await db.meta.put({ key: RECENT_ID_STORAGE_KEY, value: next });
  } catch {
    // Ignore Dexie failure
  }

  notifyListeners();
  return entry;
}

export async function clearRecentIdentifications(): Promise<void> {
  inMemoryRecentItems = [];
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(RECENT_ID_STORAGE_KEY);
    }
  } catch {
    // Ignore
  }
  try {
    await db.meta.delete(RECENT_ID_STORAGE_KEY);
  } catch {
    // Ignore
  }
  notifyListeners();
}
