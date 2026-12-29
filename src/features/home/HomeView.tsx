// Redesigned VerdeScan Homepage featuring Three.js Animated Virtual Garden, Weather Bento Cards, Multi-Day Forecast, Farm Recommendations, and Recently Identified Shelf
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Search,
  Settings,
  Leaf,
  Bug,
  ChevronRight,
  ChevronDown,
  Sun,
  Cloud,
  CloudRain,
  Wind,
  Rainbow,
  Droplet,
  Droplets,
  Sprout,
  User,
  MapPin,
  RefreshCw,
  CalendarPlus,
  Radio,
  Bot,
  Compass,
  Users,
  Heart,
  BookOpen,
  Radar,
  FileSpreadsheet,
  Calculator,
  CalendarClock,
  Clock,
  Microscope,
  Camera,
  Activity,
  Navigation,
  Check,
  Diamond,
  Moon,
  Share2,
  Play,
  Pause,
  CloudLightning,
  SlidersHorizontal,
} from 'lucide-react';
import { KB_CROPS, KB_PROBLEMS, KB_GUIDES } from '@verdescan/kb';
import type { SoilSensorReading, Plant } from '@verdescan/shared';
import { VirtualGardenHero3D } from './VirtualGardenHero3D';
import { WeatherAlertBanner } from '../../components/WeatherAlertBanner';
import { LocalWeatherDiseaseWidget } from '../../components/LocalWeatherDiseaseWidget';
import { AgronomyTipCard } from '../../components/AgronomyTipCard';
import { PWAInstallButton } from '../../components/PWAInstallButton';
import { WeeklyDigestCard } from '../../components/WeeklyDigestCard';
import { triggerHaptic } from '../../lib/haptics';
import { useAuth } from '../../lib/auth';
import { useLocale } from '../../lib/i18n';
import { getGardenPlants } from '../../lib/garden';
import { evaluateSprayWindow } from '../../lib/weatherAlerts';
import {
  loadWeatherAlertPrefs,
  subscribeWeatherAlertPrefs,
  type WeatherAlertPrefs,
} from '../../lib/weatherAlertPrefs';
import {
  getRecentIdentifications,
  getRecentIdentificationsSync,
  subscribeRecentIdentifications,
  type RecentIdentificationItem,
} from '../../lib/recent-identifications';
import {
  loadSavedSensorReadings,
  saveSensorReadings,
  computeMoistureStatus,
} from '../../lib/soilSensor';
import {
  type FullWeatherReport,
  type WeatherSceneMode,
  type SavedFarmLocation,
  type GeocodedLocationOption,
  PRESET_FARM_ZONES,
  STORAGE_FARM_LOC_KEY,
  deriveForecastSceneState,
  loadCachedWeatherReport,
  fetchWeatherReportForCoords,
  searchLocationsByName,
  computeAverageSoilMoisture,
  loadWaterTankLevel,
  saveWaterTankLevel,
  generateFarmRecommendations,
} from '../../lib/weather';

export interface HomeViewProps {
  onOpenScan: (mode?: 'identify' | 'diagnose') => void;
  onOpenRecentPlant?: (item: RecentIdentificationItem) => void;
  onOpenSettings: () => void;
  onOpenPremium: () => void;
  onOpenAuth: () => void;
  onOpenFindSeeds?: () => void;
  onOpenPlantCare?: () => void;
  onOpenCommunity?: () => void;
  onOpenBotanist?: (prefill?: string) => void;
  onSelectCrop?: (cropId: string) => void;
  onOpenRecovery?: () => void;
  onOpenRadar?: () => void;
  onOpenReport?: () => void;
  onOpenCalculator?: () => void;
  onOpenHarvest?: () => void;
  onGoHome?: () => void;
  isSunlightMode?: boolean;
  onToggleSunlightMode?: () => void;
  isEveningMode?: boolean;
  onToggleEveningMode?: () => void;
  onOpenDatabase?: () => void;
  onOpenCalendar?: () => void;
  onOpenShare?: () => void;
}

type SearchFilterTab = 'all' | 'plants' | 'diseases' | 'resources';

