// Real-Time Location Weather, Multi-Day Forecast, Geocoding & Agronomic Recommendations
import type { Plant, SoilSensorReading } from '@verdescan/shared';
import { getCompanionProfile } from '@verdescan/kb';

export type WeatherSceneMode = 'sunny' | 'cloudy' | 'windy' | 'rain' | 'rainbow';

export interface SavedFarmLocation {
  name: string;
  lat: number;
  lon: number;
  isCustom?: boolean;
}

export interface DailyForecastDay {
  date: string;
  dayLabel: string;
  weatherCode: number;
  rainProbability: number;
  rainMm: number;
  tempMin: number;
  tempMax: number;
  uvIndexMax: number;
  condition: string;
  sceneMode: WeatherSceneMode;
  windSpeedMax?: number;
}

export interface HourlyWeatherPoint {
  hourLabel: string;
  hour24: number;
  temp: number;
  humidity: number;
  dewPoint: number;
  rainChance: number;
  rainMm: number;
  windSpeed: number;
  wetnessScore: number; // 0..100
  isBestMorningWindow: boolean;
}

export interface FullWeatherReport {
  locationName: string;
  lat: number;
  lon: number;
  source: 'gps' | 'manual' | 'preset';
  fetchedAt: string;
  condition: string;
  sceneMode: WeatherSceneMode;
  summaryLine: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  dewPoint: number;
  windSpeed: number;
  windGusts: number;
  windDirectionDeg: number;
  windDirectionCompass: string;
  rainChance: number;
  rainExpectedMm: number;
  uvIndex: number;
  uvLabel: 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';
  hourlyTemps: number[];
  hourlyTimeline?: HourlyWeatherPoint[];
  daily: DailyForecastDay[];
}

export interface FarmRecommendation {
  id: string;
  badgeText: string;
  badgeTone: 'blue' | 'green' | 'amber';
  iconType: 'water' | 'rain' | 'leaf';
  title: string;
  description: string;
  actionType: 'schedule_irrigation' | 'skip_irrigation' | 'ask_botanist';
  actionLabel: string;
  targetDay?: string;
}

export interface GeocodedLocationOption {
  name: string;
  country?: string;
  admin1?: string;
  lat: number;
  lon: number;
}

export const PRESET_FARM_ZONES: Record<string, { lat: number; lon: number; name: string }> = {
  green_valley: { lat: 6.6885, lon: -1.6244, name: 'Green Valley Farm' },
  accra: { lat: 5.6037, lon: -0.187, name: 'Accra Coastal Plot, Ghana' },
  kumasi: { lat: 6.6885, lon: -1.6244, name: 'Kumasi Forest Belt, Ghana' },
  tamale: { lat: 9.4008, lon: -0.8393, name: 'Tamale Guinea Savanna, Ghana' },
  sunyani: { lat: 7.3399, lon: -2.3268, name: 'Sunyani Transitional Zone, Ghana' },
  lagos: { lat: 6.5244, lon: 3.3792, name: 'Lagos Rain Forest Belt, Nigeria' },
  nairobi: { lat: -1.2921, lon: 36.8219, name: 'Nairobi Highlands, Kenya' },
  davis: { lat: 38.5449, lon: -121.7405, name: 'Sacramento Valley Plot, US' },
};

export const STORAGE_FARM_LOC_KEY = 'verdescan_farm_location';
const STORAGE_FULL_WEATHER_KEY = 'verdescan_full_weather';
const STORAGE_LEGACY_WEATHER_KEY = 'verdescan_cached_weather';
const STORAGE_WATER_TANK_KEY = 'verdescan_water_tank_pct';

export function degreesToCompass(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const normalized = ((deg % 360) + 360) % 360;
  return dirs[Math.round(normalized / 45) % 8];
}

export function classifyUvIndex(uv: number): 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme' {
  if (uv < 3) return 'Low';
  if (uv < 6) return 'Moderate';
  if (uv < 8) return 'High';
  if (uv < 11) return 'Very High';
  return 'Extreme';
}

export function computeDewPoint(tempC: number, humidityPct: number): number {
  const rh = Math.max(5, Math.min(100, humidityPct));
  return Math.round(tempC - (100 - rh) / 5);
}

