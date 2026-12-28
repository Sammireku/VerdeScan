// Cozy Garden Game Engine: crops, lifecycle, transplanting, organic fertilizers, weather & badges
import type { LessonId } from './planting-lessons';

export type CropStage =
  | 'empty'
  | 'seed'
  | 'sprout'
  | 'seedling'
  | 'growing'
  | 'flowering'
  | 'harvest';

export type OrganicFertilizerId = 'compost' | 'worm_castings' | 'kelp_meal' | 'bone_meal';
export type MulchId = 'none' | 'straw' | 'bark' | 'grit';
export type WeatherType = 'sunny' | 'cloudy' | 'rainy' | 'heatwave' | 'breezy';
export type BadgeTier = 'bronze' | 'silver' | 'gold';

export interface CropDefinition {
  id: LessonId;
  name: string;
  shortName: string;
  tintBg: string;
  accentColor: string;
  seedCost: number;
  sellValue: number;
  xpOnHarvest: number;
  unlockLevel: number;
  growthPerDay: number;
  idealMulch: Exclude<MulchId, 'none'>;
  waterDrainPerDay: number;
  transplantPrompt: string;
  transplantCorrect: string;
  transplantWrong: string;
  prepActionLabel: string;
  prepSuccessNote: string;
  idealMediumLabel: string;
  idealPotLabel: string;
}

export interface OrganicFertilizer {
  id: OrganicFertilizerId;
  name: string;
  cost: number;
  nutrientBoost: number;
  growthBonus: number;
  healthBoost: number;
  yieldBonus: number;
  note: string;
  color: string;
}

export interface PlotState {
  index: number;
  unlocked: boolean;
  unlockCost: number;
  cropId: LessonId | null;
  stage: CropStage;
  /** 0..100 overall growth toward harvest */
  growth: number;
  /** 0..100 soil moisture */
  moisture: number;
  /** 0..100 soil nutrients */
  nutrients: number;
  /** 0..100 plant vitality */
  health: number;
  transplanted: boolean;
  transplantQuality: 'none' | 'ideal' | 'rushed';
  prepDone: boolean;
  mulch: MulchId;
  fertilizerCount: number;
  daysPlanted: number;
  wateredToday: boolean;
  fertilizedToday: boolean;
  yieldBonusPct: number;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  tier: BadgeTier;
  category: 'planting' | 'care' | 'mastery' | 'collection';
  goal: number;
  getValue: (stats: GardenStats, state: GardenGameState) => number;
}

export interface GardenStats {
  seedsPlanted: number;
  cropsHarvested: number;
  timesWatered: number;
  perfectWaterings: number;
  overwaterCount: number;
  transplantsDone: number;
  idealTransplants: number;
  fertilizersUsed: number;
  mulchesApplied: number;
  prepsCompleted: number;
  uniqueCropsHarvested: LessonId[];
  harvestsByCrop: Partial<Record<LessonId, number>>;
}

export interface GardenGameState {
  version: 1;
  day: number;
  weather: WeatherType;
  coins: number;
  xp: number;
  plots: PlotState[];
  stats: GardenStats;
  unlockedBadgeIds: string[];
  totalXpEarnedToday: number;
  lastActionNote: string;
}

export interface ActionOutcome {
  state: GardenGameState;
  ok: boolean;
  message: string;
  xpDelta: number;
  coinsDelta: number;
  newBadges: BadgeDefinition[];
  leveledUp: boolean;
  newLevel: number;
}

export const GARDEN_GAME_STORAGE_KEY = 'verdescan_garden_game_v1';

