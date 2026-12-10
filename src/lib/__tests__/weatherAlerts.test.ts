import { describe, it, expect, beforeEach } from 'vitest';
import {
  evaluateExtremeWeatherAlert,
  evaluateSprayWindow,
  fromLegacyWeatherData,
  matchGardenCropsToHazard,
} from '../weatherAlerts';
import {
  DEFAULT_WEATHER_ALERT_PREFS,
  loadWeatherAlertPrefs,
  resetWeatherAlertPrefs,
  sanitizeWeatherAlertPrefs,
  saveWeatherAlertPrefs,
} from '../weatherAlertPrefs';
import type { FullWeatherReport } from '../weather';
import type { Locale, Plant } from '@verdescan/shared';

function makeReport(overrides: Partial<FullWeatherReport> = {}): FullWeatherReport {
  return {
    locationName: 'Nairobi Highlands, Kenya',
    lat: -1.2921,
    lon: 36.8219,
    source: 'preset',
    fetchedAt: '2026-12-10T06:00:00.000Z',
    condition: 'Sunny',
    sceneMode: 'sunny',
    summaryLine: 'Clear skies',
    temperature: 22,
    feelsLike: 22,
    humidity: 58,
    dewPoint: 13,
    windSpeed: 8,
    windGusts: 13,
    windDirectionDeg: 45,
    windDirectionCompass: 'NE',
    rainChance: 10,
    rainExpectedMm: 0.2,
    uvIndex: 4,
    uvLabel: 'Moderate',
    hourlyTemps: [20, 22, 23, 22],
    daily: [
      {
        date: '2026-12-10',
        dayLabel: 'Today',
        weatherCode: 0,
        rainProbability: 10,
        rainMm: 0.2,
        tempMin: 14,
        tempMax: 24,
        uvIndexMax: 5,
        condition: 'Sunny',
        sceneMode: 'sunny',
      },
      {
        date: '2026-12-11',
        dayLabel: 'Tomorrow',
        weatherCode: 0,
        rainProbability: 10,
        rainMm: 0,
        tempMin: 15,
        tempMax: 25,
        uvIndexMax: 6,
        condition: 'Sunny',
        sceneMode: 'sunny',
      },
    ],
    ...overrides,
  };
}

function makePlant(overrides: Partial<Plant> & { id: string; cropId: string }): Plant {
  return {
    location: 'bed',
    createdAt: '2026-12-01T08:00:00.000Z',
    ...overrides,
  };
}