export function classifyWeatherCode(
  code: number,
  windSpeed = 10
): { condition: string; sceneMode: WeatherSceneMode } {
  if (code >= 95) {
    return { condition: 'Thunderstorm', sceneMode: 'rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { condition: 'Snow & Frost', sceneMode: 'cloudy' };
  }
  if (code === 56 || code === 57 || code === 66 || code === 67) {
    return { condition: 'Freezing Rain', sceneMode: 'rain' };
  }
  if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) {
    return {
      condition: code >= 80 ? 'Rain Showers' : 'Light Rain',
      sceneMode: 'rain',
    };
  }
  if (windSpeed >= 24) {
    return { condition: 'Breezy', sceneMode: 'windy' };
  }
  if (code === 1 || code === 2) {
    return { condition: 'Partly Cloudy', sceneMode: 'cloudy' };
  }
  if (code >= 3 && code <= 48) {
    return { condition: 'Overcast', sceneMode: 'cloudy' };
  }
  return { condition: 'Sunny', sceneMode: 'sunny' };
}

function formatDateSummary(condition: string, windSpeed: number, now = new Date()): string {
  const formatted = now.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
  if (condition.toLowerCase().includes('rain')) {
    return `${formatted} · Active rainfall keeping field beds naturally hydrated.`;
  }
  if (windSpeed >= 20) {
    return `${formatted} · Brisk crosswinds — avoid foliar spraying until calm.`;
  }
  if (condition === 'Partly Cloudy' || condition === 'Overcast') {
    return `${formatted} · Soft filtered daylight and mild humidity across plots.`;
  }
  return `${formatted} · Clear skies and a light breeze over the fields.`;
}

function getDayLabel(isoDate: string, idx: number): string {
  if (idx === 0) return 'Today';
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', { weekday: 'long' });
}

export function computeAverageSoilMoisture(readings: SoilSensorReading[]): {
  avgPct: number;
  label: string;
  needsWater: boolean;
} {
  if (!readings || readings.length === 0) {
    return { avgPct: 68, label: 'Balanced moisture', needsWater: false };
  }
  // Convert volumetric water content (VWC 10..48%) into field capacity saturation %
  const satValues = readings.map((r) => {
    const capacity = Math.max(r.minOptimalThreshold * 1.15, 38);
    return Math.min(100, Math.max(8, Math.round((r.vwcPercentage / capacity) * 100)));
  });
  const avgPct = Math.round(satValues.reduce((sum, v) => sum + v, 0) / satValues.length);
  if (avgPct >= 75) return { avgPct, label: 'Well watered', needsWater: false };
  if (avgPct >= 50) return { avgPct, label: 'Adequate moisture', needsWater: false };
  return { avgPct, label: 'Dry — irrigate', needsWater: true };
}

export function loadWaterTankLevel(): { percent: number; liters: number } {
  let percent = 92;
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_WATER_TANK_KEY);
      if (saved) {
        const num = Number(saved);
        if (Number.isFinite(num)) percent = Math.max(5, Math.min(100, num));
      }
    } catch {
      // ignore
    }
  }
  return {
    percent,
    liters: Math.round((percent / 100) * 10000),
  };
}

export function saveWaterTankLevel(percent: number): { percent: number; liters: number } {
  const clamped = Math.max(5, Math.min(100, Math.round(percent)));
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_WATER_TANK_KEY, String(clamped));
    } catch {
      // ignore
    }
  }
  return {
    percent: clamped,
    liters: Math.round((clamped / 100) * 10000),
  };
}

export function getDefaultWeatherReport(): FullWeatherReport {
  const today = new Date();
  const daily: DailyForecastDay[] = Array.from({ length: 5 }, (_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() + idx);
    const iso = d.toISOString().slice(0, 10);
    const isRainDay = idx === 2 || idx === 3;
    return {
      date: iso,
      dayLabel: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : getDayLabel(iso, idx),
      weatherCode: isRainDay ? 61 : idx === 1 ? 2 : 0,
      rainProbability: isRainDay ? 75 : idx === 1 ? 15 : 10,
      rainMm: isRainDay ? 14.5 : 0.2,
      tempMin: isRainDay ? 19 : 21,
      tempMax: isRainDay ? 24 : 29,
      uvIndexMax: isRainDay ? 3 : 6,
      condition: isRainDay ? 'Rain Showers' : idx === 1 ? 'Partly Cloudy' : 'Sunny',
      sceneMode: isRainDay ? 'rain' : idx === 1 ? 'cloudy' : 'sunny',
      windSpeedMax: isRainDay ? 22 : idx === 1 ? 16 : 12,
    };
  });

  return {
    locationName: PRESET_FARM_ZONES.green_valley.name,
    lat: PRESET_FARM_ZONES.green_valley.lat,
    lon: PRESET_FARM_ZONES.green_valley.lon,
    source: 'preset',
    fetchedAt: new Date().toISOString(),
    condition: 'Sunny',
    sceneMode: 'sunny',
    summaryLine: formatDateSummary('Sunny', 12),
    temperature: 28,
    feelsLike: 30,
    humidity: 72,
    dewPoint: 22,
    windSpeed: 12,
    windGusts: 18,
    windDirectionDeg: 45,
    windDirectionCompass: 'NE',
    rainChance: 10,
    rainExpectedMm: 0.2,
    uvIndex: 5,
    uvLabel: 'Moderate',
    hourlyTemps: [23, 25, 27, 28, 29, 29, 28, 26, 24, 23, 22, 21],
    daily,
  };
}

