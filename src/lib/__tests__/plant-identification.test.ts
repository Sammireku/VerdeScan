// T-085: Plant Species & Growth Stage Identification Tests
import { describe, expect, it } from 'vitest';
import {
  CURATED_PLANT_IDENTIFICATIONS,
  getOfflinePlantIdentification,
  identifyPlantSpecies,
} from '../plant-identification';
import { PlantIdentificationResultSchema, type PlantLifeStage } from '@verdescan/shared';

describe('Plant Species & Growth Stage Identification Engine', () => {
  it('contains comprehensive botanical profiles spanning seedling to mature stages for all core crops', () => {
    expect(CURATED_PLANT_IDENTIFICATIONS.length).toBeGreaterThanOrEqual(6);

    const stages: PlantLifeStage[] = ['seedling', 'vegetative', 'flowering', 'fruiting', 'mature'];

    for (const crop of CURATED_PLANT_IDENTIFICATIONS) {
      expect(crop.commonName).toBeDefined();
      expect(crop.scientificName).toBeDefined();
      expect(crop.family).toBeDefined();

      for (const st of stages) {
        const stageProfile = crop.stages[st];
        expect(stageProfile).toBeDefined();
        expect(stageProfile.stageDescription.length).toBeGreaterThan(10);
        expect(stageProfile.botanicalFeatures.length).toBeGreaterThanOrEqual(3);
        expect(stageProfile.careRecommendations.sunlight).toBeDefined();
        expect(stageProfile.careRecommendations.watering).toBeDefined();
        expect(stageProfile.careRecommendations.soilAndNutrition).toBeDefined();
        expect(stageProfile.careRecommendations.stageWatchouts).toBeDefined();
      }
    }
  });

  it('correctly identifies a tomato seedling with cotyledons and sets isSeedling=true', () => {
    const result = getOfflinePlantIdentification({
      notes: 'Tomato seedling with cotyledons and first true leaf',
      stageHint: 'seedling',
    });

    const parsed = PlantIdentificationResultSchema.safeParse(result);
    expect(parsed.success).toBe(true);

    expect(result.commonName).toBe('Tomato');
    expect(result.scientificName).toBe('Solanum lycopersicum');
    expect(result.growthStage).toBe('seedling');
    expect(result.isSeedling).toBe(true);
    expect(result.botanicalFeatures.some((f) => f.toLowerCase().includes('cotyledon'))).toBe(true);
    expect(result.careRecommendations.stageWatchouts.toLowerCase()).toContain('damping-off');
  });

  it('correctly identifies a pepper plant in the flowering stage', () => {
    const result = getOfflinePlantIdentification({
      notes: 'Pepper bush with small white star flowers nodding at branch forks',
      plantPart: 'flower',
      stageHint: 'flowering',
    });

    expect(result.commonName).toContain('Pepper');
    expect(result.scientificName).toBe('Capsicum annuum');
    expect(result.growthStage).toBe('flowering');
    expect(result.isSeedling).toBe(false);
    expect(result.botanicalFeatures.some((f) => f.toLowerCase().includes('flower') || f.toLowerCase().includes('petal'))).toBe(true);
  });

  it('correctly identifies maize (sweet corn) in the tasseling & silking flowering stage', () => {
    const result = getOfflinePlantIdentification({
      notes: 'Maize plant with golden tassel and moist green ear silks',
      stageHint: 'flowering',
    });

    expect(result.commonName).toContain('Maize');
    expect(result.scientificName).toBe('Zea mays');
    expect(result.growthStage).toBe('flowering');
    expect(result.careRecommendations.watering.toLowerCase()).toContain('critical');
  });

  it('correctly identifies mature harvest-ready cabbage with a dense spherical head', () => {
    const result = getOfflinePlantIdentification({
      notes: 'Firm, heavy mature cabbage head ready to harvest',
      stageHint: 'mature',
    });

    expect(result.commonName).toBe('Cabbage');
    expect(result.scientificName).toBe('Brassica oleracea var. capitata');
    expect(result.growthStage).toBe('mature');
    expect(result.botanicalFeatures.some((f) => f.toLowerCase().includes('head'))).toBe(true);
  });

  it('correctly identifies cassava with swollen storage tubers', () => {
    const result = getOfflinePlantIdentification({
      notes: 'Cassava plant with 7-lobed palmate leaves and root tubers',
      stageHint: 'mature',
    });

    expect(result.commonName).toContain('Cassava');
    expect(result.scientificName).toBe('Manihot esculenta');
    expect(result.family).toContain('Euphorbiaceae');
    expect(result.growthStage).toBe('mature');
  });

  it('correctly identifies Monstera Deliciosa with fenestrated leaves and aerial roots', () => {
    const result = getOfflinePlantIdentification({
      notes: 'Indoor Monstera plant with giant split leaves and holes',
      stageHint: 'mature',
    });

    expect(result.commonName).toContain('Monstera');
    expect(result.scientificName).toBe('Monstera deliciosa');
    expect(result.family).toContain('Araceae');
    expect(result.botanicalFeatures.some((f) => f.toLowerCase().includes('fenestration') || f.toLowerCase().includes('split'))).toBe(true);
  });

  it('runs identifyPlantSpecies with offline fallback seamlessly when forceMock is specified', async () => {
    const result = await identifyPlantSpecies({
      notes: 'Baby pepper sprout',
      stageHint: 'seedling',
      forceMock: true,
    });

    expect(result.growthStage).toBe('seedling');
    expect(result.isSeedling).toBe(true);
    expect(result.confidence).toBeGreaterThan(0.9);
  });
});