describe('Localized Frost & Extreme Weather Alert Engine', () => {
  beforeEach(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.clear();
    }
  });

  it('returns null when farm telemetry and 48h forecast are calm', () => {
    const alert = evaluateExtremeWeatherAlert(makeReport(), 'en');
    expect(alert).toBeNull();
  });

  it('triggers critical frost_freeze when current temp is <= 2°C', () => {
    const alert = evaluateExtremeWeatherAlert(
      makeReport({ locationName: 'Utrecht Plot, NL', temperature: 0, feelsLike: -2 }),
      'en'
    );
    expect(alert).not.toBeNull();
    expect(alert?.type).toBe('frost_freeze');
    expect(alert?.severity).toBe('critical');
    expect(alert?.isForecastLookahead).toBe(false);
    expect(alert?.title).toContain('Utrecht Plot');
    expect(alert?.title).toContain('0°C');
    expect(alert?.checklist.length).toBeGreaterThanOrEqual(3);
  });

  it('triggers 48h forecast frost warning even when daytime temp is warm (15°C)', () => {
    const report = makeReport({
      locationName: 'Davis Valley, US',
      temperature: 15,
      daily: [
        {
          date: '2026-12-10',
          dayLabel: 'Today',
          weatherCode: 1,
          rainProbability: 10,
          rainMm: 0,
          tempMin: 10,
          tempMax: 16,
          uvIndexMax: 4,
          condition: 'Partly Cloudy',
          sceneMode: 'cloudy',
        },
        {
          date: '2026-12-11',
          dayLabel: 'Tomorrow',
          weatherCode: 0,
          rainProbability: 5,
          rainMm: 0,
          tempMin: 3,
          tempMax: 14,
          uvIndexMax: 4,
          condition: 'Sunny',
          sceneMode: 'sunny',
        },
      ],
    });

    const alert = evaluateExtremeWeatherAlert(report, 'en');
    expect(alert).not.toBeNull();
    expect(alert?.type).toBe('frost_risk');
    expect(alert?.severity).toBe('critical');
    expect(alert?.isForecastLookahead).toBe(true);
    expect(alert?.metricSummary).toBe('3°C');
    expect(alert?.title).toContain('Tomorrow');
  });

  it('honors custom frost, heatwave, wind thresholds and frostSeasonNote', () => {
    const mildCoolReport = makeReport({ temperature: 11, feelsLike: 11 });
    expect(evaluateExtremeWeatherAlert(mildCoolReport, 'en')).toBeNull();

    const customFrostAlert = evaluateExtremeWeatherAlert(mildCoolReport, 'en', {
      prefs: { frostThresholdC: 12, frostSeasonNote: 'Dec 1 – Feb 28' },
    });
    expect(customFrostAlert?.type).toBe('frost_risk');
    expect(customFrostAlert?.frostSeasonNote).toBe('Dec 1 – Feb 28');

    const warmReport = makeReport({ temperature: 30, feelsLike: 30 });
    expect(
      evaluateExtremeWeatherAlert(warmReport, 'en', { prefs: { heatThresholdC: 29 } })?.type
    ).toBe('heatwave');

    const breezyReport = makeReport({ windSpeed: 28, windGusts: 36 });
    expect(
      evaluateExtremeWeatherAlert(breezyReport, 'en', { prefs: { windThresholdKmh: 26 } })?.type
    ).toBe('high_wind');
  });

  it('matches vulnerable garden crops against active weather hazards and excludes sheltered indoor plants', () => {
    const gardenPlants: Plant[] = [
      makePlant({ id: 'p1', cropId: 'tomato', location: 'bed' }),
      makePlant({ id: 'p2', cropId: 'pepper', nickname: 'Habanero', location: 'container' }),
      makePlant({ id: 'p3', cropId: 'cabbage', location: 'bed' }),
      makePlant({ id: 'p4', cropId: 'tomato', nickname: 'Indoor Basil Tomato', location: 'indoor' }),
    ];

    const frostMatches = matchGardenCropsToHazard(gardenPlants, 'frost_risk', 'en');
    expect(frostMatches).toContain('Tomato (Bed)');
    expect(frostMatches).toContain('Habanero (Pot)');
    expect(frostMatches).not.toContain('Cabbage (Bed)');
    expect(frostMatches).not.toContain('Indoor Basil Tomato (Indoor)');

    const alert = evaluateExtremeWeatherAlert(makeReport({ temperature: 5 }), 'en', {
      gardenPlants,
    });
    expect(alert?.affectedCrops).toEqual(['Tomato (Bed)', 'Habanero (Pot)']);
    expect(alert?.askBotanistPrompt).toContain('Habanero (Pot)');
  });

  it('detects severe heatwave, high wind gusts, heavy rain, extreme UV, fungal risk, and drought', () => {
    expect(evaluateExtremeWeatherAlert(makeReport({ temperature: 36, feelsLike: 38 }))?.type).toBe(
      'heatwave'
    );
    expect(evaluateExtremeWeatherAlert(makeReport({ windSpeed: 28, windGusts: 62 }))?.type).toBe(
      'high_wind'
    );
    expect(
      evaluateExtremeWeatherAlert(makeReport({ rainExpectedMm: 24, condition: 'Thunderstorm' }))
        ?.type
    ).toBe('heavy_rain');
    expect(evaluateExtremeWeatherAlert(makeReport({ uvIndex: 10 }))?.type).toBe('extreme_uv');
    expect(
      evaluateExtremeWeatherAlert(makeReport({ humidity: 86, temperature: 26 }))?.type
    ).toBe('fungal_risk');
    expect(evaluateExtremeWeatherAlert(makeReport({ humidity: 25, temperature: 24 }))?.type).toBe(
      'drought'
    );
  });

  it('evaluates foliar spray window status accurately from wind, dew-point spread, UV, and rain', () => {
    const safeEval = evaluateSprayWindow(makeReport(), 'en');
    expect(safeEval.status).toBe('safe');
    expect(safeEval.dewSpreadC).toBe(9);

    const cautionWind = evaluateSprayWindow(
      makeReport({ windSpeed: 15, windGusts: 23 }),
      'en'
    );
    expect(cautionWind.status).toBe('caution');

    const avoidRain = evaluateSprayWindow(
      makeReport({ rainChance: 75, rainExpectedMm: 6 }),
      'en'
    );
    expect(avoidRain.status).toBe('avoid');

    const avoidDew = evaluateSprayWindow(
      makeReport({ temperature: 20, dewPoint: 19, humidity: 94 }),
      'en'
    );
    expect(avoidDew.status).toBe('avoid');
    expect(avoidDew.dewSpreadC).toBe(1);
  });

  it('sanitizes, saves, loads, and resets weather alert preferences safely', () => {
    const sanitized = sanitizeWeatherAlertPrefs({
      frostThresholdC: 99,
      heatThresholdC: 10,
      windThresholdKmh: 200,
    });
    expect(sanitized.frostThresholdC).toBe(14);
    expect(sanitized.heatThresholdC).toBe(28);
    expect(sanitized.windThresholdKmh).toBe(75);

    saveWeatherAlertPrefs({ frostThresholdC: 6, frostSeasonNote: 'Nov – Mar' });
    expect(loadWeatherAlertPrefs().frostThresholdC).toBe(6);
    expect(loadWeatherAlertPrefs().frostSeasonNote).toBe('Nov – Mar');

    const reset = resetWeatherAlertPrefs();
    expect(reset).toEqual(DEFAULT_WEATHER_ALERT_PREFS);
  });

  it('localizes alert copy and botanist prompts across all supported VerdeScan locales', () => {
    const freezeReport = makeReport({
      locationName: 'Kumasi Belt',
      temperature: 1,
      feelsLike: 0,
    });
    const locales: Locale[] = ['en', 'nl', 'fr', 'es', 'tw', 'ha', 'sw'];

    const titles = new Set<string>();
    for (const loc of locales) {
      const alert = evaluateExtremeWeatherAlert(freezeReport, loc);
      expect(alert).not.toBeNull();
      expect(alert!.title).toContain('Kumasi Belt');
      expect(alert!.severityLabel.length).toBeGreaterThan(2);
      expect(alert!.askBotanistLabel.length).toBeGreaterThan(2);
      expect(alert!.askBotanistPrompt).toContain('Kumasi Belt');
      expect(evaluateSprayWindow(freezeReport, loc).title.length).toBeGreaterThan(2);
      titles.add(alert!.title);
    }
    expect(titles.size).toBe(locales.length);
  });

  it('converts legacy cached WeatherData cleanly for fallback evaluation', () => {
    const converted = fromLegacyWeatherData({
      city: 'Tamale Zone, Ghana',
      temperature: 36,
      humidity: 28,
      windSpeed: 18,
      condition: 'Sunny',
      source: 'preset',
    });
    const alert = evaluateExtremeWeatherAlert(converted, 'en');
    expect(alert?.type).toBe('heatwave');
    expect(alert?.locationShort).toBe('Tamale Zone');
  });
});