export function loadCachedWeatherReport(): FullWeatherReport {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(STORAGE_FULL_WEATHER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as FullWeatherReport;
        if (parsed && typeof parsed.temperature === 'number' && Array.isArray(parsed.daily)) {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
  }
  return getDefaultWeatherReport();
}

function persistWeatherReport(report: FullWeatherReport) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_FULL_WEATHER_KEY, JSON.stringify(report));
    localStorage.setItem(
      STORAGE_LEGACY_WEATHER_KEY,
      JSON.stringify({
        city: report.locationName,
        temperature: report.temperature,
        humidity: report.humidity,
        windSpeed: report.windSpeed,
        condition: report.condition,
        source: report.source,
      })
    );
  } catch {
    // ignore quota errors
  }
}

export async function fetchWeatherReportForCoords(
  lat: number,
  lon: number,
  locationName?: string,
  source: 'gps' | 'manual' | 'preset' = 'gps'
): Promise<FullWeatherReport> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m` +
    `&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,uv_index` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,wind_speed_10m_max` +
    `&forecast_days=5&timezone=auto`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Open-Meteo HTTP ${res.status}`);
    const data = await res.json();

    const cur = data.current || {};
    const temp = Math.round(Number(cur.temperature_2m ?? 28));
    const feelsLike = Math.round(Number(cur.apparent_temperature ?? temp + 1));
    const humidity = Math.round(Number(cur.relative_humidity_2m ?? 72));
    const windSpeed = Math.round(Number(cur.wind_speed_10m ?? 12));
    const windGusts = Math.round(Number(cur.wind_gusts_10m ?? Math.round(windSpeed * 1.45)));
    const windDirectionDeg = Math.round(Number(cur.wind_direction_10m ?? 45));
    const weatherCode = Number(cur.weather_code ?? 0);

    const { condition, sceneMode } = classifyWeatherCode(weatherCode, windSpeed);

    const hourlyTimes: string[] = Array.isArray(data.hourly?.time) ? data.hourly.time : [];
    const nowHourIso = new Date().toISOString().slice(0, 13);
    const startIdx = Math.max(
      0,
      hourlyTimes.findIndex((t) => t.slice(0, 13) >= nowHourIso)
    );

    const rawHourlyTemps: number[] = Array.isArray(data.hourly?.temperature_2m)
      ? data.hourly.temperature_2m.slice(startIdx, startIdx + 12).map((v: number) => Math.round(v))
      : [temp - 2, temp - 1, temp, temp + 1, temp, temp - 1, temp - 2, temp - 3];

    const hourlyPrecipProb: number[] = Array.isArray(data.hourly?.precipitation_probability)
      ? data.hourly.precipitation_probability
      : [];
    const hourlyHumidity: number[] = Array.isArray(data.hourly?.relative_humidity_2m)
      ? data.hourly.relative_humidity_2m
      : [];
    const hourlyPrecipMm: number[] = Array.isArray(data.hourly?.precipitation)
      ? data.hourly.precipitation
      : [];
    const hourlyWind: number[] = Array.isArray(data.hourly?.wind_speed_10m)
      ? data.hourly.wind_speed_10m
      : [];
    const hourlyUv: number[] = Array.isArray(data.hourly?.uv_index) ? data.hourly.uv_index : [];

    const hourlyTimeline: HourlyWeatherPoint[] = Array.from({ length: 24 }, (_, offset) => {
      const i = startIdx + offset;
      const isoTime = hourlyTimes[i] ?? '';
      const parsedHour = isoTime.length >= 13 ? Number(isoTime.slice(11, 13)) : (new Date().getHours() + offset) % 24;
      const h24 = Number.isFinite(parsedHour) ? parsedHour : (new Date().getHours() + offset) % 24;
      const hLabel =
        offset === 0
          ? 'Now'
          : `${h24 % 12 === 0 ? 12 : h24 % 12}${h24 < 12 ? 'a' : 'p'}`;
      const hTemp = Math.round(Number(data.hourly?.temperature_2m?.[i] ?? temp));
      const hRh = Math.round(Math.max(10, Math.min(100, Number(hourlyHumidity[i] ?? humidity))));
      const hDew = computeDewPoint(hTemp, hRh);
      const hRainChance = Math.round(Math.max(0, Math.min(100, Number(hourlyPrecipProb[i] ?? 0))));
      const hRainMm = Number(Math.max(0, Number(hourlyPrecipMm[i] ?? 0)).toFixed(1));
      const hWind = Math.round(Math.max(0, Number(hourlyWind[i] ?? windSpeed)));
      const hRisk = computeLeafWetnessRisk({
        temperature: hTemp,
        humidity: hRh,
        dewPoint: hDew,
        windSpeed: hWind,
        rainChance: hRainChance,
        rainExpectedMm: hRainMm,
      });
      const isBestMorningWindow = h24 >= 5 && h24 <= 10 && hRainChance < 40 && hWind < 18;
      return {
        hourLabel: hLabel,
        hour24: h24,
        temp: hTemp,
        humidity: hRh,
        dewPoint: hDew,
        rainChance: hRainChance,
        rainMm: hRainMm,
        windSpeed: hWind,
        wetnessScore: hRisk.score,
        isBestMorningWindow,
      };
    });

    const dailyDates: string[] = Array.isArray(data.daily?.time) ? data.daily.time : [];
    const daily: DailyForecastDay[] = dailyDates.slice(0, 5).map((dateStr, idx) => {
      const dCode = Number(data.daily?.weather_code?.[idx] ?? weatherCode);
      const dWind = Math.round(Number(data.daily?.wind_speed_10m_max?.[idx] ?? windSpeed));
      const classified = classifyWeatherCode(dCode, dWind);
      return {
        date: dateStr,
        dayLabel: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : getDayLabel(dateStr, idx),
        weatherCode: dCode,
        rainProbability: Math.round(Number(data.daily?.precipitation_probability_max?.[idx] ?? 10)),
        rainMm: Number(Number(data.daily?.precipitation_sum?.[idx] ?? 0).toFixed(1)),
        tempMin: Math.round(Number(data.daily?.temperature_2m_min?.[idx] ?? temp - 6)),
        tempMax: Math.round(Number(data.daily?.temperature_2m_max?.[idx] ?? temp + 1)),
        uvIndexMax: Math.round(Number(data.daily?.uv_index_max?.[idx] ?? 5)),
        condition: classified.condition,
        sceneMode: classified.sceneMode,
        windSpeedMax: dWind,
      };
    });

    const todayRainChance = Math.round(
      Number(hourlyPrecipProb[startIdx] ?? daily[0]?.rainProbability ?? 10)
    );
    const todayRainMm = Number(
      Math.max(Number(cur.precipitation ?? 0), Number(daily[0]?.rainMm ?? 0)).toFixed(1)
    );
    const uvIndex = Math.round(Number(hourlyUv[startIdx] ?? daily[0]?.uvIndexMax ?? 5));

    const resolvedName =
      locationName ||
      `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lon).toFixed(2)}°${
        lon >= 0 ? 'E' : 'W'
      }`;

    const report: FullWeatherReport = {
      locationName: resolvedName,
      lat,
      lon,
      source,
      fetchedAt: new Date().toISOString(),
      condition,
      sceneMode,
      summaryLine: formatDateSummary(condition, windSpeed),
      temperature: temp,
      feelsLike,
      humidity,
      dewPoint: computeDewPoint(temp, humidity),
      windSpeed,
      windGusts,
      windDirectionDeg,
      windDirectionCompass: degreesToCompass(windDirectionDeg),
      rainChance: todayRainChance,
      rainExpectedMm: todayRainMm,
      uvIndex,
      uvLabel: classifyUvIndex(uvIndex),
      hourlyTemps: rawHourlyTemps.length >= 4 ? rawHourlyTemps : [temp - 1, temp, temp + 1, temp],
      hourlyTimeline,
      daily: daily.length > 0 ? daily : getDefaultWeatherReport().daily,
    };

    persistWeatherReport(report);
    return report;
  } catch {
    const fallback = loadCachedWeatherReport();
    const updated: FullWeatherReport = {
      ...fallback,
      locationName: locationName || fallback.locationName,
      lat,
      lon,
      source,
    };
    persistWeatherReport(updated);
    return updated;
  }
}

export async function searchLocationsByName(query: string): Promise<GeocodedLocationOption[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  try {
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        trimmed
      )}&count=6&language=en&format=json`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const results = Array.isArray(data.results) ? data.results : [];
    return results.map(
      (item: { name: string; country?: string; admin1?: string; latitude: number; longitude: number }) => ({
        name: item.name,
        country: item.country,
        admin1: item.admin1,
        lat: item.latitude,
        lon: item.longitude,
      })
    );
  } catch {
    return [];
  }
}

