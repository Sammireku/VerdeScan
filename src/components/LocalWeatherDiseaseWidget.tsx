// Dynamic Local Weather & Leaf-Wetness Disease Prevention Widget for the Home Dashboard
import React, { useMemo, useState } from 'react';
import {
  Thermometer,
  Droplets,
  CloudRain,
  MapPin,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Camera,
  Bot,
  Wind,
  AlertTriangle,
  Clock,
  Sprout,
  Snowflake,
  Flame,
} from 'lucide-react';
import type { Plant } from '@verdescan/shared';
import {
  type FullWeatherReport,
  type LeafWetnessLevel,
  computeLeafWetnessRisk,
  buildHourlyTimeline,
  personalizeWeatherRiskForCrops,
} from '../lib/weather';
import { triggerHaptic } from '../lib/haptics';
import {
  WeatherHeaderParticles,
  getWeatherHeaderBackdropClass,
} from './WeatherHeaderParticles';

export interface LocalWeatherDiseaseWidgetProps {
  weather: FullWeatherReport;
  gardenPlants?: Plant[];
  isRefreshing: boolean;
  onRefresh: () => void;
  onChangeLocation: () => void;
  onScanLeaf: () => void;
  onAskBotanist: (prefill: string) => void;
}

const LEVEL_STYLES: Record<
  LeafWetnessLevel,
  {
    badgeBg: string;
    badgeText: string;
    bannerBg: string;
    bannerBorder: string;
    iconBg: string;
    iconText: string;
    barColor: string;
  }
> = {
  low: {
    badgeBg: 'bg-[#E6F4EC]',
    badgeText: 'text-[#15803D]',
    bannerBg: 'bg-[#F3FAF6]',
    bannerBorder: 'border-[#CCE6D7]',
    iconBg: 'bg-[#E6F4EC]',
    iconText: 'text-[#1B663E]',
    barColor: '#1B663E',
  },
  moderate: {
    badgeBg: 'bg-[#FEF3DC]',
    badgeText: 'text-[#B45309]',
    bannerBg: 'bg-[#FFFBF0]',
    bannerBorder: 'border-[#F2DFB3]',
    iconBg: 'bg-[#FEF3DC]',
    iconText: 'text-[#D97706]',
    barColor: '#D97706',
  },
  high: {
    badgeBg: 'bg-[#FFEDD5]',
    badgeText: 'text-[#C2410C]',
    bannerBg: 'bg-[#FFF7ED]',
    bannerBorder: 'border-[#F5CFA6]',
    iconBg: 'bg-[#FFEDD5]',
    iconText: 'text-[#C2410C]',
    barColor: '#EA580C',
  },
  critical: {
    badgeBg: 'bg-[#FEE2E2]',
    badgeText: 'text-[#B91C1C]',
    bannerBg: 'bg-[#FEF2F2]',
    bannerBorder: 'border-[#F5BDBD]',
    iconBg: 'bg-[#FEE2E2]',
    iconText: 'text-[#DC2626]',
    barColor: '#DC2626',
  },
};

