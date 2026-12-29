import { describe, it, expect } from 'vitest';
import {
  degreesToCompass,
  classifyWeatherCode,
  classifyUvIndex,
  computeDewPoint,
  getDefaultWeatherReport,
  generateFarmRecommendations,
  deriveForecastSceneState,
} from '../weather';

describe('Weather & Farm Recommendations Service', () => {
  it('converts wind direction degrees to 8-point compass strings', () => {
    expect(degreesToCompass(0)).toBe('N');
    expect(degreesToCompass(45)).toBe('NE');
    expect(degreesToCompass(225)).toBe('SW');
    expect(degreesToCompass(350)).toBe('N');
  });

  it('classifies WMO weather codes accurately', () => {
    expect(classifyWeatherCode(0, 10)).toEqual({ condition: 'Sunny', sceneMode: 'sunny' });
    expect(classifyWeatherCode(2, 10)).toEqual({ condition: 'Partly Cloudy', sceneMode: 'cloudy' });
    expect(classifyWeatherCode(61, 10)).toEqual({ condition: 'Light Rain', sceneMode: 'rain' });
    expect(classifyWeatherCode(0, 28)).toEqual({ condition: 'Breezy', sceneMode: 'windy' });
  });

  it('computes UV classifications and dew point cleanly', () => {
    expect(classifyUvIndex(2)).toBe('Low');
    expect(classifyUvIndex(5)).toBe('Moderate');
    expect(classifyUvIndex(7)).toBe('High');
    expect(classifyUvIndex(11)).toBe('Extreme');
    expect(computeDewPoint(28, 70)).toBe(22);
  });

  it('generates morning watering and rain-skip farm recommendations from forecast', () => {
    const report = getDefaultWeatherReport();
    const recs = generateFarmRecommendations(report, 62);
    expect(recs.some((r) => r.actionType === 'schedule_irrigation')).toBe(true);
    expect(recs.some((r) => r.actionType === 'skip_irrigation')).toBe(true);
  });

  it('derives forecast animation states including rain days and post-rain rainbows', () => {
    const report = getDefaultWeatherReport();
    const live = deriveForecastSceneState(report, null);
    expect(live.sceneMode).toBe('sunny');
    expect(live.label).toBe('Live now');

    const rainDay = deriveForecastSceneState(report, 2);
    expect(rainDay.sceneMode).toBe('rain');
    expect(rainDay.rainMm).toBeGreaterThan(5);

    const clearingDay = deriveForecastSceneState(report, 4);
    expect(clearingDay.isRainbowAfterRain).toBe(true);
    expect(clearingDay.sceneMode).toBe('rainbow');
  });
});
