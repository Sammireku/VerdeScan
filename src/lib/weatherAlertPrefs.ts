// Customizable Frost, Heat, Wind Thresholds & Proactive Notification Preferences

export interface WeatherAlertPrefs {
  frostThresholdC: number;
  heatThresholdC: number;
  windThresholdKmh: number;
  proactiveAlertsEnabled: boolean;
  frostSeasonNote: string;
}

export const DEFAULT_WEATHER_ALERT_PREFS: WeatherAlertPrefs = {
  frostThresholdC: 8,
  heatThresholdC: 34,
  windThresholdKmh: 38,
  proactiveAlertsEnabled: true,
  frostSeasonNote: '',
};

const PREFS_STORAGE_KEY = 'verdescan_weather_alert_prefs';
const PREFS_UPDATED_EVENT = 'verdescan-weather-alert-prefs-updated';
let memoryPrefsFallback: WeatherAlertPrefs = { ...DEFAULT_WEATHER_ALERT_PREFS };

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function sanitizeWeatherAlertPrefs(
  raw: Partial<WeatherAlertPrefs> | null | undefined
): WeatherAlertPrefs {
  const src = raw ?? {};
  return {
    frostThresholdC: clamp(
      typeof src.frostThresholdC === 'number'
        ? src.frostThresholdC
        : DEFAULT_WEATHER_ALERT_PREFS.frostThresholdC,
      -2,
      14
    ),
    heatThresholdC: clamp(
      typeof src.heatThresholdC === 'number'
        ? src.heatThresholdC
        : DEFAULT_WEATHER_ALERT_PREFS.heatThresholdC,
      28,
      44
    ),
    windThresholdKmh: clamp(
      typeof src.windThresholdKmh === 'number'
        ? src.windThresholdKmh
        : DEFAULT_WEATHER_ALERT_PREFS.windThresholdKmh,
      24,
      75
    ),
    proactiveAlertsEnabled:
      typeof src.proactiveAlertsEnabled === 'boolean'
        ? src.proactiveAlertsEnabled
        : DEFAULT_WEATHER_ALERT_PREFS.proactiveAlertsEnabled,
    frostSeasonNote:
      typeof src.frostSeasonNote === 'string'
        ? src.frostSeasonNote.slice(0, 60)
        : DEFAULT_WEATHER_ALERT_PREFS.frostSeasonNote,
  };
}

export function loadWeatherAlertPrefs(): WeatherAlertPrefs {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...memoryPrefsFallback };
  }
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_WEATHER_ALERT_PREFS };
    return sanitizeWeatherAlertPrefs(JSON.parse(raw) as Partial<WeatherAlertPrefs>);
  } catch {
    return { ...memoryPrefsFallback };
  }
}

export function saveWeatherAlertPrefs(
  updates: Partial<WeatherAlertPrefs>
): WeatherAlertPrefs {
  const current = loadWeatherAlertPrefs();
  const next = sanitizeWeatherAlertPrefs({ ...current, ...updates });
  memoryPrefsFallback = next;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent(PREFS_UPDATED_EVENT));
    } catch {
      // ignore storage quota errors
    }
  }
  return next;
}

export function resetWeatherAlertPrefs(): WeatherAlertPrefs {
  memoryPrefsFallback = { ...DEFAULT_WEATHER_ALERT_PREFS };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(
        PREFS_STORAGE_KEY,
        JSON.stringify(DEFAULT_WEATHER_ALERT_PREFS)
      );
      window.dispatchEvent(new CustomEvent(PREFS_UPDATED_EVENT));
    } catch {
      // ignore
    }
  }
  return { ...DEFAULT_WEATHER_ALERT_PREFS };
}

export function subscribeWeatherAlertPrefs(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = () => listener();
  const onStorage = (e: StorageEvent) => {
    if (e.key === PREFS_STORAGE_KEY) listener();
  };
  window.addEventListener(PREFS_UPDATED_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(PREFS_UPDATED_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}