export function generateFarmRecommendations(
  weather: FullWeatherReport,
  soilMoistureAvg: number
): FarmRecommendation[] {
  const recs: FarmRecommendation[] = [];

  const rainyDay = weather.daily.slice(1).find((d) => d.rainProbability >= 55 || d.rainMm >= 4);
  const drySunnyTomorrow =
    weather.daily[1] &&
    weather.daily[1].rainProbability < 30 &&
    weather.daily[1].tempMax >= 24;

  // 1. Morning Irrigation Recommendation
  if (soilMoistureAvg < 85 || drySunnyTomorrow) {
    recs.push({
      id: 'rec-morning-water',
      badgeText: drySunnyTomorrow ? 'Tomorrow · 6–8 AM' : 'Morning Window · 6–8 AM',
      badgeTone: 'blue',
      iconType: 'water',
      title:
        soilMoistureAvg < 55
          ? 'Irrigate thirsty root beds early'
          : 'Watering recommended tomorrow morning',
      description:
        soilMoistureAvg < 55
          ? `Soil saturation is at ${soilMoistureAvg}%. Early drip irrigation prevents midday wilting.`
          : 'Dry sunny daylight ahead. Watering early cuts evaporation by up to 30%.',
      actionType: 'schedule_irrigation',
      actionLabel: 'Schedule',
    });
  }

  // 2. Rain Expected — Skip Irrigation
  if (rainyDay) {
    recs.push({
      id: 'rec-rain-skip',
      badgeText: `${rainyDay.dayLabel} · ${rainyDay.rainProbability}% chance`,
      badgeTone: 'blue',
      iconType: 'rain',
      title: `Rain expected ${rainyDay.dayLabel}`,
      description: `Up to ${Math.max(rainyDay.rainMm, 6).toFixed(0)} mm forecast. Skip irrigation and let the rain do the work.`,
      actionType: 'skip_irrigation',
      actionLabel: 'Skip irrigation',
      targetDay: rainyDay.dayLabel,
    });
  }

  // 3. Fungal / Microclimate Care Card
  if (weather.humidity >= 74) {
    recs.push({
      id: 'rec-fungal-watch',
      badgeText: `Humidity ${weather.humidity}% · Watch`,
      badgeTone: 'green',
      iconType: 'leaf',
      title: 'Keep foliage dry to prevent mildew',
      description:
        'Elevated dew point increases spore risk. Water root zones only and trim crowded lower leaves.',
      actionType: 'ask_botanist',
      actionLabel: 'Ask AI Botanist',
    });
  } else {
    recs.push({
      id: 'rec-pest-scouting',
      badgeText: 'This week',
      badgeTone: 'green',
      iconType: 'leaf',
      title: 'Favorable air & calm spray conditions',
      description: `Wind is ${weather.windSpeed} km/h (${weather.windDirectionCompass}). Ideal time for foliar neem or micronutrient application.`,
      actionType: 'ask_botanist',
      actionLabel: 'Ask AI Botanist',
    });
  }

  return recs;
}