function formatRelativeTime(isoDate: string): string {
  const ts = new Date(isoDate).getTime();
  if (!Number.isFinite(ts)) return 'Recently';
  const diffMin = Math.max(0, Math.round((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.round(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  return `${diffDays}d ago`;
}

function buildHourlyCurvePath(temps: number[]): { pathD: string; lastX: number; lastY: number } {
  const pts = temps.length >= 2 ? temps : [25, 27, 29, 28, 26];
  const minT = Math.min(...pts);
  const maxT = Math.max(...pts);
  const span = Math.max(2, maxT - minT);
  const w = 66;
  const h = 28;
  const padY = 5;

  const coords = pts.map((t, i) => {
    const x = (i / Math.max(1, pts.length - 1)) * w;
    const norm = (t - minT) / span;
    const y = h - padY - norm * (h - padY * 2);
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  const d = coords.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const last = coords[coords.length - 1];
  return { pathD: d, lastX: last.x, lastY: last.y };
}

function getUvColorClass(label: FullWeatherReport['uvLabel']): string {
  switch (label) {
    case 'Low':
      return 'text-[#15803D]';
    case 'Moderate':
      return 'text-[#D97706]';
    case 'High':
      return 'text-[#EA580C]';
    default:
      return 'text-[#DC2626]';
  }
}

export function HomeView({
  onOpenScan,
  onOpenRecentPlant,
  onOpenSettings,
  onOpenPremium,
  onOpenAuth,
  onOpenFindSeeds,
  onOpenPlantCare,
  onOpenCommunity,
  onOpenBotanist,
  onSelectCrop,
  onOpenRecovery,
  onOpenRadar,
  onOpenReport,
  onOpenCalculator,
  onOpenHarvest,
  isSunlightMode = false,
  onToggleSunlightMode,
  isEveningMode = false,
  onToggleEveningMode,
  onOpenDatabase,
  onOpenCalendar,
  onOpenShare,
}: HomeViewProps) {
  const { currentUser } = useAuth();
  const { locale } = useLocale();

  // Weather & Location State
  const [weather, setWeather] = useState<FullWeatherReport>(() => loadCachedWeatherReport());
  const [gardenPlants, setGardenPlants] = useState<Plant[]>([]);
  const [alertPrefs, setAlertPrefs] = useState<WeatherAlertPrefs>(() => loadWeatherAlertPrefs());
  const [sceneOverride, setSceneOverride] = useState<WeatherSceneMode | null>(null);
  const [forecastSimIndex, setForecastSimIndex] = useState<number | null>(null);
  const [isAutoPlayingForecast, setIsAutoPlayingForecast] = useState(false);
  const [showManualPreview, setShowManualPreview] = useState(false);
  const [isWeatherRefreshing, setIsWeatherRefreshing] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [locationQuery, setLocationQuery] = useState('');
  const [geoResults, setGeoResults] = useState<GeocodedLocationOption[]>([]);
  const [isSearchingGeo, setIsSearchingGeo] = useState(false);

  // Soil Telemetry & Water Tank State
  const [sensors, setSensors] = useState<SoilSensorReading[]>(() => loadSavedSensorReadings());
  const [waterTank, setWaterTank] = useState<{ percent: number; liters: number }>(() =>
    loadWaterTankLevel()
  );
  const [isSoilModalOpen, setIsSoilModalOpen] = useState(false);
  const [irrigateBoost, setIrrigateBoost] = useState(false);

  // Forecast & Recommendations Interaction State
  const [expandedDayDate, setExpandedDayDate] = useState<string | null>(null);
  const [scheduledActionIds, setScheduledActionIds] = useState<Record<string, string>>({});

  // Search & Recently Identified State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTab, setSearchTab] = useState<SearchFilterTab>('all');
  const [recentItems, setRecentItems] = useState<RecentIdentificationItem[]>(() =>
    getRecentIdentificationsSync()
  );
  const [brokenRecentThumbs, setBrokenRecentThumbs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    void getRecentIdentifications().then((items) => {
      if (active) setRecentItems(items);
    });
    const unsubscribe = subscribeRecentIdentifications(() => {
      void getRecentIdentifications().then((items) => {
        if (active) setRecentItems(items);
      });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Load saved garden crops & customizable alert thresholds
  useEffect(() => {
    let active = true;
    const loadGarden = () => {
      void getGardenPlants().then((plants) => {
        if (active) setGardenPlants(plants);
      });
    };
    loadGarden();
    window.addEventListener('verdescan-garden-updated', loadGarden);
    const unsubscribePrefs = subscribeWeatherAlertPrefs(() => {
      setAlertPrefs(loadWeatherAlertPrefs());
    });
    return () => {
      active = false;
      window.removeEventListener('verdescan-garden-updated', loadGarden);
      unsubscribePrefs();
    };
  }, []);

  const refreshWeatherForCoords = useCallback(
    async (
      lat: number,
      lon: number,
      name?: string,
      source: 'gps' | 'manual' | 'preset' = 'gps'
    ) => {
      setIsWeatherRefreshing(true);
      try {
        const next = await fetchWeatherReportForCoords(lat, lon, name, source);
        setWeather(next);
        setSceneOverride(null);
      } finally {
        setIsWeatherRefreshing(false);
      }
    },
    []
  );

  const detectGpsAndLoad = useCallback(() => {
    if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      setIsWeatherRefreshing(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          void refreshWeatherForCoords(
            pos.coords.latitude,
            pos.coords.longitude,
            undefined,
            'gps'
          );
        },
        () => {
          const def = PRESET_FARM_ZONES.green_valley;
          void refreshWeatherForCoords(def.lat, def.lon, def.name, 'preset');
        },
        { timeout: 6500 }
      );
    } else {
      const def = PRESET_FARM_ZONES.green_valley;
      void refreshWeatherForCoords(def.lat, def.lon, def.name, 'preset');
    }
  }, [refreshWeatherForCoords]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_FARM_LOC_KEY);
      if (stored) {
        const parsed: SavedFarmLocation = JSON.parse(stored);
        void refreshWeatherForCoords(parsed.lat, parsed.lon, parsed.name, 'manual');
        return;
      }
    } catch {
      // ignore
    }
    detectGpsAndLoad();
  }, [refreshWeatherForCoords, detectGpsAndLoad]);

  // Live Geocoding Search inside Location Modal
  useEffect(() => {
    if (!isLocationModalOpen) return;
    const trimmed = locationQuery.trim();
    if (trimmed.length < 2) {
      setGeoResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setIsSearchingGeo(true);
      const matches = await searchLocationsByName(trimmed);
      setGeoResults(matches);
      setIsSearchingGeo(false);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [locationQuery, isLocationModalOpen]);

  const handleSelectSavedLocation = (loc: SavedFarmLocation) => {
    triggerHaptic('tap');
    try {
      localStorage.setItem(STORAGE_FARM_LOC_KEY, JSON.stringify(loc));
    } catch {
      // ignore
    }
    setIsLocationModalOpen(false);
    setLocationQuery('');
    void refreshWeatherForCoords(loc.lat, loc.lon, loc.name, 'manual');
  };

  const handleUseGpsLocation = () => {
    triggerHaptic('tap');
    try {
      localStorage.removeItem(STORAGE_FARM_LOC_KEY);
    } catch {
      // ignore
    }
    setIsLocationModalOpen(false);
    detectGpsAndLoad();
  };

  // Trigger brief 3D sprinkler surge & update soil/tank when scheduling irrigation
  const handleRecommendationAction = (recId: string, actionType: string, targetDay?: string) => {
    triggerHaptic('success');
    if (actionType === 'ask_botanist') {
      onOpenBotanist?.(
        `Humidity is ${weather.humidity}% and temp is ${weather.temperature}°C in ${weather.locationName}. How should I care for my beds this week?`
      );
      return;
    }
    if (actionType === 'schedule_irrigation') {
      setIrrigateBoost(true);
      window.setTimeout(() => setIrrigateBoost(false), 4500);
      const nextTank = saveWaterTankLevel(waterTank.percent - 4);
      setWaterTank(nextTank);
      const boosted = sensors.map((s) => {
        const nextVwc = Math.min(48, Number((s.vwcPercentage + 4.5).toFixed(1)));
        return {
          ...s,
          vwcPercentage: nextVwc,
          lastUpdated: 'Irrigated now',
          status: computeMoistureStatus(nextVwc, s.minOptimalThreshold, s.criticalThreshold),
        };
      });
      setSensors(boosted);
      saveSensorReadings(boosted);
      setScheduledActionIds((prev) => ({ ...prev, [recId]: 'Scheduled for 6:00 AM' }));
      return;
    }
    if (actionType === 'skip_irrigation') {
      setScheduledActionIds((prev) => ({
        ...prev,
        [recId]: `Skipped for ${targetDay || 'rain day'}`,
      }));
    }
  };

  const handleIrrigateSinglePlot = (sensorId: string) => {
    triggerHaptic('success');
    setIrrigateBoost(true);
    window.setTimeout(() => setIrrigateBoost(false), 3500);
    const nextTank = saveWaterTankLevel(waterTank.percent - 2);
    setWaterTank(nextTank);
    const updated = sensors.map((s) => {
      if (s.sensorId !== sensorId) return s;
      const nextVwc = Math.min(48, Number((s.vwcPercentage + 8).toFixed(1)));
      return {
        ...s,
        vwcPercentage: nextVwc,
        lastUpdated: 'Irrigated just now',
        status: computeMoistureStatus(nextVwc, s.minOptimalThreshold, s.criticalThreshold),
      };
    });
    setSensors(updated);
    saveSensorReadings(updated);
  };

  // Auto-cycle through predicted 5-day forecast when Play is toggled on
  useEffect(() => {
    if (!isAutoPlayingForecast || weather.daily.length === 0) return;
    const timer = window.setInterval(() => {
      setForecastSimIndex((prev) => {
        if (prev === null) return 0;
        return (prev + 1) % weather.daily.length;
      });
    }, 2800);
    return () => window.clearInterval(timer);
  }, [isAutoPlayingForecast, weather.daily.length]);

  const soilStats = useMemo(() => computeAverageSoilMoisture(sensors), [sensors]);
  const forecastScene = useMemo(
    () => deriveForecastSceneState(weather, forecastSimIndex),
    [weather, forecastSimIndex]
  );
  const activeSceneMode: WeatherSceneMode = sceneOverride ?? forecastScene.sceneMode;
  const sprayWindow = useMemo(() => evaluateSprayWindow(weather, locale), [weather, locale]);
  const recommendations = useMemo(
    () => generateFarmRecommendations(weather, soilStats.avgPct),
    [weather, soilStats.avgPct]
  );

  const hourlyCurve = useMemo(() => buildHourlyCurvePath(weather.hourlyTemps), [weather.hourlyTemps]);
  const weekMinTemp = useMemo(
    () => Math.min(...weather.daily.map((d) => d.tempMin)),
    [weather.daily]
  );
  const weekMaxTemp = useMemo(
    () => Math.max(...weather.daily.map((d) => d.tempMax)),
    [weather.daily]
  );

  const displayName = currentUser?.name ? currentUser.name.trim().split(' ')[0] : 'Grower';

  // Multi-entity search across Plants, Diseases, and Resources
  const searchResults = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      return { plants: [], diseases: [], resources: [], total: 0 };
    }
    const matchedPlants = KB_CROPS.filter(
      (c) =>
        c.name.en.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.name.tw?.toLowerCase().includes(q)
    );
    const matchedDiseases = KB_PROBLEMS.filter(
      (p) =>
        (p.names.en || '').toLowerCase().includes(q) ||
        (p.summary.en || '').toLowerCase().includes(q) ||
        p.symptoms.some((s) => s.toLowerCase().includes(q)) ||
        p.cropIds.some((cropId) => cropId.toLowerCase().includes(q))
    );
    const fixedResources = [
      {
        id: 'res-plant-care',
        title: 'Plant Care Hub & Best Practices',
        desc: 'Watering rules, soil building, microclimate management',
        action: () => onOpenPlantCare?.(),
      },
      {
        id: 'res-find-seeds',
        title: 'Find Seeds & Nearby Agro-Dealers Map',
        desc: 'Certified seed varieties, cooperatives, and seed stores',
        action: () => onOpenFindSeeds?.(),
      },
      {
        id: 'res-connect-growers',
        title: 'Connect With Other Growers Community',
        desc: 'Share tips, ideas, organic remedies with nearby farmers',
        action: () => onOpenCommunity?.(),
      },
      {
        id: 'res-recovery-tracker',
        title: 'Crop Health & Recovery Tracker',
        desc: 'Before/After slider, recovery score & biological treatment log',
        action: () => onOpenRecovery?.(),
      },
      {
        id: 'res-outbreak-radar',
        title: 'Regional Outbreak Radar & Pest Early Warning',
        desc: 'Bio-surveillance map, risk alerts & preventive checklists',
        action: () => onOpenRadar?.(),
      },
      {
        id: 'res-scouting-report',
        title: 'Professional Field Scouting Report Generator',
        desc: 'GlobalG.A.P. compliant audit report, voice notes & PDF export',
        action: () => onOpenReport?.(),
      },
      {
        id: 'res-spray-calculator',
        title: 'Organic Spray & Dosage Calculator',
        desc: 'Dilution recipes for neem, bicarb, milk & wood ash by plot area',
        action: () => onOpenCalculator?.(),
      },
      {
        id: 'res-harvest-tracker',
        title: 'Harvest & Days-To-Maturity (DTM) Countdown',
        desc: 'Days remaining, maturity progress & visual ripening cues',
        action: () => onOpenHarvest?.(),
      },
    ];
    const matchedFixed = fixedResources.filter(
      (r) => r.title.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q)
    );
    const matchedKbGuides = KB_GUIDES.filter(
      (g) =>
        (g.title.en || '').toLowerCase().includes(q) ||
        (g.body.en || '').toLowerCase().includes(q) ||
        g.topic.toLowerCase().includes(q)
    ).map((g) => ({
      id: g.id,
      title: g.title.en,
      desc: `Guide on ${g.topic} • ${g.timeEstimate}`,
      action: () => onOpenPlantCare?.(),
    }));
    const allResources = [...matchedFixed, ...matchedKbGuides];
    return {
      plants: matchedPlants,
      diseases: matchedDiseases,
      resources: allResources,
      total: matchedPlants.length + matchedDiseases.length + allResources.length,
    };
  }, [
    searchQuery,
    onOpenPlantCare,
    onOpenFindSeeds,
    onOpenCommunity,
    onOpenRecovery,
    onOpenRadar,
    onOpenReport,
    onOpenCalculator,
    onOpenHarvest,
  ]);

  const weatherModes: { mode: WeatherSceneMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'sunny', label: 'Sunny preview', icon: <Sun className="w-4 h-4" /> },
    { mode: 'cloudy', label: 'Cloudy preview', icon: <Cloud className="w-4 h-4" /> },
    { mode: 'windy', label: 'Windy preview', icon: <Wind className="w-4 h-4" /> },
    { mode: 'rain', label: 'Rain preview', icon: <CloudRain className="w-4 h-4" /> },
    { mode: 'rainbow', label: 'Rainbow preview', icon: <Rainbow className="w-4 h-4" /> },
  ];

  const uvThumbPct = Math.min(96, Math.max(4, (weather.uvIndex / 11) * 100));

  return (
    <div className={isSunlightMode ? 'bg-white' : 'bg-[#F7F4EC]'}>
      {/* TOP ANIMATED THREE.JS VIRTUAL GARDEN HERO */}
      <section className="relative w-full h-[355px] sm:h-[390px] overflow-hidden select-none">
        <div className="absolute inset-0 z-0">
          <VirtualGardenHero3D
            weatherMode={activeSceneMode}
            windSpeedKmh={sceneOverride ? weather.windSpeed : forecastScene.windSpeedKmh}
            soilMoistureAvg={soilStats.avgPct}
            waterTankPct={waterTank.percent}
            irrigateBoost={irrigateBoost}
            rainMm={sceneOverride ? (sceneOverride === 'rain' ? 12 : 0) : forecastScene.rainMm}
            uvIndex={sceneOverride ? (sceneOverride === 'sunny' ? 8 : 4) : forecastScene.uvIndex}
            weatherCode={sceneOverride ? 0 : forecastScene.weatherCode}
            windDirectionDeg={forecastScene.windDirectionDeg}
            isRainbowAfterRain={
              sceneOverride ? sceneOverride === 'rainbow' : forecastScene.isRainbowAfterRain
            }
          />
        </div>

        {/* Subtle legibility gradient along top edge (NO backdrop-blur over WebGL) */}
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white/35 to-transparent pointer-events-none" />

        {/* TOP BAR: Profile/Settings (left), Location Pill (center), Refresh (right) */}
        <div className="relative z-10 px-4 pt-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#19201D] shadow-md border border-black/5 flex items-center justify-center active:scale-95 transition-transform"
              title={`Profile (${displayName})`}
              aria-label="Open profile"
            >
              <User className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSettings}
              className="w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#19201D] shadow-md border border-black/5 flex items-center justify-center active:scale-95 transition-transform"
              title="Settings"
              aria-label="Open settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setIsLocationModalOpen(true);
            }}
            className="bg-white/95 hover:bg-white text-[#19201D] px-3.5 py-2 rounded-full shadow-md border border-black/5 flex items-center gap-1.5 text-xs sm:text-sm font-bold max-w-[195px] sm:max-w-[260px] active:scale-98 transition-transform min-h-[40px]"
            aria-label="Select farm or city weather location"
          >
            <MapPin className="w-3.5 h-3.5 text-[#1B663E] shrink-0" />
            <span className="truncate">{weather.locationName}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              void refreshWeatherForCoords(
                weather.lat,
                weather.lon,
                weather.locationName,
                weather.source
              );
            }}
            disabled={isWeatherRefreshing}
            className="w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#19201D] shadow-md border border-black/5 flex items-center justify-center active:scale-95 transition-transform"
            title="Refresh live location weather"
            aria-label="Refresh weather"
          >
            <RefreshCw
              className={`w-4 h-4 ${isWeatherRefreshing ? 'animate-spin text-[#1B663E]' : ''}`}
            />
          </button>
        </div>

        {/* TEMPERATURE READOUT */}
        <div className="relative z-10 px-4 pt-3 max-w-xs">
          <div>
            <div className="flex items-start leading-none text-[#19201D]">
              <span className="text-[46px] font-extrabold tracking-tight drop-shadow-[0_1px_4px_rgba(255,255,255,0.6)]">
                {sceneOverride ? weather.temperature : forecastScene.temperature}
              </span>
              <span className="text-lg font-bold mt-1.5 ml-0.5">°C</span>
              {forecastSimIndex !== null && !sceneOverride && (
                <span className="ml-2 mt-2.5 px-2 py-0.5 rounded-full bg-white/90 text-[#1B663E] text-[10px] font-extrabold shadow-xs border border-black/5">
                  {forecastScene.label}
                  {forecastScene.rainProbability >= 25
                    ? ` · ${forecastScene.rainProbability}% rain`
                    : ''}
                </span>
              )}
            </div>
            <p className="text-sm font-bold text-[#1F2937] mt-0.5 drop-shadow-[0_1px_2px_rgba(255,255,255,0.65)]">
              {sceneOverride
                ? `${weatherModes.find((m) => m.mode === sceneOverride)?.label.replace(' preview', '')} preview`
                : forecastScene.condition}
            </p>
          </div>
        </div>

        {/* LIVE FORECAST PREDICTION SIMULATOR — docked right above the overlapping cream sheet */}
        <div className="absolute bottom-10 inset-x-4 z-10 flex justify-center pointer-events-none">
          <div className="pointer-events-auto max-w-full">
            {!showManualPreview ? (
              <div
                role="group"
                aria-label="Simulate predicted forecast weather in garden"
                className="inline-flex items-center gap-0.5 bg-white/92 rounded-full p-1 shadow-md border border-black/5 max-w-full overflow-x-auto"
              >
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setSceneOverride(null);
                    setIsAutoPlayingForecast((prev) => {
                      const next = !prev;
                      if (next && forecastSimIndex === null) {
                        setForecastSimIndex(0);
                      }
                      return next;
                    });
                  }}
                  title={isAutoPlayingForecast ? 'Pause forecast simulation' : 'Play 5-day forecast simulation'}
                  aria-label={isAutoPlayingForecast ? 'Pause forecast simulation' : 'Play 5-day forecast simulation'}
                  className={`w-8 h-8 min-h-[32px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isAutoPlayingForecast
                      ? 'bg-[#1B663E] text-white shadow-xs'
                      : 'bg-[#EEF5F0] text-[#1B663E] hover:bg-[#DCEBE1]'
                  }`}
                >
                  {isAutoPlayingForecast ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 ml-0.5" />
                  )}
                </button>

                {weather.daily.map((day, idx) => {
                  const isSelected = !sceneOverride && (forecastSimIndex === idx || (forecastSimIndex === null && idx === 0));
                  const shortDay =
                    idx === 0
                      ? 'Now'
                      : idx === 1
                      ? 'Tom'
                      : day.dayLabel.slice(0, 3);
                  const prevDay = idx > 0 ? weather.daily[idx - 1] : undefined;
                  const isRainbowDay =
                    day.sceneMode !== 'rain' &&
                    Boolean(
                      (prevDay && (prevDay.sceneMode === 'rain' || prevDay.rainMm >= 3)) ||
                        (day.rainProbability >= 40 && day.rainProbability <= 70)
                    );
                  const DayIcon =
                    day.weatherCode >= 95
                      ? CloudLightning
                      : day.sceneMode === 'rain'
                      ? CloudRain
                      : isRainbowDay
                      ? Rainbow
                      : day.sceneMode === 'windy'
                      ? Wind
                      : day.sceneMode === 'cloudy'
                      ? Cloud
                      : Sun;

                  return (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        setSceneOverride(null);
                        setIsAutoPlayingForecast(false);
                        setForecastSimIndex(idx === 0 && forecastSimIndex === 0 ? null : idx);
                      }}
                      title={`Simulate ${day.dayLabel}: ${day.condition} (${day.rainProbability}% rain)`}
                      aria-label={`Simulate ${day.dayLabel} forecast: ${day.condition}`}
                      className={`px-2 h-8 min-h-[32px] rounded-full flex items-center gap-1 text-[11px] font-bold shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#1B663E] text-white shadow-xs'
                          : 'text-[#374151] hover:bg-stone-100'
                      }`}
                    >
                      <DayIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{shortDay}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setIsAutoPlayingForecast(false);
                    setShowManualPreview(true);
                  }}
                  title="Switch to manual weather preview"
                  aria-label="Switch to manual weather preview"
                  className="w-8 h-8 min-h-[32px] rounded-full flex items-center justify-center shrink-0 text-[#6B7280] hover:bg-stone-100 transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div
                role="group"
                aria-label="Preview weather animation in garden"
                className="inline-flex items-center gap-0.5 bg-white/92 rounded-full p-1 shadow-md border border-black/5"
              >
                {weatherModes.map((item) => {
                  const isSelected = activeSceneMode === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => {
                        triggerHaptic('tap');
                        setSceneOverride(item.mode === forecastScene.sceneMode && !sceneOverride ? null : item.mode);
                      }}
                      title={item.label}
                      aria-label={item.label}
                      className={`w-9 h-9 min-h-[36px] rounded-full flex items-center justify-center transition-colors ${
                        isSelected
                          ? 'bg-[#1B663E] text-white shadow-xs'
                          : 'text-[#4B5563] hover:bg-stone-100'
                      }`}
                    >
                      {item.icon}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setSceneOverride(null);
                    setShowManualPreview(false);
                  }}
                  title="Return to forecast simulation"
                  aria-label="Return to forecast simulation"
                  className="px-2.5 h-9 min-h-[36px] rounded-full text-[11px] font-bold text-[#1B663E] hover:bg-[#EEF5F0] transition-colors"
                >
                  Forecast
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* OVERLAPPING CREAM SHEET */}
      <div
        className={`relative z-20 rounded-t-[28px] -mt-7 px-4 sm:px-6 pt-5 pb-6 space-y-5 shadow-[0_-8px_24px_rgba(0,0,0,0.06)] ${
          isSunlightMode ? 'bg-white' : 'bg-[#F7F4EC]'
        }`}
      >
        {/* QUICK CAMERA LAUNCHERS + SEARCH */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenScan('identify')}
              className="bg-[#1B663E] hover:bg-[#145331] text-white rounded-2xl px-3.5 py-3 flex items-center gap-2.5 shadow-xs active:scale-[0.99] transition-all text-left min-h-[54px]"
            >
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Leaf className="w-4 h-4 text-[#A7F3D0]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold leading-tight">Identify Plant</p>
                <p className="text-[10px] text-white/80 truncate">Live leaf scanner</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onOpenScan('diagnose')}
              className="bg-white hover:bg-[#FAF8F2] text-[#19201D] border border-[#E6E0D3] rounded-2xl px-3.5 py-3 flex items-center gap-2.5 shadow-2xs active:scale-[0.99] transition-all text-left min-h-[54px]"
            >
              <div className="w-9 h-9 rounded-xl bg-[#EBF5FF] text-[#2563EB] flex items-center justify-center shrink-0">
                <Bug className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-extrabold leading-tight">Diagnose Disease</p>
                <p className="text-[10px] text-[#6B7280] truncate">Check spots &amp; pests</p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search plants, diseases, or guides..."
                className="w-full bg-white text-[#19201D] placeholder-[#8C887E] text-xs sm:text-sm font-medium rounded-2xl pl-10 pr-8 py-2.5 border border-[#E6E0D3] focus:outline-none focus:ring-2 focus:ring-[#1B663E] min-h-[44px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#19201D] text-xs font-bold min-h-[28px]"
                >
                  ✕
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onToggleSunlightMode?.();
              }}
              className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-colors ${
                isSunlightMode
                  ? 'bg-[#19201D] text-white border-[#19201D]'
                  : 'bg-white text-[#4B5563] border-[#E6E0D3] hover:bg-stone-50'
              }`}
              title={isSunlightMode ? 'Disable Sunlight High-Contrast' : 'Enable Sunlight Contrast'}
              aria-label="Toggle high contrast sunlight mode"
            >
              <Sun className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onToggleEveningMode?.();
              }}
              className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-colors ${
                isEveningMode
                  ? 'bg-[#78C441] text-[#142D1F] border-[#78C441]'
                  : 'bg-white text-[#4B5563] border-[#E6E0D3] hover:bg-stone-50'
              }`}
              title={isEveningMode ? 'Switch to Daytime Linen' : 'Switch to Evening Greenhouse'}
              aria-label="Toggle evening greenhouse theme"
            >
              <Moon className="w-4 h-4" />
            </button>
          </div>

          {/* Compact Horizontal Quick-Action Strip for Cleaner Home Density */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-4 px-4">
            {[
              { id: 'cal', label: 'Calendar', icon: <CalendarClock className="w-3.5 h-3.5 text-[#1B663E]" />, action: onOpenCalendar },
              { id: 'rec', label: 'Recovery', icon: <Activity className="w-3.5 h-3.5 text-[#C96D2E]" />, action: onOpenRecovery },
              { id: 'calc', label: 'Sprays', icon: <Calculator className="w-3.5 h-3.5 text-[#2563EB]" />, action: onOpenCalculator },
              { id: 'harv', label: 'Harvest', icon: <CalendarPlus className="w-3.5 h-3.5 text-[#B45309]" />, action: onOpenHarvest },
              { id: 'radar', label: 'Radar', icon: <Radar className="w-3.5 h-3.5 text-[#DC2626]" />, action: onOpenRadar },
              { id: 'comm', label: 'Growers', icon: <Users className="w-3.5 h-3.5 text-[#1B663E]" />, action: onOpenCommunity },
              { id: 'share', label: 'Share', icon: <Share2 className="w-3.5 h-3.5 text-[#1A3B29]" />, action: onOpenShare },
            ]
              .filter((item) => Boolean(item.action))
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    item.action?.();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6E0D3] text-[11px] font-bold text-[#19201D] whitespace-nowrap shrink-0 active:scale-95 transition-transform min-h-[36px]"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
          </div>
        </div>

        {/* MULTI-ENTITY SEARCH DROPDOWN RESULTS */}
        {searchQuery.trim() && (
          <div className="bg-white rounded-3xl p-4 border border-[#E6E0D3] shadow-sm space-y-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#EFECE4]">
              <button
                type="button"
                onClick={() => setSearchTab('all')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  searchTab === 'all' ? 'bg-[#19201D] text-white' : 'bg-[#F7F4EC] text-[#5E6D65]'
                }`}
              >
                All ({searchResults.total})
              </button>
              <button
                type="button"
                onClick={() => setSearchTab('plants')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  searchTab === 'plants' ? 'bg-[#1B663E] text-white' : 'bg-[#F7F4EC] text-[#5E6D65]'
                }`}
              >
                Plants ({searchResults.plants.length})
              </button>
              <button
                type="button"
                onClick={() => setSearchTab('diseases')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  searchTab === 'diseases' ? 'bg-[#2563EB] text-white' : 'bg-[#F7F4EC] text-[#5E6D65]'
                }`}
              >
                Diseases ({searchResults.diseases.length})
              </button>
              <button
                type="button"
                onClick={() => setSearchTab('resources')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                  searchTab === 'resources' ? 'bg-[#BC4749] text-white' : 'bg-[#F7F4EC] text-[#5E6D65]'
                }`}
              >
                Resources ({searchResults.resources.length})
              </button>
            </div>

            {searchResults.total === 0 ? (
              <p className="text-xs text-[#6B7280] py-2 text-center">
                No matches for &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {(searchTab === 'all' || searchTab === 'plants') &&
                  searchResults.plants.map((crop) => (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => {
                        onSelectCrop?.(crop.id);
                        onOpenScan('diagnose');
                        setSearchQuery('');
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F7F4EC] text-left border border-[#EFECE4]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-[#D8F3DC] text-[#1B663E] flex items-center justify-center">
                          <Sprout className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-[#19201D]">{crop.name.en}</p>
                          <p className="text-[10px] text-[#6B7280]">Crop profile · Tap to diagnose</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </button>
                  ))}

                {(searchTab === 'all' || searchTab === 'diseases') &&
                  searchResults.diseases.map((prob) => (
                    <button
                      key={prob.id}
                      type="button"
                      onClick={() => {
                        if (prob.cropIds[0]) onSelectCrop?.(prob.cropIds[0]);
                        onOpenScan('diagnose');
                        setSearchQuery('');
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F7F4EC] text-left border border-[#EFECE4]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
                          <Bug className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-[#19201D]">{prob.names.en}</p>
                          <p className="text-[10px] text-[#6B7280] line-clamp-1">
                            {prob.summary.en || prob.symptoms.slice(0, 2).join(', ')}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </button>
                  ))}

                {(searchTab === 'all' || searchTab === 'resources') &&
                  searchResults.resources.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        res.action();
                        setSearchQuery('');
                      }}
                      className="w-full flex items-center justify-between p-2.5 rounded-2xl hover:bg-[#F7F4EC] text-left border border-[#EFECE4]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-[#EBF5FF] text-[#2563EB] flex items-center justify-center">
                          <BookOpen className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-extrabold text-[#19201D]">{res.title}</p>
                          <p className="text-[10px] text-[#6B7280] line-clamp-1">{res.desc}</p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-400" />
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* LOCALIZED FROST & EXTREME WEATHER ALERT BANNER */}
        <WeatherAlertBanner
          weather={weather}
          gardenPlants={gardenPlants}
          prefs={alertPrefs}
          onOpenBotanist={(prefill) => onOpenBotanist?.(prefill)}
          onOpenPlantCare={onOpenPlantCare}
          onOpenSettings={onOpenSettings}
        />

        {/* DYNAMIC LOCAL WEATHER & LEAF-WETNESS DISEASE PREVENTION WIDGET */}
        <LocalWeatherDiseaseWidget
          weather={weather}
          isRefreshing={isWeatherRefreshing}
          onRefresh={() =>
            void refreshWeatherForCoords(
              weather.lat,
              weather.lon,
              weather.locationName,
              weather.source
            )
          }
          onChangeLocation={() => setIsLocationModalOpen(true)}
          onScanLeaf={() => onOpenScan('diagnose')}
          onAskBotanist={(prefill) => onOpenBotanist?.(prefill)}
        />

        {/* INSTALL APP BANNER (hidden when already installed) + WEEKLY DIGEST */}
        <div className="space-y-2.5">
          <div className="flex justify-end">
            <PWAInstallButton variant="compact" />
          </div>
          <WeeklyDigestCard
            onOpenCalendar={onOpenCalendar}
            onOpenShare={onOpenShare}
          />
        </div>

        {/* SECTION 1: TODAY'S CONDITIONS + 2-COLUMN BENTO GRID */}
        <section aria-label="Today's conditions" className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold text-[#19201D] tracking-tight">
                Today&apos;s conditions
              </h2>
              <p className="text-xs text-[#6B675E] mt-0.5">{weather.summaryLine}</p>
            </div>
            <span className="shrink-0 bg-[#ECE8DD] text-[#4B5563] text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Radio className="w-3 h-3 text-[#1B663E]" />
              <span>Live</span>
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* CARD 1: TEMPERATURE (Left) */}
            <div className="bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] flex flex-col justify-between min-h-[144px] animate-slide-left">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#FEF3DC] text-[#D97706] flex items-center justify-center shrink-0">
                  <Sun className="w-5 h-5" />
                </div>
                <svg
                  viewBox="0 0 70 30"
                  className="w-16 h-8 overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d={hourlyCurve.pathD}
                    fill="none"
                    stroke="#D99B26"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={hourlyCurve.lastX} cy={hourlyCurve.lastY} r="3" fill="#D99B26" />
                </svg>
              </div>
              <div className="mt-3">
                <p className="text-xs text-[#6B675E] font-medium">Temperature</p>
                <p className="text-[28px] font-extrabold text-[#19201D] leading-tight">
                  {weather.temperature}°
                </p>
                <p className="text-xs text-[#736F66] mt-0.5">Feels like {weather.feelsLike}°</p>
              </div>
            </div>

            {/* CARD 2: HUMIDITY (Right) */}
            <div className="bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] flex flex-col justify-between min-h-[144px] animate-slide-right">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#E7F0FC] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Droplet className="w-5 h-5" />
                </div>
                <div
                  className="w-3.5 h-10 rounded-full bg-[#EAEFF6] p-0.5 flex flex-col justify-end overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="w-full rounded-full bg-gradient-to-t from-[#2563EB] to-[#60A5FA] transition-all duration-500"
                    style={{ height: `${Math.max(12, weather.humidity)}%` }}
                  />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-xs text-[#6B675E] font-medium">Humidity</p>
                <p className="text-[28px] font-extrabold text-[#19201D] leading-tight">
                  {weather.humidity}%
                </p>
                <p className="text-xs text-[#736F66] mt-0.5">Dew point {weather.dewPoint}°</p>
              </div>
            </div>

            {/* CARD 3: WIND (Left) */}
            <div className="bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] flex flex-col justify-between min-h-[144px] animate-slide-left">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#E6F4EC] text-[#1B663E] flex items-center justify-center shrink-0">
                  <Wind className="w-5 h-5" />
                </div>
                <svg viewBox="0 0 36 42" className="w-9 h-10 text-[#1F2937]" aria-hidden="true">
                  <line x1="18" y1="16" x2="18" y2="40" stroke="#9CA3AF" strokeWidth="2.2" strokeLinecap="round" />
                  <g className="origin-[18px_16px] animate-[spin_6s_linear_infinite]">
                    <path d="M18 16 L16 3 L20 3 Z" fill="currentColor" />
                    <path d="M18 16 L30 22 L28 25 Z" fill="currentColor" />
                    <path d="M18 16 L6 22 L8 25 Z" fill="currentColor" />
                  </g>
                  <circle cx="18" cy="16" r="2.2" fill="#4B5563" />
                </svg>
              </div>
              <div className="mt-3">
                <p className="text-xs text-[#6B675E] font-medium">Wind</p>
                <p className="text-[28px] font-extrabold text-[#19201D] leading-tight">
                  {weather.windSpeed}{' '}
                  <span className="text-xs font-semibold text-[#6B675E]">km/h</span>
                </p>
                <p className="text-xs text-[#736F66] mt-0.5">
                  ↗ {weather.windDirectionCompass} · Gusts {weather.windGusts}
                </p>
              </div>
            </div>

            {/* CARD 4: RAIN CHANCE (Right) */}
            <div className="bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] flex flex-col justify-between min-h-[144px] animate-slide-right">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#E7F0FC] text-[#2563EB] flex items-center justify-center shrink-0">
                  <CloudRain className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 space-y-1.5">
                <p className="text-xs text-[#6B675E] font-medium">Rain chance</p>
                <p className="text-[28px] font-extrabold text-[#19201D] leading-tight">
                  {weather.rainChance}%
                </p>
                <div className="w-full h-1.5 rounded-full bg-[#E8EEF5] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#3B82F6] transition-all duration-500"
                    style={{ width: `${Math.max(6, weather.rainChance)}%` }}
                  />
                </div>
                <p className="text-xs text-[#736F66]">{weather.rainExpectedMm} mm expected</p>
              </div>
            </div>

            {/* CARD 5: SOIL MOISTURE (Left) */}
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                setIsSoilModalOpen(true);
              }}
              className="bg-white hover:bg-[#FCFBF8] text-left rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] flex flex-col justify-between min-h-[144px] active:scale-[0.99] transition-all animate-slide-left"
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="w-10 h-10 rounded-xl bg-[#E6F4EC] text-[#1B663E] flex items-center justify-center shrink-0">
                  <Sprout className="w-5 h-5" />
                </div>
                <div
                  className="w-3.5 h-10 rounded-full bg-[#EEEAE2] p-0.5 flex flex-col justify-end overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="w-full rounded-full bg-gradient-to-t from-[#7A4E2D] to-[#A47148] transition-all duration-500"
                    style={{ height: `${Math.max(15, soilStats.avgPct)}%` }}
                  />
                </div>
              </div>
              <div className="mt-3 w-full">
                <p className="text-xs text-[#6B675E] font-medium">Soil moisture</p>
                <p className="text-[28px] font-extrabold text-[#19201D] leading-tight">
                  {soilStats.avgPct}%
                </p>
                <p className="text-xs text-[#736F66] mt-0.5">{soilStats.label}</p>
              </div>
            </button>

            {/* CARD 6: WATER TANK (Right) */}
            <div className="bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] flex flex-col justify-between min-h-[144px] animate-slide-right">
              <div className="flex items-start justify-between gap-2">
                <div className="w-10 h-10 rounded-xl bg-[#E7F0FC] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5" />
                </div>
                <div
                  className="w-3.5 h-10 rounded-full bg-[#EAEFF6] p-0.5 flex flex-col justify-end overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="w-full rounded-full bg-gradient-to-t from-[#2563EB] to-[#60A5FA] transition-all duration-500"
                    style={{ height: `${Math.max(12, waterTank.percent)}%` }}
                  />
                </div>
              </div>
              <div className="mt-3">
                <p className="text-xs text-[#6B675E] font-medium">Water tank</p>
                <p className="text-[28px] font-extrabold text-[#19201D] leading-tight">
                  {waterTank.percent}%
                </p>
                <p className="text-xs text-[#736F66] mt-0.5">
                  {waterTank.liters.toLocaleString()} L stored
                </p>
              </div>
            </div>

            {/* CARD 7: UV INDEX (FULL WIDTH) */}
            <div className="col-span-2 bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FEF3DC] text-[#D97706] flex items-center justify-center shrink-0">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs text-[#6B675E] font-medium">UV index</p>
                    <p className="text-xl font-extrabold text-[#19201D] leading-tight">
                      {weather.uvIndex}{' '}
                      <span className={`text-sm font-bold ${getUvColorClass(weather.uvLabel)}`}>
                        {weather.uvLabel}
                      </span>
                    </p>
                  </div>
                </div>

                <span className="bg-[#FEF3DC] text-[#B45309] text-[11px] font-bold px-2.5 py-1 rounded-lg">
                  SPF 30+ · 11AM–3PM
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="relative h-2 rounded-full bg-gradient-to-r from-[#15803D] via-[#EAB308] to-[#EF4444]">
                  <div
                    className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-white border-[3px] border-[#19201D] shadow"
                    style={{ left: `${uvThumbPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#736F66] font-medium">
                  <span>Low</span>
                  <span>Moderate</span>
                  <span>High</span>
                  <span>Extreme</span>
                </div>
              </div>
            </div>

            {/* CARD 8: DEW-POINT & LEAF-WETNESS SPRAY WINDOW */}
            <div className="col-span-2 bg-white rounded-3xl p-4 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      sprayWindow.status === 'safe'
                        ? 'bg-[#E6F4EC] text-[#1B663E]'
                        : sprayWindow.status === 'caution'
                        ? 'bg-[#FEF3DC] text-[#D97706]'
                        : 'bg-[#FEE2E2] text-[#DC2626]'
                    }`}
                  >
                    <Wind className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#6B675E] font-medium">{sprayWindow.title}</p>
                    <p className="text-base font-extrabold text-[#19201D] leading-tight truncate">
                      {sprayWindow.badgeLabel}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-lg whitespace-nowrap ${
                    sprayWindow.status === 'safe'
                      ? 'bg-[#E6F4EC] text-[#15803D]'
                      : sprayWindow.status === 'caution'
                      ? 'bg-[#FEF3DC] text-[#B45309]'
                      : 'bg-[#FEE2E2] text-[#B91C1C]'
                  }`}
                >
                  {sprayWindow.status === 'safe'
                    ? 'Safe'
                    : sprayWindow.status === 'caution'
                    ? 'Caution'
                    : 'Hold Spray'}
                </span>
              </div>

              <p className="text-xs text-[#5E6D65] leading-relaxed">{sprayWindow.reason}</p>

              <div className="grid grid-cols-3 divide-x divide-[#EFECE4] pt-2 border-t border-[#F1EDE4] text-center">
                <div className="px-1">
                  <p className="text-[11px] text-[#736F66]">{sprayWindow.metricsLabels.wind}</p>
                  <p className="text-xs font-extrabold text-[#19201D] tabular-nums mt-0.5">
                    {sprayWindow.windKmh} km/h
                  </p>
                </div>
                <div className="px-1">
                  <p className="text-[11px] text-[#736F66]">{sprayWindow.metricsLabels.dewSpread}</p>
                  <p className="text-xs font-extrabold text-[#19201D] tabular-nums mt-0.5">
                    &Delta;{sprayWindow.dewSpreadC}&deg;C
                  </p>
                </div>
                <div className="px-1">
                  <p className="text-[11px] text-[#736F66]">{sprayWindow.metricsLabels.rainRisk}</p>
                  <p className="text-xs font-extrabold text-[#19201D] tabular-nums mt-0.5">
                    {sprayWindow.rainChancePct}%
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                <span className="text-[#6B675E] font-medium truncate">
                  {sprayWindow.windowHint}
                </span>
                {onOpenCalculator && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onOpenCalculator();
                    }}
                    className="font-bold text-[#1B663E] hover:text-[#145331] whitespace-nowrap shrink-0 flex items-center gap-0.5 min-h-[36px]"
                  >
                    <span>Spray mix</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: MULTI-DAY FORECAST CARD */}
        <section
          aria-label="5-Day Forecast"
          className="bg-white rounded-3xl p-4 sm:p-5 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] divide-y divide-[#F1EDE4]"
        >
          {weather.daily.map((day, idx) => {
            const totalRange = Math.max(4, weekMaxTemp - weekMinTemp);
            const leftPct = ((day.tempMin - weekMinTemp) / totalRange) * 100;
            const widthPct = Math.max(18, ((day.tempMax - day.tempMin) / totalRange) * 100);
            const isExpanded = expandedDayDate === day.date;
            const isSimulated = !sceneOverride && forecastSimIndex === idx;

            return (
              <div
                key={day.date}
                className={`py-3 first:pt-1 last:pb-1 transition-colors rounded-xl ${
                  isSimulated ? 'bg-[#F0F7F2] px-2 -mx-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    const nextExpand = isExpanded ? null : day.date;
                    setExpandedDayDate(nextExpand);
                    setSceneOverride(null);
                    setIsAutoPlayingForecast(false);
                    setForecastSimIndex(nextExpand ? idx : null);
                  }}
                  className="w-full flex items-center justify-between gap-2 text-left min-h-[44px]"
                >
                  <div className="w-24 shrink-0">
                    <p className="text-sm font-extrabold text-[#19201D] leading-tight truncate">
                      {day.dayLabel}
                    </p>
                    <p className="text-[11px] font-semibold text-[#3B82F6] flex items-center gap-0.5 mt-0.5">
                      <Droplet className="w-3 h-3" />
                      <span>{day.rainProbability}%</span>
                    </p>
                  </div>

                  <div className="w-8 flex items-center justify-center shrink-0">
                    {day.sceneMode === 'rain' ? (
                      <CloudRain className="w-5 h-5 text-[#64748B]" />
                    ) : day.sceneMode === 'cloudy' ? (
                      <Cloud className="w-5 h-5 text-[#94A3B8]" />
                    ) : (
                      <Sun className="w-5 h-5 text-[#F59E0B]" />
                    )}
                  </div>

                  <div className="flex items-center gap-2 flex-1 max-w-[175px]">
                    <span className="text-xs font-semibold text-[#736F66] w-7 text-right">
                      {day.tempMin}°
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-[#EFECE4] relative overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-[#38BDF8] via-[#84CC16] to-[#F59E0B]"
                        style={{
                          left: `${Math.min(72, leftPct)}%`,
                          width: `${Math.min(100 - Math.min(72, leftPct), widthPct)}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-extrabold text-[#19201D] w-7">
                      {day.tempMax}°
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-[#9CA3AF] shrink-0 transition-transform ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="mt-2 pt-2 border-t border-dashed border-[#EFECE4] flex items-center justify-between text-[11px] text-[#6B675E] px-1">
                    <span>{day.condition}</span>
                    <span>Rain: {day.rainMm} mm</span>
                    <span>Peak UV: {day.uvIndexMax}</span>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* SECTION 3: FARM RECOMMENDATIONS */}
        <section aria-label="Farm recommendations" className="space-y-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#19201D] tracking-tight">
              Farm recommendations
            </h2>
            <p className="text-xs text-[#6B675E] mt-0.5">
              Based on your crops and the forecast
            </p>
          </div>

          <div className="space-y-3">
            {recommendations.map((rec) => {
              const completedLabel = scheduledActionIds[rec.id];

              return (
                <div
                  key={rec.id}
                  className="bg-white rounded-3xl p-4 sm:p-5 border border-[#EBE6DA] shadow-[0_2px_8px_rgba(25,32,29,0.03)] space-y-3.5"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        rec.badgeTone === 'green'
                          ? 'bg-[#E6F4EC] text-[#1B663E]'
                          : 'bg-[#E7F0FC] text-[#2563EB]'
                      }`}
                    >
                      {rec.iconType === 'rain' ? (
                        <CloudRain className="w-5 h-5" />
                      ) : rec.iconType === 'leaf' ? (
                        <Sprout className="w-5 h-5" />
                      ) : (
                        <Droplet className="w-5 h-5" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-lg ${
                          rec.badgeTone === 'green'
                            ? 'bg-[#E6F4EC] text-[#1B663E]'
                            : 'bg-[#E7F0FC] text-[#1D4ED8]'
                        }`}
                      >
                        {rec.badgeText}
                      </span>
                      <h3 className="text-base font-extrabold text-[#19201D] leading-snug">
                        {rec.title}
                      </h3>
                      <p className="text-xs text-[#6B675E] leading-relaxed">{rec.description}</p>
                    </div>
                  </div>

                  {rec.actionType === 'schedule_irrigation' ? (
                    <button
                      type="button"
                      onClick={() => handleRecommendationAction(rec.id, rec.actionType)}
                      className={`w-full rounded-full font-bold text-sm py-2.5 min-h-[44px] flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
                        completedLabel
                          ? 'bg-[#D8F3DC] text-[#1B663E]'
                          : 'bg-[#1B663E] hover:bg-[#145331] text-white shadow-xs'
                      }`}
                    >
                      {completedLabel ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{completedLabel}</span>
                        </>
                      ) : (
                        <>
                          <CalendarPlus className="w-4 h-4" />
                          <span>{rec.actionLabel}</span>
                        </>
                      )}
                    </button>
                  ) : rec.actionType === 'skip_irrigation' ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleRecommendationAction(rec.id, rec.actionType, rec.targetDay)
                      }
                      className={`w-full rounded-full font-bold text-sm py-2.5 min-h-[44px] border flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
                        completedLabel
                          ? 'bg-[#E6F4EC] border-[#1B663E]/30 text-[#1B663E]'
                          : 'bg-white hover:bg-[#FAF8F2] border-[#DDD7C8] text-[#19201D]'
                      }`}
                    >
                      {completedLabel ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{completedLabel}</span>
                        </>
                      ) : (
                        <>
                          <Droplet className="w-4 h-4" />
                          <span>{rec.actionLabel}</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRecommendationAction(rec.id, rec.actionType)}
                      className="w-full rounded-full bg-[#19201D] hover:bg-[#29342F] text-white font-bold text-sm py-2.5 min-h-[44px] flex items-center justify-center gap-2 transition-all"
                    >
                      <Bot className="w-4 h-4 text-[#86EFAC]" />
                      <span>{rec.actionLabel}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* RECENTLY IDENTIFIED SECTION WITH CAMERA THUMBNAILS */}
        <section aria-label="Recently Identified" className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#1B663E]" />
              <h3 className="text-xs font-black tracking-wider uppercase text-[#19201D]">
                Recently Identified
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenScan('identify')}
              className="text-xs font-bold text-[#1B663E] hover:text-[#145331] min-h-[36px] px-2"
            >
              + Scan Plant
            </button>
          </div>

          {recentItems.length > 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-1.5 snap-x">
              {recentItems.map((item) => {
                const thumbSrc =
                  !brokenRecentThumbs[item.id]
                    ? item.thumbnailUrl || item.result.referenceImageUrl || ''
                    : '';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('tap');
                      onOpenRecentPlant?.(item);
                    }}
                    className="w-40 sm:w-44 shrink-0 snap-start bg-white rounded-2xl border border-[#EBE6DA] overflow-hidden shadow-2xs hover:border-[#78C441] active:scale-[0.98] transition-all text-left cursor-pointer"
                  >
                    <div className="relative aspect-[4/3] bg-gradient-to-br from-[#1A3B29] to-[#2D6A4F] flex items-center justify-center overflow-hidden">
                      <Sprout className="w-7 h-7 text-[#86EFAC]/75" />
                      {thumbSrc && (
                        <img
                          src={thumbSrc}
                          alt={item.commonName}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenRecentThumbs((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 right-2 bg-black/70 text-[#86EFAC] text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                        {Math.round(item.confidence * 100)}%
                      </span>
                    </div>

                    <div className="p-3 space-y-0.5">
                      <h4 className="text-xs font-extrabold text-[#19201D] truncate">
                        {item.commonName}
                      </h4>
                      <p className="text-[11px] font-serif italic text-[#6B675E] truncate">
                        {item.scientificName}
                      </p>
                      <p className="text-[10px] text-[#6B675E] truncate capitalize pt-0.5">
                        {item.growthStage} &middot; {formatRelativeTime(item.identifiedAt)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-4 border border-[#EBE6DA] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-[#E6F4EC] text-[#1B663E] flex items-center justify-center shrink-0">
                  <Sprout className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#19201D]">No scans saved yet</p>
                  <p className="text-[11px] text-[#6B675E] leading-snug">
                    Photos you identify with the camera will appear here with quick access to care tips.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenScan('identify')}
                className="shrink-0 bg-[#1B663E] hover:bg-[#145331] text-white text-xs font-bold px-3.5 py-2 rounded-full min-h-[44px]"
              >
                Identify
              </button>
            </div>
          )}
        </section>

        {/* AGRONOMY TIP & GARDEN TOOLS */}
        <AgronomyTipCard onOpenBotanist={onOpenBotanist} isSunlightMode={isSunlightMode} />

        {/* PLANT DATABASE + PREMIUM + COMMUNITY HUBS */}
        <div
          onClick={onOpenDatabase}
          className="bg-gradient-to-r from-[#1A3B29] to-[#2D6A4F] text-white rounded-3xl p-4 sm:p-5 shadow-sm flex items-center justify-between gap-3 cursor-pointer hover:scale-[1.01] active:scale-98 transition-all"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <BookOpen className="w-6 h-6 text-[#78C441]" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white leading-tight">
                Plant Identification Database
              </h3>
              <p className="text-xs text-stone-200 mt-0.5">
                Browse 5 life stages, botanical keys &amp; species
              </p>
            </div>
          </div>

          <div className="bg-[#78C441] text-[#081C11] font-extrabold text-xs px-4 py-2 rounded-full shadow-xs flex items-center gap-1 shrink-0">
            <span>Explore</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={onOpenCommunity}
            className="bg-white hover:bg-[#FAF8F2] rounded-2xl p-3 border border-[#EBE6DA] text-center flex flex-col items-center gap-1.5 min-h-[108px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EBF5FF] text-[#2563EB] flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-xs font-extrabold text-[#19201D]">Connect Growers</span>
          </button>

          <button
            type="button"
            onClick={onOpenFindSeeds}
            className="bg-white hover:bg-[#FAF8F2] rounded-2xl p-3 border border-[#EBE6DA] text-center flex flex-col items-center gap-1.5 min-h-[108px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E6F4EC] text-[#1B663E] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-xs font-extrabold text-[#19201D]">Find Seeds</span>
          </button>

          <button
            type="button"
            onClick={onOpenPlantCare}
            className="bg-white hover:bg-[#FAF8F2] rounded-2xl p-3 border border-[#EBE6DA] text-center flex flex-col items-center gap-1.5 min-h-[108px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FFF0EB] text-[#BC4749] flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <span className="text-xs font-extrabold text-[#19201D]">Plant Care</span>
          </button>
        </div>

        {/* INDUSTRY AGRONOMY TOOLS GRID */}
        <section className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-0.5">
            <h4 className="text-xs font-black tracking-wider uppercase text-[#19201D] flex items-center gap-1.5">
              <Microscope className="w-3.5 h-3.5 text-[#1B663E]" />
              <span>Agronomy Command Tools</span>
            </h4>
            <button
              type="button"
              onClick={onOpenPremium}
              className="text-[11px] font-bold text-[#FF7F50] flex items-center gap-1"
            >
              <Diamond className="w-3 h-3 fill-current" />
              <span>Plus</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenRadar}
              className="bg-white hover:bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#EBE6DA] text-left space-y-1.5"
            >
              <div className="w-8 h-8 rounded-xl bg-[#FEE2E2] text-[#DC2626] flex items-center justify-center">
                <Radar className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-extrabold text-[#19201D]">Outbreak Radar</h5>
              <p className="text-[10px] text-[#6B675E]">Pest warnings within 30km</p>
            </button>

            <button
              type="button"
              onClick={onOpenRecovery}
              className="bg-white hover:bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#EBE6DA] text-left space-y-1.5"
            >
              <div className="w-8 h-8 rounded-xl bg-[#E6F4EC] text-[#1B663E] flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-extrabold text-[#19201D]">Recovery Tracker</h5>
              <p className="text-[10px] text-[#6B675E]">Before/after progress log</p>
            </button>

            <button
              type="button"
              onClick={onOpenCalculator}
              className="bg-white hover:bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#EBE6DA] text-left space-y-1.5"
            >
              <div className="w-8 h-8 rounded-xl bg-[#EBF5FF] text-[#2563EB] flex items-center justify-center">
                <Calculator className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-extrabold text-[#19201D]">Spray Calculator</h5>
              <p className="text-[10px] text-[#6B675E]">Organic dilution by plot m²</p>
            </button>

            <button
              type="button"
              onClick={onOpenReport}
              className="bg-white hover:bg-[#FAF8F2] p-3.5 rounded-2xl border border-[#EBE6DA] text-left space-y-1.5"
            >
              <div className="w-8 h-8 rounded-xl bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <h5 className="text-xs font-extrabold text-[#19201D]">Scouting Report</h5>
              <p className="text-[10px] text-[#6B675E]">Audit report &amp; PDF export</p>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenHarvest}
            className="w-full bg-[#1A3B29] hover:bg-[#142D20] text-white p-3.5 rounded-2xl text-left flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                <CalendarClock className="w-4 h-4 text-[#78C441]" />
              </div>
              <div>
                <h5 className="text-xs font-extrabold text-white">Harvest &amp; DTM Countdown</h5>
                <p className="text-[10px] text-white/75">
                  Track days to peak harvest maturity
                </p>
              </div>
            </div>
            <Clock className="w-4 h-4 text-white/60 shrink-0" />
          </button>
        </section>
      </div>

      {/* LOCATION SELECTOR MODAL (GPS + LIVE CITY GEOCODING + AGRICULTURAL ZONES) */}
      {isLocationModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-5 space-y-4 shadow-2xl max-h-[88dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#19201D]">Farm &amp; Weather Location</h3>
                <p className="text-[11px] text-[#6B675E]">
                  Live conditions update automatically for your selected plot
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsLocationModalOpen(false)}
                className="w-9 h-9 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <button
              type="button"
              onClick={handleUseGpsLocation}
              className="w-full bg-[#E7F0FC] hover:bg-[#DBEAFE] text-[#1D4ED8] p-3 rounded-2xl flex items-center gap-3 text-left transition-colors"
            >
              <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                <Navigation className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold">Use Current Device GPS</p>
                <p className="text-[10px] text-[#1E40AF]">Fetch exact local microclimate</p>
              </div>
            </button>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#19201D] block">
                Search Any City or Town Worldwide
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#6B675E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={locationQuery}
                  onChange={(e) => setLocationQuery(e.target.value)}
                  placeholder="e.g. Accra, Nairobi, Davis, London..."
                  className="w-full bg-[#F7F4EC] border border-[#E6E0D3] rounded-xl pl-9 pr-3 py-2.5 text-xs font-semibold text-[#19201D] focus:outline-none focus:ring-2 focus:ring-[#1B663E]"
                />
              </div>

              {isSearchingGeo && (
                <p className="text-[11px] text-[#6B675E]">Searching global coordinates...</p>
              )}

              {geoResults.length > 0 && (
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {geoResults.map((g, idx) => (
                    <button
                      key={`${g.name}-${idx}`}
                      type="button"
                      onClick={() =>
                        handleSelectSavedLocation({
                          name: [g.name, g.admin1, g.country].filter(Boolean).slice(0, 2).join(', '),
                          lat: g.lat,
                          lon: g.lon,
                        })
                      }
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#E6F4EC] text-xs font-bold text-[#19201D] flex items-center justify-between"
                    >
                      <span>
                        {g.name}
                        {g.admin1 ? `, ${g.admin1}` : ''}
                        {g.country ? ` (${g.country})` : ''}
                      </span>
                      <MapPin className="w-3.5 h-3.5 text-[#1B663E] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5 pt-1">
              <span className="text-xs font-bold text-[#19201D]">Quick Farm Presets</span>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(PRESET_FARM_ZONES).map(([key, zone]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() =>
                      handleSelectSavedLocation({
                        name: zone.name,
                        lat: zone.lat,
                        lon: zone.lon,
                      })
                    }
                    className="p-2.5 rounded-xl bg-[#F7F4EC] hover:bg-[#E6F4EC] border border-[#E6E0D3] text-left text-xs font-bold text-[#19201D]"
                  >
                    <p className="truncate">{zone.name.split(',')[0]}</p>
                    <p className="text-[10px] font-normal text-[#6B675E] truncate">
                      {zone.name.split(',')[1] || 'Agricultural Hub'}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SOIL PLOT SENSOR DETAILS MODAL */}
      {isSoilModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-5 space-y-4 shadow-2xl max-h-[85dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#19201D]">Field Soil Sensors</h3>
                <p className="text-[11px] text-[#6B675E]">
                  Live VWC moisture telemetry across your garden plots
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsSoilModalOpen(false)}
                className="w-9 h-9 rounded-full bg-stone-100 text-stone-700 font-bold text-xs flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5">
              {sensors.map((sensor) => (
                <div
                  key={sensor.sensorId}
                  className="p-3 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D3] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#19201D] truncate">
                      {sensor.plotName} · {sensor.cropName}
                    </p>
                    <p className="text-[11px] text-[#6B675E]">
                      VWC: <span className="font-bold text-[#19201D]">{sensor.vwcPercentage}%</span>{' '}
                      (Target {sensor.minOptimalThreshold}%+) · {sensor.lastUpdated}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleIrrigateSinglePlot(sensor.sensorId)}
                    className="shrink-0 bg-[#1B663E] hover:bg-[#145331] text-white text-[11px] font-bold px-3 py-2 rounded-full min-h-[38px]"
                  >
                    Water Bed
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
