// Localized Frost & Extreme Weather Alert Banner for the Home Dashboard
import React, { useState, useEffect, useMemo } from 'react';
import {
  AlertTriangle,
  Snowflake,
  Flame,
  CloudRain,
  Wind,
  Sun,
  X,
  ChevronRight,
  ChevronDown,
  Bot,
  ShieldCheck,
  CheckCircle2,
  Sprout,
  SlidersHorizontal,
} from 'lucide-react';
import type { Plant } from '@verdescan/shared';
import type { WeatherData } from './WeatherWidget';
import type { FullWeatherReport } from '../lib/weather';
import {
  evaluateExtremeWeatherAlert,
  fromLegacyWeatherData,
  type WeatherAlertType,
} from '../lib/weatherAlerts';
import {
  loadWeatherAlertPrefs,
  subscribeWeatherAlertPrefs,
  type WeatherAlertPrefs,
} from '../lib/weatherAlertPrefs';
import { checkAndDispatchProactiveWeatherAlert } from '../lib/notification-scheduler';
import { useLocale } from '../lib/i18n';

export interface WeatherAlertBannerProps {
  weather?: FullWeatherReport | null;
  gardenPlants?: Plant[];
  prefs?: WeatherAlertPrefs;
  onOpenBotanist?: (prefillPrompt?: string) => void;
  onOpenPlantCare?: () => void;
  onOpenSettings?: () => void;
}

interface AlertVisualTheme {
  icon: typeof AlertTriangle;
  bgClass: string;
  borderClass: string;
  titleClass: string;
  bodyClass: string;
  iconBoxClass: string;
  severityTextClass: string;
  metricBadgeClass: string;
}

const ALERT_THEMES: Record<WeatherAlertType, AlertVisualTheme> = {
  frost_freeze: {
    icon: Snowflake,
    bgClass: 'bg-[#EFF6FF]',
    borderClass: 'border-[#93C5FD]',
    titleClass: 'text-[#1E3A8A]',
    bodyClass: 'text-[#1E40AF]',
    iconBoxClass: 'bg-[#DBEAFE] text-[#1D4ED8]',
    severityTextClass: 'text-[#1D4ED8]',
    metricBadgeClass: 'bg-[#1D4ED8] text-white',
  },
  frost_risk: {
    icon: Snowflake,
    bgClass: 'bg-[#F0F9FF]',
    borderClass: 'border-[#7DD3FC]',
    titleClass: 'text-[#0C4A6E]',
    bodyClass: 'text-[#075985]',
    iconBoxClass: 'bg-[#E0F2FE] text-[#0284C7]',
    severityTextClass: 'text-[#0369A1]',
    metricBadgeClass: 'bg-[#0369A1] text-white',
  },
  heatwave: {
    icon: Flame,
    bgClass: 'bg-[#FFFBEB]',
    borderClass: 'border-[#FCD34D]',
    titleClass: 'text-[#78350F]',
    bodyClass: 'text-[#92400E]',
    iconBoxClass: 'bg-[#FEF3C7] text-[#D97706]',
    severityTextClass: 'text-[#B45309]',
    metricBadgeClass: 'bg-[#C2410C] text-white',
  },
  high_wind: {
    icon: Wind,
    bgClass: 'bg-[#F8FAFC]',
    borderClass: 'border-[#CBD5E1]',
    titleClass: 'text-[#0F172A]',
    bodyClass: 'text-[#334155]',
    iconBoxClass: 'bg-[#E2E8F0] text-[#334155]',
    severityTextClass: 'text-[#334155]',
    metricBadgeClass: 'bg-[#1E293B] text-white',
  },
  heavy_rain: {
    icon: CloudRain,
    bgClass: 'bg-[#F0FDF4]',
    borderClass: 'border-[#86EFAC]',
    titleClass: 'text-[#14532D]',
    bodyClass: 'text-[#166534]',
    iconBoxClass: 'bg-[#DCFCE7] text-[#15803D]',
    severityTextClass: 'text-[#15803D]',
    metricBadgeClass: 'bg-[#15803D] text-white',
  },
  extreme_uv: {
    icon: Sun,
    bgClass: 'bg-[#FFF7ED]',
    borderClass: 'border-[#FDBA74]',
    titleClass: 'text-[#7C2D12]',
    bodyClass: 'text-[#9A3412]',
    iconBoxClass: 'bg-[#FFEDD5] text-[#EA580C]',
    severityTextClass: 'text-[#C2410C]',
    metricBadgeClass: 'bg-[#EA580C] text-white',
  },
  fungal_risk: {
    icon: AlertTriangle,
    bgClass: 'bg-[#FFF1F2]',
    borderClass: 'border-[#FDA4AF]',
    titleClass: 'text-[#881337]',
    bodyClass: 'text-[#9F1239]',
    iconBoxClass: 'bg-[#FFE4E6] text-[#E11D48]',
    severityTextClass: 'text-[#BE123C]',
    metricBadgeClass: 'bg-[#BE123C] text-white',
  },
  drought: {
    icon: Wind,
    bgClass: 'bg-[#FEFCE8]',
    borderClass: 'border-[#FDE047]',
    titleClass: 'text-[#713F12]',
    bodyClass: 'text-[#854D0E]',
    iconBoxClass: 'bg-[#FEF9C3] text-[#CA8A04]',
    severityTextClass: 'text-[#A16207]',
    metricBadgeClass: 'bg-[#A16207] text-white',
  },
};