export const CROP_DEFS: Record<LessonId, CropDefinition> = {
  tomatoes: {
    id: 'tomatoes',
    name: 'Cherry Tomatoes',
    shortName: 'Tomato',
    tintBg: '#FBE8E2',
    accentColor: '#C94A29',
    seedCost: 10,
    sellValue: 32,
    xpOnHarvest: 45,
    unlockLevel: 1,
    growthPerDay: 20,
    idealMulch: 'straw',
    waterDrainPerDay: 18,
    transplantPrompt: 'Time to transplant! How deep should your tomato seedling go?',
    transplantCorrect: 'Strip lower leaves & bury stem deep in airy potting mix',
    transplantWrong: 'Drop it shallow with lower leaves still buried',
    prepActionLabel: 'Strip lower leaves',
    prepSuccessNote: 'Bare lower stem grows extra roots underground.',
    idealMediumLabel: 'Airy potting mix',
    idealPotLabel: 'Terracotta pot',
  },
  strawberries: {
    id: 'strawberries',
    name: 'Strawberries',
    shortName: 'Strawberry',
    tintBg: '#FDE8EC',
    accentColor: '#C83757',
    seedCost: 12,
    sellValue: 36,
    xpOnHarvest: 50,
    unlockLevel: 1,
    growthPerDay: 19,
    idealMulch: 'straw',
    waterDrainPerDay: 17,
    transplantPrompt: 'Moving to a wide pot! Where should the crown sit?',
    transplantCorrect: 'Level right at the soil surface over a small mound',
    transplantWrong: 'Buried 3 cm deep to hold it steady',
    prepActionLabel: 'Build root mound',
    prepSuccessNote: 'Roots fan downward with the crown breathing cleanly.',
    idealMediumLabel: 'Rich potting mix',
    idealPotLabel: 'Wide shallow pot',
  },
  lavender: {
    id: 'lavender',
    name: 'English Lavender',
    shortName: 'Lavender',
    tintBg: '#EFE8FA',
    accentColor: '#6D4BA8',
    seedCost: 16,
    sellValue: 48,
    xpOnHarvest: 60,
    unlockLevel: 2,
    growthPerDay: 17,
    idealMulch: 'grit',
    waterDrainPerDay: 10,
    transplantPrompt: 'Potting up lavender! What mix stops winter rot?',
    transplantCorrect: '2:1 compost with grit, planted 2 cm proud',
    transplantWrong: 'Heavy damp garden soil packed low in the pot',
    prepActionLabel: 'Raise on pot feet',
    prepSuccessNote: 'Drainage feet keep the woody crown dry.',
    idealMediumLabel: '2:1 mix + grit',
    idealPotLabel: 'Clay pot on feet',
  },
  succulents: {
    id: 'succulents',
    name: 'Jade Rosette',
    shortName: 'Succulent',
    tintBg: '#E6F2E8',
    accentColor: '#3C7A52',
    seedCost: 14,
    sellValue: 44,
    xpOnHarvest: 55,
    unlockLevel: 2,
    growthPerDay: 16,
    idealMulch: 'grit',
    waterDrainPerDay: 8,
    transplantPrompt: 'Transplanting rooted leaf! How should it sit in cactus grit?',
    transplantCorrect: 'Shallow tray with grit, roots lightly tucked',
    transplantWrong: 'Deep wet soil with leaves pressed underneath',
    prepActionLabel: 'Callus leaf base',
    prepSuccessNote: 'Sealed end prevents rot before rooting.',
    idealMediumLabel: 'Cactus + grit mix',
    idealPotLabel: 'Shallow tray',
  },
  avocado: {
    id: 'avocado',
    name: 'Avocado Sprout',
    shortName: 'Avocado',
    tintBg: '#EAF1DE',
    accentColor: '#5B7D2B',
    seedCost: 22,
    sellValue: 70,
    xpOnHarvest: 80,
    unlockLevel: 3,
    growthPerDay: 15,
    idealMulch: 'bark',
    waterDrainPerDay: 14,
    transplantPrompt: 'Your avocado has roots! How do you pot it up?',
    transplantCorrect: 'Half-exposed pit in airy potting mix, drained pot',
    transplantWrong: 'Submerge the whole pit below soggy compost',
    prepActionLabel: 'Pinch main stem',
    prepSuccessNote: 'Encourages lush side branches.',
    idealMediumLabel: 'Airy potting mix',
    idealPotLabel: 'Deep drained pot',
  },
  orchids: {
    id: 'orchids',
    name: 'Moth Orchid',
    shortName: 'Orchid',
    tintBg: '#F6E8F6',
    accentColor: '#A1468E',
    seedCost: 26,
    sellValue: 86,
    xpOnHarvest: 95,
    unlockLevel: 3,
    growthPerDay: 14,
    idealMulch: 'bark',
    waterDrainPerDay: 11,
    transplantPrompt: 'Repotting your orchid! What vessel & medium keep roots breathing?',
    transplantCorrect: 'Clear slotted pot with chunky orchid bark',
    transplantWrong: 'Sealed ceramic pot filled with potting soil',
    prepActionLabel: 'Trim dead roots',
    prepSuccessNote: 'Firm green & silver roots breathe freely.',
    idealMediumLabel: 'Chunky orchid bark',
    idealPotLabel: 'Clear slotted pot',
  },
  peppers: {
    id: 'peppers',
    name: 'Sweet Peppers',
    shortName: 'Pepper',
    tintBg: '#FDF1E7',
    accentColor: '#C2591A',
    seedCost: 14,
    sellValue: 42,
    xpOnHarvest: 54,
    unlockLevel: 1,
    growthPerDay: 18,
    idealMulch: 'straw',
    waterDrainPerDay: 16,
    transplantPrompt: 'Transplanting peppers! How deep should the stem sit?',
    transplantCorrect: 'Flush with the old soil line in warm, drained potting mix',
    transplantWrong: 'Bury the stem 8 cm deep like a tomato seedling',
    prepActionLabel: 'Pinch crown bud',
    prepSuccessNote: 'First fork pinched — plant branches into a heavier bush.',
    idealMediumLabel: 'Warm potting mix',
    idealPotLabel: '20–25 cm clay pot',
  },
  basil: {
    id: 'basil',
    name: 'Sweet Basil',
    shortName: 'Basil',
    tintBg: '#EBF5EC',
    accentColor: '#2E7D32',
    seedCost: 8,
    sellValue: 26,
    xpOnHarvest: 38,
    unlockLevel: 1,
    growthPerDay: 24,
    idealMulch: 'straw',
    waterDrainPerDay: 19,
    transplantPrompt: 'Potting up supermarket basil! What keeps it bushy?',
    transplantCorrect: 'Divide crowded stems and pinch above a leaf-node pair',
    transplantWrong: 'Keep crammed together and pluck single bottom leaves',
    prepActionLabel: 'Pinch above node',
    prepSuccessNote: 'Two fresh side shoots surge from the pinched node.',
    idealMediumLabel: 'Humus-rich mix',
    idealPotLabel: 'Wide clay pot',
  },
  carrots: {
    id: 'carrots',
    name: 'Nantes Carrots',
    shortName: 'Carrot',
    tintBg: '#FDF2E9',
    accentColor: '#D96B1C',
    seedCost: 10,
    sellValue: 30,
    xpOnHarvest: 42,
    unlockLevel: 1,
    growthPerDay: 19,
    idealMulch: 'straw',
    waterDrainPerDay: 15,
    transplantPrompt: 'Carrots are sprouting thickly! What is the right move?',
    transplantCorrect: 'Leave in deep stone-free mix and snip extras 4–5 cm apart',
    transplantWrong: 'Pull seedlings up and transplant them into fresh trays',
    prepActionLabel: 'Thin sprouts',
    prepSuccessNote: 'Spaced taproots swell straight without forking.',
    idealMediumLabel: 'Sifted fine mix',
    idealPotLabel: 'Deep 30 cm pot',
  },
  seed_starting: {
    id: 'seed_starting',
    name: 'Heritage Seed Tray',
    shortName: 'Seeds',
    tintBg: '#EEF5E8',
    accentColor: '#4E7C2E',
    seedCost: 6,
    sellValue: 22,
    xpOnHarvest: 34,
    unlockLevel: 1,
    growthPerDay: 26,
    idealMulch: 'straw',
    waterDrainPerDay: 18,
    transplantPrompt: 'Seedlings show true leaves! How do you lift them safely?',
    transplantCorrect: 'Hold gently by a seed leaf so you never bruise the stem',
    transplantWrong: 'Tug firmly by the tender main stem straight upward',
    prepActionLabel: 'Remove dome',
    prepSuccessNote: 'Airflow stops damping-off fungus after sprouting.',
    idealMediumLabel: 'Fine sterile mix',
    idealPotLabel: 'Seed cell tray',
  },
  propagating: {
    id: 'propagating',
    name: 'Herb Cuttings',
    shortName: 'Cuttings',
    tintBg: '#E8F5F1',
    accentColor: '#1F7A68',
    seedCost: 7,
    sellValue: 28,
    xpOnHarvest: 40,
    unlockLevel: 1,
    growthPerDay: 22,
    idealMulch: 'bark',
    waterDrainPerDay: 14,
    transplantPrompt: 'Preparing stem cuttings for rooting! Where do roots emerge?',
    transplantCorrect: 'Slice cleanly 5 mm below a leaf node and strip low leaves',
    transplantWrong: 'Cut halfway between nodes with bottom leaves submerged',
    prepActionLabel: 'Strip low leaves',
    prepSuccessNote: 'Clean submerged node stays rot-free while rooting.',
    idealMediumLabel: 'Fresh water / perlite',
    idealPotLabel: 'Clear glass jar',
  },
  grafting: {
    id: 'grafting',
    name: 'Grafted Sapling',
    shortName: 'Graft',
    tintBg: '#F6EDE6',
    accentColor: '#8C5228',
    seedCost: 24,
    sellValue: 78,
    xpOnHarvest: 88,
    unlockLevel: 2,
    growthPerDay: 16,
    idealMulch: 'bark',
    waterDrainPerDay: 13,
    transplantPrompt: 'Joining scion to rootstock! What makes a graft fuse successfully?',
    transplantCorrect: 'Flush cambium-to-cambium contact wrapped snugly in tape',
    transplantWrong: 'Center mismatched stems loosely with open air gaps',
    prepActionLabel: 'Wrap graft union',
    prepSuccessNote: 'Cambium rings knit solidly in humid warm shade.',
    idealMediumLabel: 'Balanced potting mix',
    idealPotLabel: 'Terracotta pot',
  },
};

