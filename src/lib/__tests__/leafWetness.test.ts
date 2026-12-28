import { describe, it, expect } from 'vitest';
import { computeLeafWetnessRisk } from '../weather';

describe('computeLeafWetnessRisk', () => {
  it('returns low risk in warm, dry, breezy conditions', () => {
    const result = computeLeafWetnessRisk({
      temperature: 26,
      humidity: 38,
      dewPoint: 10,
      windSpeed: 18,
      rainChance: 0,
      rainExpectedMm: 0,
    });
    expect(result.level).toBe('low');
    expect(result.score).toBeLessThan(34);
    expect(result.dewSpreadC).toBe(16);
    expect(result.preventionSteps.length).toBeGreaterThan(0);
  });

  it('returns critical alert with blight & botrytis warnings during saturated cool rain', () => {
    const result = computeLeafWetnessRisk({
      temperature: 18,
      humidity: 94,
      dewPoint: 17,
      windSpeed: 2,
      rainChance: 85,
      rainExpectedMm: 9,
    });
    expect(result.level).toBe('critical');
    expect(result.score).toBeGreaterThanOrEqual(78);
    expect(result.dewSpreadC).toBe(1);
    expect(result.diseasesAtRisk).toContain('Late Blight');
    expect(result.diseasesAtRisk).toContain('Gray Mold (Botrytis)');
    expect(result.estimatedWetHours).toBeGreaterThan(8);
  });

  it('flags powdery mildew when humidity is elevated in mild warm temps', () => {
    const result = computeLeafWetnessRisk({
      temperature: 23,
      humidity: 72,
      dewPoint: 18,
      windSpeed: 6,
      rainChance: 25,
      rainExpectedMm: 0,
    });
    expect(result.level === 'moderate' || result.level === 'high').toBe(true);
    expect(result.diseasesAtRisk).toContain('Powdery Mildew');
  });
});
