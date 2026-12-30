// Subtle animated cloud and raindrop particles for live weather forecast card headers.
// Pure CSS keyframes (GPU-composited transform/opacity), zero canvas overhead, reduced-motion safe.
import React, { useMemo } from 'react';
import type { WeatherSceneMode } from '../lib/weather';

export interface WeatherHeaderParticlesProps {
  sceneMode: WeatherSceneMode;
  rainChance?: number;
  rainMm?: number;
  className?: string;
}

interface DropSpec {
  id: number;
  leftPct: number;
  heightPx: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  widthPx: number;
}

// Deterministic particle layout so renders never jitter or re-randomize
const DROP_LAYOUT: ReadonlyArray<Omit<DropSpec, 'opacity'>> = [
  { id: 0, leftPct: 6, heightPx: 10, durationSec: 1.55, delaySec: -0.2, widthPx: 1.5 },
  { id: 1, leftPct: 14, heightPx: 8, durationSec: 1.85, delaySec: -1.1, widthPx: 1.25 },
  { id: 2, leftPct: 22, heightPx: 11, durationSec: 1.45, delaySec: -0.6, widthPx: 1.5 },
  { id: 3, leftPct: 31, heightPx: 7, durationSec: 1.95, delaySec: -1.5, widthPx: 1.25 },
  { id: 4, leftPct: 40, heightPx: 10, durationSec: 1.5, delaySec: -0.4, widthPx: 1.5 },
  { id: 5, leftPct: 49, heightPx: 9, durationSec: 1.75, delaySec: -1.25, widthPx: 1.25 },
  { id: 6, leftPct: 58, heightPx: 12, durationSec: 1.38, delaySec: -0.8, widthPx: 1.5 },
  { id: 7, leftPct: 67, heightPx: 8, durationSec: 1.9, delaySec: -0.15, widthPx: 1.25 },
  { id: 8, leftPct: 75, heightPx: 10, durationSec: 1.6, delaySec: -1.35, widthPx: 1.5 },
  { id: 9, leftPct: 83, heightPx: 9, durationSec: 1.7, delaySec: -0.5, widthPx: 1.25 },
  { id: 10, leftPct: 91, heightPx: 11, durationSec: 1.42, delaySec: -1.0, widthPx: 1.5 },
  { id: 11, leftPct: 27, heightPx: 8, durationSec: 1.8, delaySec: -0.95, widthPx: 1.25 },
  { id: 12, leftPct: 53, heightPx: 9, durationSec: 1.62, delaySec: -1.45, widthPx: 1.25 },
  { id: 13, leftPct: 79, heightPx: 10, durationSec: 1.48, delaySec: -0.35, widthPx: 1.5 },
];

export function getWeatherHeaderBackdropClass(
  sceneMode: WeatherSceneMode,
  rainChance = 0
): string {
  if (sceneMode === 'rain' || rainChance >= 60) {
    return 'bg-gradient-to-r from-[#EEF4FA] via-[#F2F6FA] to-[#E6EEF7]';
  }
  if (sceneMode === 'cloudy' || rainChance >= 30) {
    return 'bg-gradient-to-r from-[#F2F5F8] via-[#F7F6F1] to-[#ECEFF4]';
  }
  if (sceneMode === 'windy') {
    return 'bg-gradient-to-r from-[#F3F7F5] via-[#F8F6EE] to-[#EEF4F2]';
  }
  return 'bg-gradient-to-r from-[#FCF8EE] via-[#FAF6EC] to-[#F1F6F8]';
}