export const CROP_ORDER: LessonId[] = [
  'tomatoes',
  'strawberries',
  'peppers',
  'basil',
  'carrots',
  'seed_starting',
  'propagating',
  'grafting',
  'lavender',
  'succulents',
  'avocado',
  'orchids',
];

export const ORGANIC_FERTILIZERS: OrganicFertilizer[] = [
  {
    id: 'compost',
    name: 'Compost',
    cost: 6,
    nutrientBoost: 30,
    growthBonus: 8,
    healthBoost: 6,
    yieldBonus: 8,
    note: 'Rich organic humus that feeds soil life steadily.',
    color: '#6E4F33',
  },
  {
    id: 'worm_castings',
    name: 'Worm Castings',
    cost: 10,
    nutrientBoost: 38,
    growthBonus: 11,
    healthBoost: 12,
    yieldBonus: 12,
    note: 'Gentle slow-release nutrition ideal for young seedlings.',
    color: '#4A392B',
  },
  {
    id: 'kelp_meal',
    name: 'Kelp Meal',
    cost: 12,
    nutrientBoost: 28,
    growthBonus: 13,
    healthBoost: 15,
    yieldBonus: 14,
    note: 'Organic seaweed minerals for resilient roots and stems.',
    color: '#3F6A4A',
  },
  {
    id: 'bone_meal',
    name: 'Bone Meal',
    cost: 14,
    nutrientBoost: 34,
    growthBonus: 9,
    healthBoost: 8,
    yieldBonus: 24,
    note: 'Organic phosphorus boost for stronger blooms & harvests.',
    color: '#C7B89C',
  },
];