export type LeafWetnessLevel = 'low' | 'moderate' | 'high' | 'critical';

export interface LeafWetnessRisk {
  level: LeafWetnessLevel;
  score: number; // 0..100
  dewSpreadC: number;
  estimatedWetHours: number;
  label: string;
  headline: string;
  summary: string;
  diseasesAtRisk: string[];
  preventionSteps: string[];
}

export function computeLeafWetnessRisk(
  weather: Pick<
    FullWeatherReport,
    'temperature' | 'humidity' | 'dewPoint' | 'windSpeed' | 'rainChance' | 'rainExpectedMm'
  >
): LeafWetnessRisk {
  const temp = weather.temperature;
  const rh = Math.max(0, Math.min(100, weather.humidity));
  const dewSpreadC = Number(Math.max(0, temp - weather.dewPoint).toFixed(1));
  const wind = Math.max(0, weather.windSpeed);
  const rainChance = Math.max(0, Math.min(100, weather.rainChance));
  const rainMm = Math.max(0, weather.rainExpectedMm);

  // Leaf wetness score blends relative humidity, dew-point proximity, rain likelihood, temp band, and airflow drying
  let score = 0;

  // Humidity contribution (0..42)
  if (rh >= 90) score += 42;
  else if (rh >= 80) score += 32 + ((rh - 80) / 10) * 10;
  else if (rh >= 65) score += 16 + ((rh - 65) / 15) * 16;
  else score += (rh / 65) * 16;

  // Dew-point spread contribution (0..28): <= 2°C means condensation forms readily on leaves
  if (dewSpreadC <= 1.5) score += 28;
  else if (dewSpreadC <= 3.0) score += 20;
  else if (dewSpreadC <= 5.0) score += 11;
  else if (dewSpreadC <= 8.0) score += 4;

  // Rain likelihood & volume contribution (0..22)
  score += (rainChance / 100) * 16 + Math.min(6, rainMm * 1.2);

  // Pathogen-friendly temperature band bonus (12–28°C favors most blights & mildews)
  if (temp >= 12 && temp <= 26) score += 12;
  else if (temp > 26 && temp <= 31) score += 7;
  else if (temp >= 6 && temp < 12) score += 6;

  // Airflow reduces leaf wetness persistence
  if (wind >= 18) score -= 12;
  else if (wind >= 10) score -= 6;
  else if (wind <= 3) score += 6;

  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  // Estimate hours of standing canopy moisture per day
  const estimatedWetHours = Number(
    Math.max(
      0,
      Math.min(
        18,
        (clamped / 100) * 13 + (rainChance >= 60 ? 2 : 0) - (wind >= 16 ? 2 : 0)
      )
    ).toFixed(1)
  );

  let level: LeafWetnessLevel = 'low';
  let label = 'Low Risk';
  let headline = 'Dry canopy — low fungal pressure';
  let summary =
    'Current dew spread and airflow help foliage dry quickly. Safe window for normal watering and routine scouting.';

  if (clamped >= 78) {
    level = 'critical';
    label = 'Critical Alert';
    headline = 'Prolonged leaf wetness — high blight risk';
    summary =
      'Air is near saturation with slow drying. Foliar condensation and splash moisture strongly favor rapid fungal and bacterial spread.';
  } else if (clamped >= 56) {
    level = 'high';
    label = 'High Risk';
    headline = 'Dew & humidity favor mildew spores';
    summary =
      'Foliage is likely staying damp for extended stretches. Keep water off leaves and prioritize airflow around lower stems.';
  } else if (clamped >= 34) {
    level = 'moderate';
    label = 'Moderate Watch';
    headline = 'Damp mornings possible — monitor closely';
    summary =
      'Mild moisture build-up may linger near sunrise or after rain. Water early at the base so leaves dry fast.';
  }

  // Determine specific crop diseases favored by current temperature + moisture
  const diseasesAtRisk: string[] = [];
  if (clamped >= 52 && temp >= 10 && temp <= 24) {
    diseasesAtRisk.push('Late Blight');
  }
  if (clamped >= 48 && temp >= 16 && temp <= 30) {
    diseasesAtRisk.push('Early Blight');
  }
  if (rh >= 60 && temp >= 18 && temp <= 29) {
    diseasesAtRisk.push('Powdery Mildew');
  }
  if (clamped >= 56 && temp >= 10 && temp <= 22) {
    diseasesAtRisk.push('Downy Mildew');
  }
  if (clamped >= 68 && temp >= 14 && temp <= 25) {
    diseasesAtRisk.push('Gray Mold (Botrytis)');
  }
  if (rainChance >= 50 && clamped >= 40) {
    diseasesAtRisk.push('Bacterial Leaf Spot');
  }
  if (diseasesAtRisk.length === 0 && clamped >= 34) {
    diseasesAtRisk.push('Leaf Spot');
  }

  // Organic-first cultural prevention steps (no synthetic chemical dosing)
  const preventionSteps: string[] =
    level === 'critical'
      ? [
          'Water soil root zones only before 9 AM — avoid overhead sprinklers completely.',
          'Space plants and pinch crowded lower leaves to boost canopy airflow.',
          'Apply dry straw or bark mulch so rain does not splash soil spores onto leaves.',
          'Scout leaf undersides daily and remove spotted foliage into trash, not compost.',
        ]
      : level === 'high'
      ? [
          'Switch to base watering in early morning so foliage dries in daylight.',
          'Open up dense centers on tomatoes, squash, and peppers for airflow.',
          'Avoid working among wet plants to stop transferring fungal spores.',
          'Check older lower leaves for yellow halos, gray fuzz, or white powder.',
        ]
      : level === 'moderate'
      ? [
          'Water at the soil line early in the morning rather than at dusk.',
          'Refresh mulch around beds to keep lower leaves off damp soil.',
          'Inspect shaded lower foliage once or twice this week.',
        ]
      : [
          'Maintain morning base watering and regular spacing between pots.',
          'Good airflow today makes it safe to prune crowded stems cleanly.',
          'Keep mulch topped up to conserve root moisture as temperatures rise.',
        ];

  return {
    level,
    score: clamped,
    dewSpreadC,
    estimatedWetHours,
    label,
    headline,
    summary,
    diseasesAtRisk,
    preventionSteps,
  };
}

