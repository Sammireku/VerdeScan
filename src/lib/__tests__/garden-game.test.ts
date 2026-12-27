import { describe, expect, it } from 'vitest';
import {
  advanceDay,
  createInitialGameState,
  fertilizePlot,
  getLevelInfo,
  harvestPlot,
  mulchPlot,
  plantSeed,
  prepPlot,
  transplantPlot,
  unlockPlot,
  waterPlot,
} from '../garden-game';

describe('garden-game engine', () => {
  it('starts with 3 unlocked plots, 1 live tomato seedling, and First Sprout badge', () => {
    const state = createInitialGameState();
    expect(state.plots.filter((p) => p.unlocked)).toHaveLength(3);
    expect(state.plots[0].cropId).toBe('tomatoes');
    expect(state.plots[0].stage).toBe('seedling');
    expect(state.unlockedBadgeIds).toContain('first_seed');
  });

  it('plants a seed on an empty plot and deducts seed cost', () => {
    const initial = createInitialGameState();
    const res = plantSeed(initial, 1, 'strawberries');
    expect(res.ok).toBe(true);
    expect(res.state.plots[1].cropId).toBe('strawberries');
    expect(res.state.plots[1].stage).toBe('seed');
    expect(res.state.coins).toBe(initial.coins - 12);
    expect(res.state.stats.seedsPlanted).toBe(2);
  });

  it('rejects planting locked higher-level crops', () => {
    const initial = createInitialGameState();
    const res = plantSeed(initial, 1, 'orchids');
    expect(res.ok).toBe(false);
    expect(res.state.plots[1].cropId).toBeNull();
  });

  it('rewards ideal transplanting with extra XP and yield bonus', () => {
    const initial = createInitialGameState();
    const ideal = transplantPlot(initial, 0, true);
    const rushed = transplantPlot(initial, 0, false);
    expect(ideal.ok).toBe(true);
    expect(ideal.state.plots[0].transplanted).toBe(true);
    expect(ideal.state.plots[0].yieldBonusPct).toBe(20);
    expect(ideal.xpDelta).toBeGreaterThan(rushed.xpDelta);
    expect(ideal.state.stats.idealTransplants).toBe(1);
  });

  it('supports organic fertilizing, mulching, prep rule, and watering', () => {
    let s = createInitialGameState();
    const f = fertilizePlot(s, 0, 'compost');
    expect(f.ok).toBe(true);
    s = f.state;
    expect(s.stats.fertilizersUsed).toBe(1);
    expect(s.plots[0].nutrients).toBeGreaterThan(64);

    const m = mulchPlot(s, 0, 'straw');
    expect(m.ok).toBe(true);
    s = m.state;
    expect(s.plots[0].mulch).toBe('straw');

    const p = prepPlot(s, 0);
    expect(p.ok).toBe(true);
    s = p.state;
    expect(s.plots[0].prepDone).toBe(true);

    const w = waterPlot(s, 0);
    expect(w.ok).toBe(true);
    expect(w.state.plots[0].moisture).toBeGreaterThan(62);
  });

  it('grows a transplanted crop to harvest and unlocks First Harvest badge', () => {
    let s = createInitialGameState();
    s = transplantPlot(s, 0, true).state;
    s = fertilizePlot(s, 0, 'bone_meal').state;
    s = mulchPlot(s, 0, 'straw').state;

    for (let i = 0; i < 6; i++) {
      s = waterPlot(s, 0).state;
      s = advanceDay(s).state;
    }

    expect(s.plots[0].stage).toBe('harvest');
    const harvested = harvestPlot(s, 0);
    expect(harvested.ok).toBe(true);
    expect(harvested.state.plots[0].cropId).toBeNull();
    expect(harvested.state.stats.cropsHarvested).toBe(1);
    expect(harvested.newBadges.map((b) => b.id)).toContain('first_harvest');
  });

  it('unlocks extra plots when player has enough coins', () => {
    const s = createInitialGameState();
    const res = unlockPlot(s, 3);
    expect(res.ok).toBe(true);
    expect(res.state.plots[3].unlocked).toBe(true);
    expect(res.state.coins).toBe(s.coins - 45);
  });

  it('computes gardener levels accurately across XP thresholds', () => {
    expect(getLevelInfo(0).level).toBe(1);
    expect(getLevelInfo(100).level).toBe(2);
    expect(getLevelInfo(650).level).toBe(5);
  });
});