export const MULCH_INFO: Record<
  Exclude<MulchId, 'none'>,
  { name: string; cost: number; drainMultiplier: number; note: string; swatch: string }
> = {
  straw: {
    name: 'Straw',
    cost: 5,
    drainMultiplier: 0.58,
    note: 'Locks in moisture & keeps fruit off wet soil.',
    swatch: '#D8B968',
  },
  grit: {
    name: 'Fine Grit',
    cost: 6,
    drainMultiplier: 0.72,
    note: 'Keeps dry-loving crowns crisp and drains fast.',
    swatch: '#A8A295',
  },
  bark: {
    name: 'Bark Chips',
    cost: 6,
    drainMultiplier: 0.65,
    note: 'Airy mulch that shields roots from midday heat.',
    swatch: '#7B5438',
  },
};

export const WEATHER_META: Record<
  WeatherType,
  { label: string; drainFactor: number; growthFactor: number; tip: string }
> = {
  sunny: {
    label: 'Sunny',
    drainFactor: 1.0,
    growthFactor: 1.15,
    tip: 'Great growth day — keep an eye on soil moisture.',
  },
  cloudy: {
    label: 'Mild',
    drainFactor: 0.78,
    growthFactor: 0.96,
    tip: 'Gentle clouds help young sprouts settle.',
  },
  rainy: {
    label: 'Light Rain',
    drainFactor: 0.0,
    growthFactor: 1.08,
    tip: 'Nature waters every open plot today!',
  },
  heatwave: {
    label: 'Warm & Dry',
    drainFactor: 1.45,
    growthFactor: 1.05,
    tip: 'Mulched plots stay hydrated much longer.',
  },
  breezy: {
    label: 'Breezy',
    drainFactor: 1.15,
    growthFactor: 1.1,
    tip: 'Fresh airflow strengthens stems and keeps roots healthy.',
  },
};

export const LEVEL_THRESHOLDS = [0, 80, 200, 380, 620, 950, 1400];

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  pct: number;
} {
  const titles = [
    'Seedling Starter',
    'Bench Apprentice',
    'Sprout Keeper',
    'Harvest Grower',
    'Master Gardener',
    'Botanical Curator',
    'Greenhouse Legend',
  ];
  let idx = 0;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (xp >= LEVEL_THRESHOLDS[i]) idx = i;
  }
  const floor = LEVEL_THRESHOLDS[idx] ?? 0;
  const ceil = LEVEL_THRESHOLDS[idx + 1] ?? floor + 500;
  const pct =
    idx >= LEVEL_THRESHOLDS.length - 1
      ? 100
      : Math.max(0, Math.min(100, Math.round(((xp - floor) / (ceil - floor)) * 100)));

  return {
    level: idx + 1,
    title: titles[idx] ?? 'Greenhouse Legend',
    currentXp: xp - floor,
    nextLevelXp: ceil - floor,
    pct,
  };
}

export const BADGE_DEFS: BadgeDefinition[] = [
  {
    id: 'first_seed',
    title: 'First Sprout',
    description: 'Plant your very first seed packet.',
    tier: 'bronze',
    category: 'planting',
    goal: 1,
    getValue: (s) => s.seedsPlanted,
  },
  {
    id: 'first_harvest',
    title: 'First Harvest',
    description: 'Bring home your first ripe crop.',
    tier: 'bronze',
    category: 'planting',
    goal: 1,
    getValue: (s) => s.cropsHarvested,
  },
  {
    id: 'steady_hand',
    title: 'Steady Watering',
    description: 'Water crops 10 times with balanced care.',
    tier: 'bronze',
    category: 'care',
    goal: 10,
    getValue: (s) => s.perfectWaterings,
  },
  {
    id: 'transplant_pro',
    title: 'Root Master',
    description: 'Transplant 3 seedlings using ideal technique.',
    tier: 'silver',
    category: 'care',
    goal: 3,
    getValue: (s) => s.idealTransplants,
  },
  {
    id: 'organic_keeper',
    title: 'Compost Keeper',
    description: 'Enrich your soil with organic fertilizers 5 times.',
    tier: 'silver',
    category: 'care',
    goal: 5,
    getValue: (s) => s.fertilizersUsed,
  },
  {
    id: 'mulch_guard',
    title: 'Moisture Guard',
    description: 'Apply mulch to 3 plots to slow evaporation.',
    tier: 'bronze',
    category: 'care',
    goal: 3,
    getValue: (s) => s.mulchesApplied,
  },
  {
    id: 'prep_expert',
    title: 'Tricky-Rule Pro',
    description: 'Complete plant-specific prep on 3 crops.',
    tier: 'silver',
    category: 'mastery',
    goal: 3,
    getValue: (s) => s.prepsCompleted,
  },
  {
    id: 'seasoned_grower',
    title: 'Seasoned Grower',
    description: 'Tend your potting bench through Day 10.',
    tier: 'bronze',
    category: 'mastery',
    goal: 10,
    getValue: (_, st) => st.day,
  },
  {
    id: 'market_basket',
    title: 'Market Basket',
    description: 'Harvest 10 total crops across your garden.',
    tier: 'silver',
    category: 'mastery',
    goal: 10,
    getValue: (s) => s.cropsHarvested,
  },
  {
    id: 'full_bench',
    title: 'Full Bench',
    description: 'Unlock all 6 garden plots.',
    tier: 'silver',
    category: 'collection',
    goal: 6,
    getValue: (_, st) => st.plots.filter((p) => p.unlocked).length,
  },
  {
    id: 'crop_collector',
    title: 'Crop Collector',
    description: `Harvest all ${CROP_ORDER.length} unique plant species.`,
    tier: 'gold',
    category: 'collection',
    goal: CROP_ORDER.length,
    getValue: (s) => s.uniqueCropsHarvested.length,
  },
  {
    id: 'master_gardener',
    title: 'Master Gardener',
    description: 'Reach Gardener Level 5.',
    tier: 'gold',
    category: 'mastery',
    goal: 5,
    getValue: (_, st) => getLevelInfo(st.xp).level,
  },
];