export interface ForecastSceneState {
  sceneMode: WeatherSceneMode;
  condition: string;
  temperature: number;
  windSpeedKmh: number;
  rainMm: number;
  rainProbability: number;
  uvIndex: number;
  weatherCode: number;
  windDirectionDeg: number;
  isRainbowAfterRain: boolean;
  label: string;
}

/**
 * Derives realistic 3D header weather animation parameters from either the live
 * weather report (dayIndex === null) or any predicted day in `report.daily`.
 */
export function deriveForecastSceneState(
  report: FullWeatherReport,
  dayIndex: number | null
): ForecastSceneState {
  if (dayIndex === null || !report.daily[dayIndex]) {
    const todayCode = report.daily[0]?.weatherCode ?? 0;
    const postRainRainbow =
      report.sceneMode !== 'rain' && report.rainChance >= 35 && report.rainChance <= 65;
    return {
      sceneMode: postRainRainbow ? 'rainbow' : report.sceneMode,
      condition: report.condition,
      temperature: report.temperature,
      windSpeedKmh: report.windSpeed,
      rainMm: report.rainExpectedMm,
      rainProbability: report.rainChance,
      uvIndex: report.uvIndex,
      weatherCode: todayCode,
      windDirectionDeg: report.windDirectionDeg,
      isRainbowAfterRain: postRainRainbow,
      label: 'Live now',
    };
  }

  const day = report.daily[dayIndex];
  const prevDay = dayIndex > 0 ? report.daily[dayIndex - 1] : undefined;
  const isClearingAfterRain =
    day.sceneMode !== 'rain' &&
    Boolean(prevDay && (prevDay.sceneMode === 'rain' || prevDay.rainMm >= 3));
  const isMixedSunShower =
    day.sceneMode !== 'rain' && day.rainProbability >= 40 && day.rainProbability <= 70;
  const showRainbow = isClearingAfterRain || isMixedSunShower;

  const sceneMode: WeatherSceneMode = showRainbow ? 'rainbow' : day.sceneMode;
  const midpointTemp = Math.round((day.tempMax + day.tempMin) / 2);

  return {
    sceneMode,
    condition: isClearingAfterRain ? `${day.condition} · Rainbow` : day.condition,
    temperature: dayIndex === 0 ? report.temperature : midpointTemp,
    windSpeedKmh: day.windSpeedMax ?? report.windSpeed,
    rainMm: day.rainMm,
    rainProbability: day.rainProbability,
    uvIndex: day.uvIndexMax,
    weatherCode: day.weatherCode,
    windDirectionDeg: (report.windDirectionDeg + dayIndex * 18) % 360,
    isRainbowAfterRain: showRainbow,
    label: day.dayLabel,
  };
}

