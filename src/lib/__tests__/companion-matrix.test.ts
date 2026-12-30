import { describe, it, expect } from 'vitest';
import {
  getCompanionProfile,
  getCompatibility,
  getGardenCompanionMatrix,
  buildSeasonalRotationPlan,
} from '@verdescan/kb';
import {
  getDefaultWeatherReport,
  buildHourlyTimeline,
  computeLeafWetnessRisk,
  personalizeWeatherRiskForCrops,
} from '../weather';

describe('companion planting matrix & rotation planner', () => {
  it('resolves aliases and variety names accurately', () => {
    expect(getCompanionProfile('Cherry Tomato')?.id).toBe('tomato');
    expect(getCompanionProfile('Sweet Basil')?.id).toBe('basil');
    expect(getCompanionProfile('Maize (Corn)')?.id).toBe('maize');
  });

  it('identifies pest-deterring good pairings and family conflicts', () => {
    const good = getCompatibility('tomato', 'basil');
    expect(good?.relation).toBe('good');
    expect(good?.pestsDeterred.length).toBeGreaterThan(0);

    const avoid = getCompatibility('tomato', 'potato');
    expect(avoid?.relation).toBe('avoid');
    expect(avoid?.reason.toLowerCase()).toContain('blight');
  });

  it('computes garden-wide conflicts and recommends unplanted companions', () => {
    const result = getGardenCompanionMatrix(['tomato', 'potato', 'pepper']);
    expect(result.avoidPairs.some((p) => p.cropA === 'tomato' || p.cropB === 'tomato')).toBe(true);
    expect(result.recommendedAdditions.length).toBeGreaterThan(0);
    expect(
      result.recommendedAdditions.some((r) => ['basil', 'marigold', 'onion', 'garlic'].includes(r.profile.id))
    ).toBe(true);
  });

  it('generates seasonal crop rotation suggestions based on nutrient role', () => {
    const plan = buildSeasonalRotationPlan(['tomato', 'beans']);
    const tomatoPlan = plan.find((p) => p.currentCrop.id === 'tomato');
    expect(tomatoPlan?.nextCrops.some((c) => c.id === 'beans')).toBe(true);
    expect(tomatoPlan?.reason.toLowerCase()).toContain('heavy-feeding');
  });
});

describe('hourly wetness timeline and crop-personalized weather alerts', () => {
  it('builds a 24-hour rain & leaf-wetness timeline even offline', () => {
    const weather = getDefaultWeatherReport();
    const timeline = buildHourlyTimeline(weather);
    expect(timeline.length).toBe(24);
    expect(timeline[0].hourLabel).toBe('Now');
    expect(timeline.every((p) => p.wetnessScore >= 0 && p.wetnessScore <= 100)).toBe(true);
  });

  it('personalizes frost and fungal disease risk for planted garden crops', () => {
    const weather = getDefaultWeatherReport();
    weather.humidity = 88;
    weather.dewPoint = weather.temperature - 1;
    weather.rainChance = 70;
    const risk = computeLeafWetnessRisk(weather);
    const alerts = personalizeWeatherRiskForCrops(risk, weather, [
      {
        id: 'p-1',
        cropId: 'tomato',
        nickname: 'Balcony Tomato',
        location: 'container',
        sunExposure: 'full',
        createdAt: new Date().toISOString(),
      },
    ]);
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts[0].cropId).toBe('tomato');
  });
});
