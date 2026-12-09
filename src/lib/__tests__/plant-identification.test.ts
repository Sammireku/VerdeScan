// T-085: Plant Species & Growth Stage Identification Tests
import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import {
  CURATED_PLANT_IDENTIFICATIONS,
  getOfflinePlantIdentification,
  identifyPlantSpecies,
  getCloseMatchCandidates,
  applySelectedCandidate,
} from '../plant-identification';
import {
  saveRecentIdentification,
  getRecentIdentificationsSync,
  clearRecentIdentifications,
} from '../recent-identifications';
import {
  handlePlantIdentifyRequest,
  handlePlantSearchRequest,
} from '../../server/plant-identify-handler';
import { PlantIdentificationResultSchema, type PlantLifeStage } from '@verdescan/shared';

describe('Plant Species & Growth Stage Identification Engine', () => {
  beforeEach(async () => {
    if (typeof localStorage !== 'undefined') {
      localStorage.clear();
    }
    await clearRecentIdentifications();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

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

  it('filters close matches to >= 60% sorted descending and falls back cleanly when scores are lower', () => {
    const base = getOfflinePlantIdentification({ notes: 'Tomato leaf', stageHint: 'vegetative' });
    const withLookalikes = {
      ...base,
      confidence: 0.72,
      closeMatches: [
        { commonName: 'Tomato', scientificName: 'Solanum lycopersicum', confidence: 0.72 },
        { commonName: 'Currant Tomato', scientificName: 'Solanum pimpinellifolium', confidence: 0.64 },
        { commonName: 'Wild Nightshade', scientificName: 'Solanum nigrum', confidence: 0.60 },
        { commonName: 'Bell Pepper', scientificName: 'Capsicum annuum', confidence: 0.32 },
      ],
    };

    const filtered = getCloseMatchCandidates(withLookalikes, 0.6);
    expect(filtered.map((c) => c.scientificName)).toEqual([
      'Solanum lycopersicum',
      'Solanum pimpinellifolium',
      'Solanum nigrum',
    ]);

    const lowConfidenceOnly = {
      ...base,
      commonName: 'Low Match 1',
      scientificName: 'Species one',
      confidence: 0.42,
      closeMatches: [
        { commonName: 'Low Match 1', scientificName: 'Species one', confidence: 0.42 },
        { commonName: 'Low Match 2', scientificName: 'Species two', confidence: 0.35 },
      ],
      alternativeMatches: [],
    };
    const fallback = getCloseMatchCandidates(lowConfidenceOnly, 0.6);
    expect(fallback.length).toBe(2);
    expect(fallback[0].confidence).toBe(0.42);
  });

  it('applies user-selected close match candidate and enriches curated growing tips', () => {
    const base = getOfflinePlantIdentification({ notes: 'Leaf scan', stageHint: 'flowering' });
    const enriched = applySelectedCandidate(base, {
      commonName: 'Pepper / Chili',
      scientificName: 'Capsicum annuum',
      confidence: 0.67,
      suggestedCropId: 'pepper',
    });

    expect(enriched.commonName).toBe('Pepper / Chili');
    expect(enriched.scientificName).toBe('Capsicum annuum');
    expect(enriched.confidence).toBe(0.67);
    expect(enriched.suggestedCropId).toBe('pepper');
    expect(enriched.careRecommendations.soilAndNutrition.toLowerCase()).toContain('phosphorus');
  });

  it('saves and retrieves recently identified plants with camera thumbnails', async () => {
    const identified = getOfflinePlantIdentification({ notes: 'Monstera', stageHint: 'mature' });
    const saved = await saveRecentIdentification(identified, 'data:image/jpeg;base64,/9j/4AAQ');

    expect(saved.commonName).toBe(identified.commonName);
    expect(saved.thumbnailUrl).toContain('data:image/jpeg');

    const recent = getRecentIdentificationsSync();
    expect(recent.length).toBe(1);
    expect(recent[0].scientificName).toBe('Monstera deliciosa');
  });

  it('maps FloraAPI global search schema fields cleanly via handlePlantSearchRequest', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          results: [
            {
              id: 1336,
              scientific_name: 'Solanum lycopersicum',
              common_names: ['Garden Tomato'],
              family_name: 'Solanaceae',
              genus_name: 'Solanum',
              preferred_image_url: 'https://example.org/tomato.jpg',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );

    const searchResult = await handlePlantSearchRequest('tomato');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(searchResult.source).toBe('floraapi');
    expect(searchResult.results).toHaveLength(1);
    expect(searchResult.results[0]).toMatchObject({
      commonName: 'Garden Tomato',
      scientificName: 'Solanum lycopersicum',
      family: 'Solanaceae',
      genus: 'Solanum',
      referenceImageUrl: 'https://example.org/tomato.jpg',
      source: 'floraapi',
    });
  });

  it('retries Pl@ntNet with organs=auto and enriches with FloraAPI metadata', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('Bad organ', { status: 400 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: [
              {
                score: 0.87,
                species: {
                  scientificNameWithoutAuthor: 'Solanum lycopersicum',
                  commonNames: ['Tomato'],
                  family: { scientificName: 'Solanaceae' },
                  genus: { scientificName: 'Solanum' },
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            results: [
              {
                family_name: 'Solanaceae',
                genus_name: 'Solanum',
                nativity: 'Introduced',
                preferred_image_url: 'https://example.org/flora-tomato.jpg',
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

    const outcome = await handlePlantIdentifyRequest({
      base64: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/',
      plantPart: 'leaf',
      stageHint: 'flowering',
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(outcome.source).toBe('plantnet');
    expect(outcome.result.commonName).toBe('Tomato');
    expect(outcome.result.referenceImageUrl).toBe('https://example.org/flora-tomato.jpg');
    expect(outcome.result.botanicalFeatures.some((f) => f.includes('Introduced'))).toBe(true);
  });
});