/**
 * Returns a 24-hour rain & leaf-wetness timeline. Uses real Open-Meteo hourly points
 * when present, or smoothly synthesizes a realistic diurnal fallback curve offline.
 */
export function buildHourlyTimeline(weather: FullWeatherReport): HourlyWeatherPoint[] {
  if (Array.isArray(weather.hourlyTimeline) && weather.hourlyTimeline.length >= 12) {
    return weather.hourlyTimeline;
  }

  const nowHour = new Date().getHours();
  const baseMin = weather.daily[0]?.tempMin ?? weather.temperature - 5;
  const baseMax = weather.daily[0]?.tempMax ?? weather.temperature + 2;
  const baseMid = (baseMin + baseMax) / 2;
  const baseAmp = Math.max(2, (baseMax - baseMin) / 2);

  return Array.from({ length: 24 }, (_, offset) => {
    const h24 = (nowHour + offset) % 24;
    const hLabel =
      offset === 0 ? 'Now' : `${h24 % 12 === 0 ? 12 : h24 % 12}${h24 < 12 ? 'a' : 'p'}`;
    // Peak warmth ~14:00, coolest ~04:00
    const diurnal = Math.cos(((h24 - 14) / 24) * Math.PI * 2);
    const hTemp = Math.round(baseMid + diurnal * baseAmp);
    const hRh = Math.round(
      Math.max(28, Math.min(98, weather.humidity - diurnal * 16 + (offset >= 18 ? 4 : 0)))
    );
    const hDew = computeDewPoint(hTemp, hRh);
    const rainWave = Math.max(
      0,
      Math.min(
        100,
        Math.round(weather.rainChance + Math.sin((offset + 2) * 0.45) * 18)
      )
    );
    const hRainMm =
      rainWave >= 55 ? Number(((rainWave / 100) * Math.max(0.4, weather.rainExpectedMm / 5)).toFixed(1)) : 0;
    const hWind = Math.max(3, Math.round(weather.windSpeed + diurnal * 4));
    const hRisk = computeLeafWetnessRisk({
      temperature: hTemp,
      humidity: hRh,
      dewPoint: hDew,
      windSpeed: hWind,
      rainChance: rainWave,
      rainExpectedMm: hRainMm,
    });
    const isBestMorningWindow = h24 >= 5 && h24 <= 10 && rainWave < 40 && hWind < 18;
    return {
      hourLabel: hLabel,
      hour24: h24,
      temp: hTemp,
      humidity: hRh,
      dewPoint: hDew,
      rainChance: rainWave,
      rainMm: hRainMm,
      windSpeed: hWind,
      wetnessScore: hRisk.score,
      isBestMorningWindow,
    };
  });
}

