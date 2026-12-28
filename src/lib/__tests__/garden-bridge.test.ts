import { describe, it, expect } from 'vitest';
import {
  matchLessonForProblem,
  computeWeatherWateringNudge,
} from '../garden-bridge';
import { PLANTING_CALENDAR_SCHEDULES } from '../planting-calendar';
import { PLANTING_LESSONS } from '../planting-lessons';
import type { FullWeatherReport } from '../weather';

const makeWeather = (overrides: Partial<FullWeatherReport>): FullWeatherReport => ({
  locationName: 'Test Garden',
  lat: 0,
  lon: 0,
  source: 'preset',
  temperature: 22,
  feelsLike: 22,
  humidity: 55,
  dewPoint: 12,
  windSpeed: 8,
  windGusts: 12,
  windDirectionDeg: 45,
  windDirectionCompass: 'NE',
  rainChance: 10,
  rainExpectedMm: 0,
  uvIndex: 4,
  uvLabel: 'Moderate',
  condition: 'Clear',
  summaryLine: 'Clear skies',
  sceneMode: 'sunny',
  hourlyTemps: [20, 22, 24],
  daily: [],
  fetchedAt: new Date().toISOString(),
  ...overrides,
});

describe('garden-bridge & seasonal calendar', () => {
  it('matches common plant diseases to relevant lessons', () => {
    expect(matchLessonForProblem('Early Blight', 'fungal')?.lessonId).toBe('tomatoes');
    expect(matchLessonForProblem('Powdery Mildew', 'fungal')?.lessonId).toBe('basil');
    expect(matchLessonForProblem('Clubroot', 'nematodes')?.lessonId).toBe('carrots');
    expect(matchLessonForProblem('Cassava Mosaic', 'viral')?.lessonId).toBe('propagating');
    expect(matchLessonForProblem('Crown Rot', 'strawberry')?.lessonId).toBe('strawberries');
  });

  it('produces weather-aware watering nudges', () => {
    expect(computeWeatherWateringNudge(makeWeather({ rainChance: 80 })).action).toBe('skip');
    expect(computeWeatherWateringNudge(makeWeather({ temperature: 34 })).action).toBe('water');
    expect(computeWeatherWateringNudge(makeWeather({ temperature: 22, humidity: 55, rainChance: 10 })).action).toBe('check');
  });

  it('covers all 12 planting lessons in the seasonal calendar with 12 months per climate zone', () => {
    const lessonIds = new Set(PLANTING_LESSONS.map((l) => l.id));
    expect(PLANTING_CALENDAR_SCHEDULES.length).toBe(lessonIds.size);
    for (const item of PLANTING_CALENDAR_SCHEDULES) {
      expect(lessonIds.has(item.lessonId)).toBe(true);
      expect(item.zones.temperate.length).toBe(12);
      expect(item.zones.mediterranean.length).toBe(12);
      expect(item.zones.subtropical.length).toBe(12);
      expect(item.zones.tropical_west_africa.length).toBe(12);
    }
  });
});