export function LocalWeatherDiseaseWidget({
  weather,
  gardenPlants = [],
  isRefreshing,
  onRefresh,
  onChangeLocation,
  onScanLeaf,
  onAskBotanist,
}: LocalWeatherDiseaseWidgetProps) {
  const [tipsExpanded, setTipsExpanded] = useState(false);
  const [scrubHourIdx, setScrubHourIdx] = useState(0);

  const risk = useMemo(() => computeLeafWetnessRisk(weather), [weather]);
  const styles = LEVEL_STYLES[risk.level];
  const isElevated = risk.level === 'high' || risk.level === 'critical';

  const hourlyPoints = useMemo(() => buildHourlyTimeline(weather), [weather]);
  const activeHour = hourlyPoints[Math.min(scrubHourIdx, hourlyPoints.length - 1)] || hourlyPoints[0];
  const bestMorningWindow = useMemo(
    () => hourlyPoints.find((pt) => pt.isBestMorningWindow) ?? null,
    [hourlyPoints]
  );

  const cropAlerts = useMemo(
    () => personalizeWeatherRiskForCrops(risk, weather, gardenPlants),
    [risk, weather, gardenPlants]
  );

  const botanistPrompt = useMemo(() => {
    const diseaseList =
      risk.diseasesAtRisk.length > 0 ? risk.diseasesAtRisk.join(', ') : 'fungal leaf diseases';
    const cropContext =
      cropAlerts.length > 0
        ? ` Planted crops to protect: ${cropAlerts.map((c) => c.cropLabel).join(', ')}.`
        : '';
    return `Local conditions in ${weather.locationName}: ${weather.temperature}°C, ${weather.humidity}% humidity, dew point ${weather.dewPoint}°C (spread ${risk.dewSpreadC}°C), leaf wetness risk ${risk.score}/100 (${risk.label}).${cropContext} What organic steps should I take to prevent ${diseaseList}?`;
  }, [weather, risk, cropAlerts]);

  return (
    <section
      aria-label="Local weather and leaf wetness disease alert"
      className="bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_10px_rgba(25,32,29,0.04)] space-y-3.5 overflow-hidden"
    >
      {/* Header: Location & Refresh with subtle animated clouds & raindrops */}
      <div
        className={`vs-weather-header-bg relative overflow-hidden -mx-4 -mt-4 px-4 pt-4 pb-3 border-b border-[#EFE9DB] ${getWeatherHeaderBackdropClass(
          weather.sceneMode,
          weather.rainChance
        )}`}
      >
        <WeatherHeaderParticles
          sceneMode={weather.sceneMode}
          rainChance={weather.rainChance}
          rainMm={weather.rainExpectedMm}
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              onChangeLocation();
            }}
            className="inline-flex items-center gap-1.5 min-w-0 text-left hover:opacity-80 transition-opacity min-h-[36px]"
            title="Change local weather location"
          >
            <span className="w-7 h-7 rounded-lg bg-white/90 border border-[#DCEAE1] text-[#1B663E] flex items-center justify-center shrink-0 shadow-xs">
              <MapPin className="w-3.5 h-3.5" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-extrabold text-[#19201D] leading-tight truncate">
                {weather.locationName}
              </span>
              <span className="block text-[11px] text-[#565A52] leading-tight truncate">
                Local microclimate · {weather.condition}
              </span>
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className={`text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap shadow-xs ${styles.badgeBg} ${styles.badgeText}`}
            >
              {risk.label}
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onRefresh();
              }}
              disabled={isRefreshing}
              className="w-9 h-9 rounded-xl bg-white/85 hover:bg-white border border-black/5 text-[#3F4A44] flex items-center justify-center transition-colors disabled:opacity-60 shadow-xs"
              aria-label="Refresh local weather"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Primary Metrics: Temp, Humidity, Leaf Wetness */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-2xl bg-[#FBF8F1] border border-[#EFE9DB] p-2.5 space-y-1">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6B675E]">
            <Thermometer className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
            <span>Temp</span>
          </div>
          <p className="text-xl font-extrabold text-[#19201D] tabular-nums leading-none">
            {weather.temperature}&deg;C
          </p>
          <p className="text-[10.5px] text-[#736F66] truncate">Feels {weather.feelsLike}&deg;C</p>
        </div>

        <div className="rounded-2xl bg-[#FBF8F1] border border-[#EFE9DB] p-2.5 space-y-1">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6B675E]">
            <Droplets className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <span>Humidity</span>
          </div>
          <p className="text-xl font-extrabold text-[#19201D] tabular-nums leading-none">
            {weather.humidity}%
          </p>
          <p className="text-[10.5px] text-[#736F66] truncate">Dew {weather.dewPoint}&deg;C</p>
        </div>

        <div className="rounded-2xl bg-[#FBF8F1] border border-[#EFE9DB] p-2.5 space-y-1">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#6B675E]">
            <CloudRain className="w-3.5 h-3.5 shrink-0" style={{ color: styles.barColor }} />
            <span>Wetness</span>
          </div>
          <p className="text-xl font-extrabold text-[#19201D] tabular-nums leading-none">
            {risk.score}
            <span className="text-[11px] font-bold text-[#736F66]">/100</span>
          </p>
          <p className="text-[10.5px] text-[#736F66] truncate">
            ~{risk.estimatedWetHours}h damp
          </p>
        </div>
      </div>

      {/* Leaf Wetness Meter + Context Line */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px] text-[#625D52]">
          <span className="font-semibold inline-flex items-center gap-1">
            <Wind className="w-3 h-3 text-[#6B675E]" />
            <span>
              Dew spread &Delta;{risk.dewSpreadC}&deg;C · Wind {weather.windSpeed} km/h
            </span>
          </span>
          <span className="font-semibold tabular-nums">Rain {weather.rainChance}%</span>
        </div>
        <div className="relative h-2 rounded-full bg-gradient-to-r from-[#1B663E] via-[#EAB308] to-[#DC2626]">
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-[2.5px] border-[#19201D] shadow-sm transition-all duration-500"
            style={{ left: `${Math.max(4, Math.min(96, risk.score))}%` }}
          />
        </div>
      </div>

      {/* 24-Hour Interactive Rain & Leaf-Wetness Timeline Scrub */}
      <div className="rounded-2xl bg-[#FBF8F1] border border-[#EFE9DB] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#19201D]">
            <Clock className="w-3.5 h-3.5 text-[#1B663E] shrink-0" />
            <span>24h Wetness &amp; Rain Timeline</span>
          </div>
          {bestMorningWindow && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E6F4EC] text-[#15803D] whitespace-nowrap">
              Best water: {bestMorningWindow.hourLabel}
            </span>
          )}
        </div>

        {/* Mini spark bars for 24h wetness (click/scrub highlights hour) */}
        <div className="flex items-end gap-[2px] h-10 pt-1" aria-hidden="true">
          {hourlyPoints.map((pt, idx) => {
            const isSelected = idx === scrubHourIdx;
            const barColor =
              pt.wetnessScore >= 72
                ? 'bg-[#DC2626]'
                : pt.wetnessScore >= 52
                ? 'bg-[#EA580C]'
                : pt.rainChance >= 45
                ? 'bg-[#3B82F6]'
                : pt.isBestMorningWindow
                ? 'bg-[#16A34A]'
                : 'bg-[#CBD5E1]';
            return (
              <div
                key={idx}
                className={`flex-1 rounded-t-sm transition-all ${barColor} ${
                  isSelected ? 'opacity-100 ring-1 ring-[#19201D]' : 'opacity-55'
                }`}
                style={{ height: `${Math.max(16, pt.wetnessScore)}%` }}
              />
            );
          })}
        </div>

        <input
          type="range"
          min={0}
          max={Math.max(0, hourlyPoints.length - 1)}
          step={1}
          value={scrubHourIdx}
          onChange={(e) => setScrubHourIdx(Number(e.target.value))}
          aria-label="Scrub 24-hour rain and leaf wetness forecast"
          className="w-full h-2 accent-[#1B663E] cursor-pointer"
        />

        {activeHour && (
          <div className="flex items-center justify-between gap-2 text-[11px] flex-wrap pt-0.5">
            <span className="font-extrabold text-[#19201D]">
              {activeHour.hourLabel} · {activeHour.temp}&deg;C
            </span>
            <span className="text-[#5E6D65] font-semibold tabular-nums">
              RH {activeHour.humidity}% · Rain {activeHour.rainChance}% · Wetness{' '}
              <span
                className={
                  activeHour.wetnessScore >= 60
                    ? 'text-[#B91C1C] font-bold'
                    : activeHour.wetnessScore >= 35
                    ? 'text-[#B45309] font-bold'
                    : 'text-[#15803D] font-bold'
                }
              >
                {activeHour.wetnessScore}/100
              </span>
            </span>
          </div>
        )}
      </div>

      {/* Personalized Frost, Heat & Disease Risk for Planted Crops */}
      {cropAlerts.length > 0 && (
        <div className="rounded-2xl bg-[#F3FAF6] border border-[#CCE6D7] p-3 space-y-2">
          <p className="text-[10.5px] font-black uppercase tracking-wider text-[#1A3B29] flex items-center gap-1.5">
            <Sprout className="w-3.5 h-3.5 text-[#1B663E]" />
            <span>Your Planted Crops Watch</span>
          </p>
          <div className="space-y-1.5">
            {cropAlerts.map((alert) => (
              <div
                key={alert.cropId}
                className="flex items-start gap-2 bg-white/90 rounded-xl p-2 border border-[#DCEAE1]"
              >
                <span className="text-sm shrink-0 leading-none mt-0.5">
                  {alert.type === 'frost' ? (
                    <Snowflake className="w-4 h-4 text-[#0284C7]" />
                  ) : alert.type === 'heat' ? (
                    <Flame className="w-4 h-4 text-[#EA580C]" />
                  ) : (
                    alert.emoji
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11.5px] font-extrabold text-[#19201D] leading-snug">
                    {alert.headline}
                  </p>
                  <p className="text-[11px] text-[#5E6D65] leading-snug">{alert.tip}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Leaf Wetness Disease Prevention Alert Card */}
      <div className={`rounded-2xl border p-3 space-y-2.5 ${styles.bannerBg} ${styles.bannerBorder}`}>
        <div className="flex items-start gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${styles.iconBg} ${styles.iconText}`}
          >
            {isElevated ? (
              <ShieldAlert className="w-4.5 h-4.5" />
            ) : risk.level === 'moderate' ? (
              <AlertTriangle className="w-4.5 h-4.5" />
            ) : (
              <ShieldCheck className="w-4.5 h-4.5" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-[13px] font-extrabold text-[#19201D] leading-snug">
              {risk.headline}
            </p>
            <p className="text-xs text-[#4F4B41] leading-relaxed">{risk.summary}</p>
          </div>
        </div>

        {/* Diseases at Risk */}
        {risk.diseasesAtRisk.length > 0 && (
          <div className="flex items-center flex-wrap gap-1.5 pt-0.5">
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#6B675E] mr-0.5">
              Watch for:
            </span>
            {risk.diseasesAtRisk.map((name) => (
              <span
                key={name}
                className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-white/90 border border-[#E5DED0] text-[#3F4A44]"
              >
                {name}
              </span>
            ))}
          </div>
        )}

        {/* Expandable Organic Disease Prevention Checklist */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setTipsExpanded((v) => !v);
          }}
          className="w-full flex items-center justify-between text-xs font-bold text-[#1A3B29] pt-1 border-t border-black/5 min-h-[34px]"
          aria-expanded={tipsExpanded}
        >
          <span>
            {tipsExpanded
              ? 'Hide prevention checklist'
              : `Disease prevention checklist (${risk.preventionSteps.length} steps)`}
          </span>
          {tipsExpanded ? (
            <ChevronUp className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 shrink-0" />
          )}
        </button>

        {tipsExpanded && (
          <ul className="space-y-1.5 pt-0.5">
            {risk.preventionSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-[#3D423D] leading-snug">
                <span className="w-4 h-4 rounded-full bg-[#1B663E] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onScanLeaf();
          }}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#F5F1E8] hover:bg-[#EAE4D7] text-[#19201D] text-xs font-bold py-2.5 px-3 transition-colors min-h-[42px]"
        >
          <Camera className="w-3.5 h-3.5 text-[#1B663E] shrink-0" />
          <span>Scan a leaf</span>
        </button>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            onAskBotanist(botanistPrompt);
          }}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1A3B29] hover:bg-[#143021] text-white text-xs font-bold py-2.5 px-3 transition-colors min-h-[42px]"
        >
          <Bot className="w-3.5 h-3.5 text-[#78C441] shrink-0" />
          <span>Prevention plan</span>
        </button>
      </div>
    </section>
  );
}