export function stageFromGrowth(growth: number, transplanted: boolean): CropStage {
  if (growth >= 100) return 'harvest';
  if (growth >= 76) return 'flowering';
  if (growth >= 52) return 'growing';
  if (growth >= 28) return transplanted ? 'growing' : 'seedling';
  if (growth >= 12) return 'sprout';
  return 'seed';
}

function makeEmptyPlot(index: number, unlocked: boolean, unlockCost: number): PlotState {
  return {
    index,
    unlocked,
    unlockCost,
    cropId: null,
    stage: 'empty',
    growth: 0,
    moisture: 48,
    nutrients: 55,
    health: 100,
    transplanted: false,
    transplantQuality: 'none',
    prepDone: false,
    mulch: 'none',
    fertilizerCount: 0,
    daysPlanted: 0,
    wateredToday: false,
    fertilizedToday: false,
    yieldBonusPct: 0,
  };
}

export function createInitialGameState(): GardenGameState {
  const plots: PlotState[] = [
    // Start with one thriving tomato sprout so the bench looks alive right away!
    {
      ...makeEmptyPlot(0, true, 0),
      cropId: 'tomatoes',
      stage: 'seedling',
      growth: 32,
      moisture: 62,
      nutrients: 64,
      health: 96,
      daysPlanted: 2,
    },
    makeEmptyPlot(1, true, 0),
    makeEmptyPlot(2, true, 0),
    makeEmptyPlot(3, false, 45),
    makeEmptyPlot(4, false, 85),
    makeEmptyPlot(5, false, 130),
  ];

  return {
    version: 1,
    day: 1,
    weather: 'sunny',
    coins: 65,
    xp: 20,
    plots,
    stats: {
      seedsPlanted: 1,
      cropsHarvested: 0,
      timesWatered: 0,
      perfectWaterings: 0,
      overwaterCount: 0,
      transplantsDone: 0,
      idealTransplants: 0,
      fertilizersUsed: 0,
      mulchesApplied: 0,
      prepsCompleted: 0,
      uniqueCropsHarvested: [],
      harvestsByCrop: {},
    },
    unlockedBadgeIds: ['first_seed'],
    totalXpEarnedToday: 0,
    lastActionNote: 'Your tomato seedling is ready to transplant!',
  };
}