function readStoredWeatherReport(): FullWeatherReport | null {
  if (typeof window === 'undefined') return null;
  try {
    const fullRaw = localStorage.getItem('verdescan_full_weather');
    if (fullRaw) {
      const parsed = JSON.parse(fullRaw) as FullWeatherReport;
      if (parsed && typeof parsed.temperature === 'number') {
        return parsed;
      }
    }
    const legacyRaw = localStorage.getItem('verdescan_cached_weather');
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw) as WeatherData;
      if (legacy && typeof legacy.temperature === 'number') {
        return fromLegacyWeatherData(legacy);
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function WeatherAlertBanner({
  weather: weatherProp,
  gardenPlants,
  prefs: prefsProp,
  onOpenBotanist,
  onOpenPlantCare,
  onOpenSettings,
}: WeatherAlertBannerProps) {
  const { locale } = useLocale();
  const [storedWeather, setStoredWeather] = useState<FullWeatherReport | null>(() =>
    weatherProp ? null : readStoredWeatherReport()
  );
  const [storedPrefs, setStoredPrefs] = useState<WeatherAlertPrefs>(() =>
    prefsProp ?? loadWeatherAlertPrefs()
  );
  const [dismissedSignature, setDismissedSignature] = useState<string | null>(null);
  const [stepsExpanded, setStepsExpanded] = useState(false);

  useEffect(() => {
    if (weatherProp) return;
    const syncStored = () => {
      setStoredWeather(readStoredWeatherReport());
    };
    syncStored();
    const interval = setInterval(syncStored, 4000);
    return () => clearInterval(interval);
  }, [weatherProp]);

  useEffect(() => {
    if (prefsProp) return;
    setStoredPrefs(loadWeatherAlertPrefs());
    return subscribeWeatherAlertPrefs(() => {
      setStoredPrefs(loadWeatherAlertPrefs());
    });
  }, [prefsProp]);

  const effectiveWeather = weatherProp ?? storedWeather;
  const activePrefs = prefsProp ?? storedPrefs;

  const alert = useMemo(
    () =>
      evaluateExtremeWeatherAlert(effectiveWeather, locale, {
        prefs: activePrefs,
        gardenPlants,
      }),
    [effectiveWeather, locale, activePrefs, gardenPlants]
  );

  // Trigger deduplicated proactive native notification if critical/warning and user consented
  useEffect(() => {
    if (!alert) return;
    void checkAndDispatchProactiveWeatherAlert(alert, activePrefs.proactiveAlertsEnabled);
  }, [alert, activePrefs.proactiveAlertsEnabled]);

  // Reset expandable panel if the active alert signature changes
  useEffect(() => {
    setStepsExpanded(false);
  }, [alert?.signature]);

  if (!alert || dismissedSignature === alert.signature) {
    return null;
  }

  const theme = ALERT_THEMES[alert.type];
  const IconComponent = theme.icon;

  return (
    <section
      role="status"
      aria-live="polite"
      aria-label={alert.title}
      className={`p-4 sm:p-5 rounded-3xl border ${theme.borderClass} ${theme.bgClass} shadow-[0_2px_10px_rgba(25,32,29,0.04)] space-y-3 transition-colors`}
    >
      {/* Top Row: Domain Icon + Unboxed Metadata Kicker + Headline + Metric + Dismiss */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${theme.iconBoxClass}`}
            aria-hidden="true"
          >
            <IconComponent className="w-5 h-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-bold">
              <span className={theme.severityTextClass}>{alert.severityLabel}</span>
              <span className="text-stone-400" aria-hidden="true">
                &middot;
              </span>
              <span className="text-stone-600">{alert.timingLabel}</span>
              <span className="text-stone-400" aria-hidden="true">
                &middot;
              </span>
              <span className="text-stone-700 truncate max-w-[140px]">
                {alert.locationShort}
              </span>
              {alert.frostSeasonNote && (
                <>
                  <span className="text-stone-400" aria-hidden="true">
                    &middot;
                  </span>
                  <span className="text-stone-600 truncate max-w-[140px]">
                    {alert.frostSeasonNote}
                  </span>
                </>
              )}
            </div>

            <h3
              className={`text-sm sm:text-base font-extrabold leading-snug mt-0.5 ${theme.titleClass}`}
            >
              {alert.title}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <span
            className={`text-xs font-extrabold tabular-nums px-2.5 py-1 rounded-lg whitespace-nowrap ${theme.metricBadgeClass}`}
          >
            {alert.metricSummary}
          </span>

          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-10 h-11 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-black/5 transition-colors"
              title="Alert thresholds"
              aria-label="Configure frost and weather alert thresholds"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setDismissedSignature(alert.signature)}
            className="w-11 h-11 -mr-2 -mt-2 rounded-full flex items-center justify-center text-stone-500 hover:text-stone-800 hover:bg-black/5 transition-colors"
            title={alert.dismissLabel}
            aria-label={alert.dismissLabel}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Concise Localized Agronomic Summary */}
      <p className={`text-xs sm:text-[13px] leading-relaxed ${theme.bodyClass}`}>
        {alert.description}
      </p>

      {/* Crop-Specific Sensitivity Callout (My Garden Match) */}
      {alert.affectedCrops.length > 0 && (
        <div className={`pt-2 border-t border-black/10 flex items-start gap-2 text-xs ${theme.titleClass}`}>
          <Sprout className={`w-4 h-4 shrink-0 mt-0.5 ${theme.severityTextClass}`} aria-hidden="true" />
          <p className="leading-snug">
            <span className="font-bold">{alert.affectedCropsHeading}:</span>{' '}
            <span className="font-semibold">{alert.affectedCrops.join(', ')}</span>
          </p>
        </div>
      )}

      {/* Optional Expandable Action Checklist (Hairline Divider, Zero Nested Cards) */}
      {stepsExpanded && alert.checklist.length > 0 && (
        <ul className={`pt-2.5 border-t border-black/10 space-y-1.5 text-xs ${theme.titleClass}`}>
          {alert.checklist.map((step, idx) => (
            <li key={idx} className="flex items-start gap-2 leading-snug">
              <CheckCircle2
                className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${theme.severityTextClass}`}
                aria-hidden="true"
              />
              <span>{step}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Action Strip (Minimum 44px Touch Targets) */}
      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onOpenBotanist?.(alert.askBotanistPrompt)}
          className="bg-[#182635] hover:bg-[#24384C] text-white text-xs font-bold px-4 py-2 rounded-xl min-h-[44px] flex items-center gap-1.5 shadow-2xs transition-colors active:scale-[0.99] whitespace-nowrap"
        >
          <Bot className="w-3.5 h-3.5 text-[#86EFAC]" aria-hidden="true" />
          <span>{alert.askBotanistLabel}</span>
        </button>

        {onOpenPlantCare && (
          <button
            type="button"
            onClick={onOpenPlantCare}
            className={`bg-white hover:bg-stone-50 text-xs font-bold px-3.5 py-2 rounded-xl border border-black/10 min-h-[44px] flex items-center gap-1 transition-colors active:scale-[0.99] whitespace-nowrap ${theme.titleClass}`}
          >
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{alert.careGuideLabel}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-60" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setStepsExpanded((prev) => !prev)}
          aria-expanded={stepsExpanded}
          className={`ml-auto text-xs font-bold px-2.5 py-2 rounded-xl hover:bg-black/5 min-h-[44px] flex items-center gap-1 transition-colors whitespace-nowrap ${theme.severityTextClass}`}
        >
          <span>{stepsExpanded ? alert.hideStepsLabel : alert.showStepsLabel}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${stepsExpanded ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </section>
  );
}