export function WeatherHeaderParticles({
  sceneMode,
  rainChance = 0,
  rainMm = 0,
  className = '',
}: WeatherHeaderParticlesProps) {
  const isHeavyRain = sceneMode === 'rain' || rainMm >= 1.5 || rainChance >= 65;
  const isLightRainOrCloudy =
    !isHeavyRain && (sceneMode === 'cloudy' || rainChance >= 25 || rainMm >= 0.2);

  const cloudFill = isHeavyRain
    ? 'rgba(100, 116, 139, 0.20)'
    : isLightRainOrCloudy
    ? 'rgba(148, 163, 184, 0.20)'
    : sceneMode === 'windy'
    ? 'rgba(148, 163, 184, 0.16)'
    : 'rgba(186, 214, 232, 0.20)';

  const cloudHighlight = isHeavyRain
    ? 'rgba(148, 163, 184, 0.22)'
    : 'rgba(255, 255, 255, 0.58)';

  const drops = useMemo<DropSpec[]>(() => {
    const count = isHeavyRain ? 14 : isLightRainOrCloudy ? 7 : 4;
    const baseOpacity = isHeavyRain ? 0.62 : isLightRainOrCloudy ? 0.42 : 0.22;
    const speedScale = isHeavyRain ? 0.85 : isLightRainOrCloudy ? 1.05 : 1.3;

    return DROP_LAYOUT.slice(0, count).map((spec, idx) => ({
      ...spec,
      durationSec: Number((spec.durationSec * speedScale).toFixed(2)),
      opacity: Number((baseOpacity * (idx % 2 === 0 ? 1 : 0.72)).toFixed(2)),
    }));
  }, [isHeavyRain, isLightRainOrCloudy]);

  const dropColor = isHeavyRain
    ? 'linear-gradient(to bottom, rgba(59,130,246,0), rgba(59,130,246,0.75))'
    : 'linear-gradient(to bottom, rgba(96,165,250,0), rgba(96,165,250,0.65))';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Ambient sky/mist glow */}
      <div
        className="vs-weather-mist absolute -top-6 right-4 w-36 h-20 rounded-full blur-2xl"
        style={{
          background: isHeavyRain
            ? 'radial-gradient(circle, rgba(96,165,250,0.22) 0%, rgba(148,163,184,0) 72%)'
            : 'radial-gradient(circle, rgba(251,191,36,0.16) 0%, rgba(186,230,253,0) 72%)',
        }}
      />

      {/* Soft drifting cloud 1 (upper left-center) */}
      <svg
        viewBox="0 0 120 48"
        className={`vs-weather-cloud ${
          sceneMode === 'windy' ? 'vs-weather-cloud-fast' : 'vs-weather-cloud-a'
        } absolute -top-2 left-[4%] w-24 h-10`}
      >
        <path
          d="M24 38h70c10 0 18-7 18-16 0-8.4-6.4-15.2-14.6-16C94 2.4 86.2 0 77.6 0c-9.8 0-18.3 5.2-22.9 13C52.1 11.7 49.2 11 46 11c-9.4 0-17 7.1-17.9 16.2C20.2 28.4 14 33 14 38h10z"
          fill={cloudFill}
        />
        <ellipse cx="76" cy="14" rx="14" ry="7" fill={cloudHighlight} opacity="0.45" />
      </svg>

      {/* Soft drifting cloud 2 (upper right) */}
      <svg
        viewBox="0 0 140 52"
        className="vs-weather-cloud vs-weather-cloud-b absolute -top-1.5 right-[6%] w-28 h-11"
      >
        <path
          d="M28 42h84c11.5 0 20.5-7.8 20.5-17.5 0-9.1-7.4-16.6-16.8-17.4C112 2.9 103.5 0 94 0 82.8 0 73.1 6.1 68.1 15c-3-1.4-6.4-2.2-10-2.2-11 0-20 8.1-20.9 18.4C26.9 32.1 19 37 19 42h9z"
          fill={cloudFill}
        />
        <ellipse cx="92" cy="15" rx="16" ry="7.5" fill={cloudHighlight} opacity="0.5" />
      </svg>

      {/* Subtle mid-band wisp cloud */}
      <svg
        viewBox="0 0 110 36"
        className="vs-weather-cloud vs-weather-cloud-a absolute top-5 right-[34%] w-20 h-7 opacity-70"
        style={{ animationDuration: '32s' }}
      >
        <path
          d="M20 30h68c8 0 14-5.2 14-11.5S96 7 88 7c-1.8 0-3.5.3-5.1.8C78.9 3 72.7 0 65.8 0 57 0 49.4 5.2 46.2 12.6c-1.7-.6-3.5-.9-5.4-.9-8.8 0-16 6.1-16 13.8 0 1.6.3 3.1.9 4.5H20z"
          fill={cloudHighlight}
        />
      </svg>

      {/* Delicate slanted raindrop particles */}
      {drops.map((drop) => (
        <span
          key={drop.id}
          className="vs-weather-drop absolute top-0 rounded-full"
          style={
            {
              left: `${drop.leftPct}%`,
              width: `${drop.widthPx}px`,
              height: `${drop.heightPx}px`,
              background: dropColor,
              '--drop-duration': `${drop.durationSec}s`,
              '--drop-delay': `${drop.delaySec}s`,
              '--drop-opacity': String(drop.opacity),
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