export function loadGardenGameState(): GardenGameState {
  if (typeof window === 'undefined') return createInitialGameState();
  try {
    const raw = window.localStorage.getItem(GARDEN_GAME_STORAGE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GardenGameState>;
    if (!parsed || parsed.version !== 1 || !Array.isArray(parsed.plots)) {
      return createInitialGameState();
    }
    const base = createInitialGameState();
    return {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      plots: parsed.plots.length === 6 ? parsed.plots : base.plots,
      unlockedBadgeIds: Array.isArray(parsed.unlockedBadgeIds)
        ? parsed.unlockedBadgeIds
        : base.unlockedBadgeIds,
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGardenGameState(state: GardenGameState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GARDEN_GAME_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function finalizeOutcome(
  prevState: GardenGameState,
  nextState: GardenGameState,
  message: string,
  xpDelta: number,
  coinsDelta: number,
  ok = true
): ActionOutcome {
  const withRewards: GardenGameState = {
    ...nextState,
    xp: Math.max(0, nextState.xp + xpDelta),
    coins: Math.max(0, nextState.coins + coinsDelta),
    totalXpEarnedToday: nextState.totalXpEarnedToday + Math.max(0, xpDelta),
    lastActionNote: message,
  };

  const prevLevel = getLevelInfo(prevState.xp).level;
  const newLevel = getLevelInfo(withRewards.xp).level;
  const existing = new Set(withRewards.unlockedBadgeIds);
  const newBadges: BadgeDefinition[] = [];

  for (const badge of BADGE_DEFS) {
    if (!existing.has(badge.id) && badge.getValue(withRewards.stats, withRewards) >= badge.goal) {
      newBadges.push(badge);
      existing.add(badge.id);
    }
  }

  const finalState: GardenGameState =
    newBadges.length > 0
      ? {
          ...withRewards,
          unlockedBadgeIds: Array.from(existing),
          coins: withRewards.coins + newBadges.length * 15,
        }
      : withRewards;

  return {
    state: finalState,
    ok,
    message,
    xpDelta,
    coinsDelta: coinsDelta + newBadges.length * 15,
    newBadges,
    leveledUp: newLevel > prevLevel,
    newLevel,
  };
}

export function plantSeed(
  state: GardenGameState,
  plotIndex: number,
  cropId: LessonId
): ActionOutcome {
  const plot = state.plots[plotIndex];
  const crop = CROP_DEFS[cropId];
  const level = getLevelInfo(state.xp).level;
  if (!plot || !plot.unlocked) {
    return finalizeOutcome(state, state, 'Unlock this plot first.', 0, 0, false);
  }
  if (plot.cropId !== null) {
    return finalizeOutcome(state, state, 'This plot already has a crop growing.', 0, 0, false);
  }
  if (level < crop.unlockLevel) {
    return finalizeOutcome(
      state,
      state,
      `Reach Level ${crop.unlockLevel} to unlock ${crop.name}.`,
      0,
      0,
      false
    );
  }
  if (state.coins < crop.seedCost) {
    return finalizeOutcome(
      state,
      state,
      `Need ${crop.seedCost} coins for ${crop.shortName} seeds.`,
      0,
      0,
      false
    );
  }

  const plots = state.plots.map((p, i) =>
    i === plotIndex
      ? {
          ...makeEmptyPlot(i, true, 0),
          cropId,
          stage: 'seed' as CropStage,
          growth: 6,
          moisture: 52,
          nutrients: 60,
          health: 100,
        }
      : p
  );

  return finalizeOutcome(
    state,
    {
      ...state,
      plots,
      stats: { ...state.stats, seedsPlanted: state.stats.seedsPlanted + 1 },
    },
    `Planted ${crop.name}! Water gently to sprout.`,
    12,
    -crop.seedCost
  );
}

export function waterPlot(state: GardenGameState, plotIndex: number): ActionOutcome {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.unlocked || !plot.cropId) {
    return finalizeOutcome(state, state, 'Plant a seed here first.', 0, 0, false);
  }
  const crop = CROP_DEFS[plot.cropId];
  const overwater = plot.moisture >= 88;
  const moistureGain = crop.id === 'succulents' || crop.id === 'lavender' ? 24 : 32;
  const nextMoisture = Math.min(100, plot.moisture + moistureGain);
  const nextHealth = overwater ? Math.max(20, plot.health - 8) : Math.min(100, plot.health + 4);
  const growthNudge = overwater ? 0 : 4;
  const nextGrowth = Math.min(100, plot.growth + growthNudge);

  const plots = state.plots.map((p, i) =>
    i === plotIndex
      ? {
          ...p,
          moisture: nextMoisture,
          health: nextHealth,
          growth: nextGrowth,
          stage: stageFromGrowth(nextGrowth, p.transplanted),
          wateredToday: true,
        }
      : p
  );

  return finalizeOutcome(
    state,
    {
      ...state,
      plots,
      stats: {
        ...state.stats,
        timesWatered: state.stats.timesWatered + 1,
        perfectWaterings: state.stats.perfectWaterings + (overwater ? 0 : 1),
        overwaterCount: state.stats.overwaterCount + (overwater ? 1 : 0),
      },
    },
    overwater
      ? `${crop.shortName} is already soaked — wait for it to dry!`
      : `Watered ${crop.shortName} cleanly.`,
    overwater ? 0 : 6,
    0,
    !overwater
  );
}

export function transplantPlot(
  state: GardenGameState,
  plotIndex: number,
  choseIdeal: boolean
): ActionOutcome {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.unlocked || !plot.cropId) {
    return finalizeOutcome(state, state, 'Nothing to transplant here.', 0, 0, false);
  }
  if (plot.transplanted) {
    return finalizeOutcome(state, state, 'Already transplanted into its final pot.', 0, 0, false);
  }
  if (plot.growth < 24) {
    return finalizeOutcome(state, state, 'Wait until your sprout grows bigger first.', 0, 0, false);
  }
  const crop = CROP_DEFS[plot.cropId];
  const nextGrowth = Math.min(100, plot.growth + (choseIdeal ? 16 : 8));
  const plots = state.plots.map((p, i) =>
    i === plotIndex
      ? {
          ...p,
          transplanted: true,
          transplantQuality: (choseIdeal ? 'ideal' : 'rushed') as PlotState['transplantQuality'],
          growth: nextGrowth,
          stage: stageFromGrowth(nextGrowth, true),
          health: choseIdeal ? Math.min(100, p.health + 12) : Math.max(40, p.health - 6),
          nutrients: Math.min(100, p.nutrients + (choseIdeal ? 18 : 6)),
          yieldBonusPct: p.yieldBonusPct + (choseIdeal ? 20 : 0),
        }
      : p
  );

  return finalizeOutcome(
    state,
    {
      ...state,
      plots,
      stats: {
        ...state.stats,
        transplantsDone: state.stats.transplantsDone + 1,
        idealTransplants: state.stats.idealTransplants + (choseIdeal ? 1 : 0),
      },
    },
    choseIdeal
      ? `Perfect transplant! ${crop.shortName} gained +20% harvest bonus.`
      : `Transplanted hastily — roots will need extra care.`,
    choseIdeal ? 28 : 10,
    0
  );
}

export function fertilizePlot(
  state: GardenGameState,
  plotIndex: number,
  fertilizerId: OrganicFertilizerId
): ActionOutcome {
  const plot = state.plots[plotIndex];
  const fert = ORGANIC_FERTILIZERS.find((f) => f.id === fertilizerId);
  if (!plot || !plot.unlocked || !plot.cropId || !fert) {
    return finalizeOutcome(state, state, 'Select a growing crop first.', 0, 0, false);
  }
  if (state.coins < fert.cost) {
    return finalizeOutcome(state, state, `Need ${fert.cost} coins for ${fert.name}.`, 0, 0, false);
  }
  const nextGrowth = Math.min(100, plot.growth + fert.growthBonus);
  const plots = state.plots.map((p, i) =>
    i === plotIndex
      ? {
          ...p,
          nutrients: Math.min(100, p.nutrients + fert.nutrientBoost),
          health: Math.min(100, p.health + fert.healthBoost),
          growth: nextGrowth,
          stage: stageFromGrowth(nextGrowth, p.transplanted),
          fertilizerCount: p.fertilizerCount + 1,
          fertilizedToday: true,
          yieldBonusPct: Math.min(80, p.yieldBonusPct + fert.yieldBonus),
        }
      : p
  );

  return finalizeOutcome(
    state,
    {
      ...state,
      plots,
      stats: { ...state.stats, fertilizersUsed: state.stats.fertilizersUsed + 1 },
    },
    `Added organic ${fert.name}! +${fert.yieldBonus}% harvest yield.`,
    14,
    -fert.cost
  );
}

export function mulchPlot(
  state: GardenGameState,
  plotIndex: number,
  mulchId: Exclude<MulchId, 'none'>
): ActionOutcome {
  const plot = state.plots[plotIndex];
  const info = MULCH_INFO[mulchId];
  if (!plot || !plot.unlocked || !plot.cropId) {
    return finalizeOutcome(state, state, 'Plant a crop before mulching.', 0, 0, false);
  }
  if (plot.mulch === mulchId) {
    return finalizeOutcome(state, state, `Already mulched with ${info.name}.`, 0, 0, false);
  }
  if (state.coins < info.cost) {
    return finalizeOutcome(state, state, `Need ${info.cost} coins for ${info.name}.`, 0, 0, false);
  }
  const crop = CROP_DEFS[plot.cropId];
  const isIdeal = crop.idealMulch === mulchId;

  const plots = state.plots.map((p, i) =>
    i === plotIndex
      ? {
          ...p,
          mulch: mulchId,
          health: Math.min(100, p.health + (isIdeal ? 10 : 3)),
          yieldBonusPct: Math.min(80, p.yieldBonusPct + (isIdeal ? 12 : 4)),
        }
      : p
  );

  return finalizeOutcome(
    state,
    {
      ...state,
      plots,
      stats: { ...state.stats, mulchesApplied: state.stats.mulchesApplied + 1 },
    },
    isIdeal
      ? `Ideal mulch! ${info.name} suits ${crop.shortName} perfectly.`
      : `Applied ${info.name} mulch to hold moisture.`,
    isIdeal ? 16 : 8,
    -info.cost
  );
}

export function prepPlot(state: GardenGameState, plotIndex: number): ActionOutcome {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.unlocked || !plot.cropId) {
    return finalizeOutcome(state, state, 'Select a growing crop first.', 0, 0, false);
  }
  if (plot.prepDone) {
    return finalizeOutcome(state, state, 'Care rule already completed!', 0, 0, false);
  }
  const crop = CROP_DEFS[plot.cropId];
  const nextGrowth = Math.min(100, plot.growth + 8);
  const plots = state.plots.map((p, i) =>
    i === plotIndex
      ? {
          ...p,
          prepDone: true,
          health: Math.min(100, p.health + 12),
          growth: nextGrowth,
          stage: stageFromGrowth(nextGrowth, p.transplanted),
          yieldBonusPct: Math.min(80, p.yieldBonusPct + 15),
        }
      : p
  );

  return finalizeOutcome(
    state,
    {
      ...state,
      plots,
      stats: { ...state.stats, prepsCompleted: state.stats.prepsCompleted + 1 },
    },
    `${crop.prepActionLabel}: ${crop.prepSuccessNote}`,
    20,
    0
  );
}

export function harvestPlot(state: GardenGameState, plotIndex: number): ActionOutcome {
  const plot = state.plots[plotIndex];
  if (!plot || !plot.unlocked || !plot.cropId || plot.stage !== 'harvest') {
    return finalizeOutcome(state, state, 'Not quite ripe yet!', 0, 0, false);
  }
  const crop = CROP_DEFS[plot.cropId];
  const healthFactor = plot.health >= 80 ? 1.15 : plot.health >= 50 ? 1.0 : 0.78;
  const payout = Math.round(crop.sellValue * (1 + plot.yieldBonusPct / 100) * healthFactor);
  const xpGain = Math.round(crop.xpOnHarvest * (plot.transplantQuality === 'ideal' ? 1.2 : 1));

  const uniqueSet = new Set(state.stats.uniqueCropsHarvested);
  uniqueSet.add(crop.id);

  const plots = state.plots.map((p, i) => (i === plotIndex ? makeEmptyPlot(i, true, 0) : p));

  return finalizeOutcome(
    state,
    {
      ...state,
      plots,
      stats: {
        ...state.stats,
        cropsHarvested: state.stats.cropsHarvested + 1,
        uniqueCropsHarvested: Array.from(uniqueSet),
        harvestsByCrop: {
          ...state.stats.harvestsByCrop,
          [crop.id]: (state.stats.harvestsByCrop[crop.id] ?? 0) + 1,
        },
      },
    },
    `Harvested ${crop.name}! Earned ${payout} coins.`,
    xpGain,
    payout
  );
}

export function unlockPlot(state: GardenGameState, plotIndex: number): ActionOutcome {
  const plot = state.plots[plotIndex];
  if (!plot || plot.unlocked) {
    return finalizeOutcome(state, state, 'Plot is already unlocked.', 0, 0, false);
  }
  if (state.coins < plot.unlockCost) {
    return finalizeOutcome(
      state,
      state,
      `Need ${plot.unlockCost} coins to expand your bench.`,
      0,
      0,
      false
    );
  }

  const plots = state.plots.map((p, i) => (i === plotIndex ? makeEmptyPlot(i, true, 0) : p));

  return finalizeOutcome(
    state,
    { ...state, plots },
    `Unlocked Plot #${plotIndex + 1}! Ready for planting.`,
    25,
    -plot.unlockCost
  );
}

function rollWeather(nextDay: number): WeatherType {
  // Deterministic-feeling pleasant variety favoring sun with occasional free rain
  const cycle: WeatherType[] = [
    'sunny',
    'breezy',
    'cloudy',
    'rainy',
    'sunny',
    'heatwave',
    'cloudy',
    'sunny',
    'rainy',
    'breezy',
  ];
  return cycle[(nextDay - 1) % cycle.length];
}

export function advanceDay(state: GardenGameState): ActionOutcome {
  const nextDay = state.day + 1;
  const nextWeather = rollWeather(nextDay);
  const meta = WEATHER_META[nextWeather];
  let newlyRipe = 0;

  const plots = state.plots.map((p) => {
    if (!p.unlocked || !p.cropId) {
      return { ...p, wateredToday: false, fertilizedToday: false };
    }
    const crop = CROP_DEFS[p.cropId];
    const mulchMult = p.mulch === 'none' ? 1.0 : MULCH_INFO[p.mulch].drainMultiplier;
    const moisture =
      nextWeather === 'rainy'
        ? Math.min(92, p.moisture + 30)
        : Math.max(0, Math.round(p.moisture - crop.waterDrainPerDay * meta.drainFactor * mulchMult));
    const nutrients = Math.max(12, p.nutrients - 9);

    // Calculate health & growth factors
    const dryPenalty = moisture < 18 ? 10 : 0;
    const soakPenalty =
      (crop.id === 'lavender' || crop.id === 'succulents') && moisture > 85 ? 8 : 0;
    const nextHealth = Math.max(
      18,
      Math.min(100, p.health - dryPenalty - soakPenalty + (moisture >= 35 && moisture <= 80 ? 3 : 0))
    );

    const transplantGate = p.stage === 'seedling' && !p.transplanted;
    const hydrationMult = moisture >= 28 ? 1.0 : moisture >= 12 ? 0.55 : 0.25;
    const nutrientMult = 0.72 + (nutrients / 100) * 0.55;
    const healthMult = 0.6 + (nextHealth / 100) * 0.48;
    const prepBonus = p.prepDone ? 1.12 : 1.0;

    let rawGain = crop.growthPerDay * meta.growthFactor * hydrationMult * nutrientMult * healthMult * prepBonus;
    if (transplantGate) {
      // Hold slightly back until transplanted so the transplant mechanic feels meaningful!
      rawGain = Math.min(rawGain, Math.max(0, 46 - p.growth));
    }

    const nextGrowth = Math.min(100, Math.round(p.growth + rawGain));
    const nextStage = stageFromGrowth(nextGrowth, p.transplanted);
    if (p.stage !== 'harvest' && nextStage === 'harvest') newlyRipe += 1;

    return {
      ...p,
      moisture,
      nutrients,
      health: nextHealth,
      growth: nextGrowth,
      stage: nextStage,
      daysPlanted: p.daysPlanted + 1,
      wateredToday: false,
      fertilizedToday: false,
    };
  });

  const msg =
    newlyRipe > 0
      ? `Day ${nextDay} (${meta.label}) — ${newlyRipe} crop${newlyRipe > 1 ? 's' : ''} ready to harvest!`
      : nextWeather === 'rainy'
      ? `Day ${nextDay} (Light Rain) — nature watered your plots!`
      : `Day ${nextDay} (${meta.label}) — ${meta.tip}`;

  return finalizeOutcome(
    state,
    {
      ...state,
      day: nextDay,
      weather: nextWeather,
      plots,
      totalXpEarnedToday: 0,
    },
    msg,
    4,
    0
  );
}