export interface CropWeatherAlert {
  cropId: string;
  cropLabel: string;
  emoji: string;
  type: 'frost' | 'heat' | 'disease';
  severity: 'low' | 'moderate' | 'high';
  headline: string;
  tip: string;
}

/**
 * Maps current weather & leaf-wetness risk onto the user's planted garden crops.
 */
export function personalizeWeatherRiskForCrops(
  risk: LeafWetnessRisk,
  weather: FullWeatherReport,
  gardenPlants: Plant[]
): CropWeatherAlert[] {
  if (!gardenPlants || gardenPlants.length === 0) return [];
  const todayMin = weather.daily[0]?.tempMin ?? weather.temperature;
  const todayMax = weather.daily[0]?.tempMax ?? weather.temperature;

  const seen = new Set<string>();
  const alerts: CropWeatherAlert[] = [];

  for (const plant of gardenPlants) {
    const profile =
      getCompanionProfile(plant.cropId) ||
      getCompanionProfile(plant.nickname) ||
      getCompanionProfile(plant.cropVariety);
    if (!profile || seen.has(profile.id)) continue;
    seen.add(profile.id);

    // 1. Frost risk for tender crops
    if (profile.frostSensitive && todayMin <= 4) {
      alerts.push({
        cropId: profile.id,
        cropLabel: profile.label,
        emoji: profile.emoji,
        type: 'frost',
        severity: todayMin <= 1 ? 'high' : 'moderate',
        headline: `Frost risk for ${profile.label} (${todayMin}°C low)`,
        tip: 'Cover tender foliage overnight with breathable row fabric or bring pots indoors.',
      });
      continue;
    }

    // 2. Heat stress for cool-season crops
    if (profile.heatSensitive && todayMax >= 30) {
      alerts.push({
        cropId: profile.id,
        cropLabel: profile.label,
        emoji: profile.emoji,
        type: 'heat',
        severity: todayMax >= 34 ? 'high' : 'moderate',
        headline: `Heat stress watch for ${profile.label} (${todayMax}°C high)`,
        tip: 'Add 5 cm organic mulch and cast midday shade to delay bolting or leaf scorch.',
      });
      continue;
    }

    // 3. Crop-specific fungal / bacterial disease match
    const matchedDisease = profile.keyDiseaseWatch.find((d) =>
      risk.diseasesAtRisk.some(
        (active) =>
          active.toLowerCase().includes(d.toLowerCase().split(' ')[0]) ||
          d.toLowerCase().includes(active.toLowerCase().split(' ')[0])
      )
    );
    if (matchedDisease && risk.level !== 'low') {
      alerts.push({
        cropId: profile.id,
        cropLabel: profile.label,
        emoji: profile.emoji,
        type: 'disease',
        severity: risk.level === 'critical' || risk.level === 'high' ? 'high' : 'moderate',
        headline: `${matchedDisease} watch on ${profile.label}`,
        tip: `Keep water strictly at the root zone and thin shaded lower leaves on your ${profile.label.toLowerCase()}.`,
      });
    }
  }

  return alerts.slice(0, 4);
}



