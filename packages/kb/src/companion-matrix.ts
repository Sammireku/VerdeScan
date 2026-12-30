// Companion Planting Compatibility Matrix & Seasonal Crop Rotation Database
// Grounded in organic pest deterrence, allelopathy, pollination, and plant-family rotation.

export type CompanionRelation = 'good' | 'avoid' | 'neutral';
export type NutrientRole = 'heavy_feeder' | 'light_feeder' | 'nitrogen_fixer' | 'soil_builder';
export type CropSeason = 'warm' | 'cool' | 'year_round';

export interface CompanionCropProfile {
  id: string;
  label: string;
  emoji: string;
  family: string;
  nutrientRole: NutrientRole;
  season: CropSeason;
  aliases: string[];
  goodCompanions: string[];
  avoidCompanions: string[];
  pestShieldSummary: string;
  nextRotationSuggestions: string[];
  frostSensitive: boolean;
  heatSensitive: boolean;
  keyDiseaseWatch: string[];
}

export interface CompanionPairInsight {
  cropA: string;
  cropB: string;
  relation: CompanionRelation;
  reason: string;
  pestsDeterred: string[];
}

export const COMPANION_CROPS: CompanionCropProfile[] = [
  {
    id: 'tomato',
    label: 'Tomato',
    emoji: '🍅',
    family: 'Solanaceae',
    nutrientRole: 'heavy_feeder',
    season: 'warm',
    aliases: ['tomato', 'tomatoes', 'cherry tomato', 'roma', 'heirloom', 'solanum lycopersicum', 'ntese'],
    goodCompanions: ['basil', 'marigold', 'onion', 'garlic', 'carrot', 'lettuce'],
    avoidCompanions: ['potato', 'cabbage', 'maize'],
    pestShieldSummary: 'Pair with aromatic herbs and marigolds to confuse whiteflies, aphids, and nematodes.',
    nextRotationSuggestions: ['beans', 'onion', 'carrot'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Early Blight', 'Late Blight', 'Septoria Leaf Spot', 'Gray Mold (Botrytis)'],
  },
  {
    id: 'pepper',
    label: 'Pepper',
    emoji: '🌶️',
    family: 'Solanaceae',
    nutrientRole: 'heavy_feeder',
    season: 'warm',
    aliases: ['pepper', 'peppers', 'bell pepper', 'chili', 'chilli', 'jalapeno', 'capsicum', 'mako'],
    goodCompanions: ['basil', 'marigold', 'onion', 'garlic', 'carrot', 'beans'],
    avoidCompanions: ['potato', 'cabbage'],
    pestShieldSummary: 'Basils and alliums mask pepper scent from aphids, thrips, and spider mites.',
    nextRotationSuggestions: ['beans', 'onion', 'cabbage'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Bacterial Leaf Spot', 'Early Blight', 'Powdery Mildew'],
  },
  {
    id: 'basil',
    label: 'Basil',
    emoji: '🌿',
    family: 'Lamiaceae',
    nutrientRole: 'light_feeder',
    season: 'warm',
    aliases: ['basil', 'sweet basil', 'ocimum basilicum', 'holy basil'],
    goodCompanions: ['tomato', 'pepper', 'marigold', 'squash', 'carrot'],
    avoidCompanions: ['rosemary'],
    pestShieldSummary: 'Strong volatile oils deter thrips, mosquitoes, whiteflies, and hornworms.',
    nextRotationSuggestions: ['lettuce', 'beans', 'tomato'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Downy Mildew', 'Gray Mold (Botrytis)'],
  },
  {
    id: 'marigold',
    label: 'Marigold',
    emoji: '🌼',
    family: 'Asteraceae',
    nutrientRole: 'soil_builder',
    season: 'warm',
    aliases: ['marigold', 'marigolds', 'tagetes', 'french marigold'],
    goodCompanions: ['tomato', 'pepper', 'cabbage', 'squash', 'cucumber', 'okra', 'potato', 'strawberry'],
    avoidCompanions: ['beans'],
    pestShieldSummary: 'Root exudates suppress soil nematodes; blossoms draw predatory hoverflies and ladybugs.',
    nextRotationSuggestions: ['tomato', 'carrot', 'cabbage'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Powdery Mildew', 'Gray Mold (Botrytis)'],
  },
  {
    id: 'onion',
    label: 'Onion',
    emoji: '🧅',
    family: 'Alliaceae',
    nutrientRole: 'light_feeder',
    season: 'cool',
    aliases: ['onion', 'onions', 'shallot', 'scallion', 'allium cepa', 'gyeene'],
    goodCompanions: ['tomato', 'pepper', 'carrot', 'cabbage', 'lettuce', 'strawberry'],
    avoidCompanions: ['beans'],
    pestShieldSummary: 'Pungent sulfur aroma disrupts carrot rust fly, aphids, and cabbage moths.',
    nextRotationSuggestions: ['tomato', 'beans', 'squash'],
    frostSensitive: false,
    heatSensitive: false,
    keyDiseaseWatch: ['Downy Mildew', 'Leaf Spot'],
  },
  {
    id: 'garlic',
    label: 'Garlic',
    emoji: '🧄',
    family: 'Alliaceae',
    nutrientRole: 'light_feeder',
    season: 'cool',
    aliases: ['garlic', 'allium sativum'],
    goodCompanions: ['tomato', 'pepper', 'cabbage', 'carrot', 'strawberry', 'squash'],
    avoidCompanions: ['beans'],
    pestShieldSummary: 'Natural sulfur compounds deter aphids, Japanese beetles, and fungal spore buildup.',
    nextRotationSuggestions: ['beans', 'tomato', 'cucumber'],
    frostSensitive: false,
    heatSensitive: false,
    keyDiseaseWatch: ['Downy Mildew', 'Leaf Spot'],
  },
  {
    id: 'carrot',
    label: 'Carrot',
    emoji: '🥕',
    family: 'Apiaceae',
    nutrientRole: 'light_feeder',
    season: 'cool',
    aliases: ['carrot', 'carrots', 'daucus carota'],
    goodCompanions: ['onion', 'garlic', 'tomato', 'lettuce', 'rosemary', 'beans'],
    avoidCompanions: ['potato'],
    pestShieldSummary: 'Alliums mask carrot leaf scent from carrot fly; carrots loosen soil around shallow neighbors.',
    nextRotationSuggestions: ['beans', 'tomato', 'cabbage'],
    frostSensitive: false,
    heatSensitive: true,
    keyDiseaseWatch: ['Leaf Spot', 'Powdery Mildew'],
  },
  {
    id: 'cabbage',
    label: 'Cabbage',
    emoji: '🥬',
    family: 'Brassicaceae',
    nutrientRole: 'heavy_feeder',
    season: 'cool',
    aliases: ['cabbage', 'kale', 'broccoli', 'brassica', 'cauliflower', 'kegyee'],
    goodCompanions: ['onion', 'garlic', 'marigold', 'rosemary', 'beans', 'lavender'],
    avoidCompanions: ['tomato', 'pepper', 'strawberry'],
    pestShieldSummary: 'Aromatic herbs and onions mask brassicas from cabbage white butterflies and flea beetles.',
    nextRotationSuggestions: ['beans', 'carrot', 'onion'],
    frostSensitive: false,
    heatSensitive: true,
    keyDiseaseWatch: ['Downy Mildew', 'Bacterial Leaf Spot'],
  },
  {
    id: 'maize',
    label: 'Maize (Corn)',
    emoji: '🌽',
    family: 'Poaceae',
    nutrientRole: 'heavy_feeder',
    season: 'warm',
    aliases: ['maize', 'corn', 'sweet corn', 'zea mays', 'aburoo'],
    goodCompanions: ['beans', 'squash', 'cucumber', 'okra'],
    avoidCompanions: ['tomato'],
    pestShieldSummary: 'Classic Three Sisters anchor: supports climbing beans while squash shades out weeds.',
    nextRotationSuggestions: ['beans', 'carrot', 'onion'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Leaf Spot', 'Gray Mold (Botrytis)'],
  },
  {
    id: 'beans',
    label: 'Beans',
    emoji: '🫘',
    family: 'Fabaceae',
    nutrientRole: 'nitrogen_fixer',
    season: 'warm',
    aliases: ['bean', 'beans', 'cowpea', 'soybean', 'green bean', 'pole bean', 'bush bean', 'phaseolus'],
    goodCompanions: ['maize', 'squash', 'cucumber', 'carrot', 'cabbage', 'pepper', 'potato'],
    avoidCompanions: ['onion', 'garlic', 'marigold'],
    pestShieldSummary: 'Fixes atmospheric nitrogen into root nodules to naturally replenish heavy-feeder beds.',
    nextRotationSuggestions: ['tomato', 'cabbage', 'maize'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Powdery Mildew', 'Bacterial Leaf Spot', 'Leaf Spot'],
  },
  {
    id: 'squash',
    label: 'Squash',
    emoji: '🎃',
    family: 'Cucurbitaceae',
    nutrientRole: 'heavy_feeder',
    season: 'warm',
    aliases: ['squash', 'pumpkin', 'zucchini', 'courgette', 'gourd', 'cucurbita'],
    goodCompanions: ['maize', 'beans', 'marigold', 'garlic', 'basil'],
    avoidCompanions: ['potato'],
    pestShieldSummary: 'Prickly broad leaves deter pests around corn stalks and act as living cooling mulch.',
    nextRotationSuggestions: ['beans', 'onion', 'lettuce'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Powdery Mildew', 'Downy Mildew'],
  },
  {
    id: 'cucumber',
    label: 'Cucumber',
    emoji: '🥒',
    family: 'Cucurbitaceae',
    nutrientRole: 'heavy_feeder',
    season: 'warm',
    aliases: ['cucumber', 'cucumbers', 'cucumis sativus'],
    goodCompanions: ['beans', 'maize', 'marigold', 'lettuce', 'onion'],
    avoidCompanions: ['potato', 'rosemary'],
    pestShieldSummary: 'Marigolds and onions draw pollinators and deter cucumber beetles naturally.',
    nextRotationSuggestions: ['beans', 'carrot', 'cabbage'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Powdery Mildew', 'Downy Mildew'],
  },
  {
    id: 'okra',
    label: 'Okra',
    emoji: '🫛',
    family: 'Malvaceae',
    nutrientRole: 'heavy_feeder',
    season: 'warm',
    aliases: ['okra', 'ladyfinger', 'nkuruma', 'abelmoschus esculentus'],
    goodCompanions: ['marigold', 'basil', 'maize', 'beans', 'pepper'],
    avoidCompanions: ['potato'],
    pestShieldSummary: 'Beans enrich okra soil while marigolds keep root-knot nematodes and aphids in check.',
    nextRotationSuggestions: ['beans', 'onion', 'lettuce'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Powdery Mildew', 'Leaf Spot'],
  },
  {
    id: 'cassava',
    label: 'Cassava',
    emoji: '🥔',
    family: 'Euphorbiaceae',
    nutrientRole: 'heavy_feeder',
    season: 'year_round',
    aliases: ['cassava', 'yuca', 'manioc', 'bankye', 'manihot esculenta'],
    goodCompanions: ['beans', 'maize', 'marigold'],
    avoidCompanions: ['potato'],
    pestShieldSummary: 'Intercropping cowpea or beans protects soil from erosion and fixes nitrogen during early growth.',
    nextRotationSuggestions: ['beans', 'maize', 'onion'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Bacterial Leaf Spot', 'Leaf Spot'],
  },
  {
    id: 'plantain',
    label: 'Plantain',
    emoji: '🍌',
    family: 'Musaceae',
    nutrientRole: 'heavy_feeder',
    season: 'year_round',
    aliases: ['plantain', 'banana', 'borode', 'musa paradisiaca'],
    goodCompanions: ['beans', 'marigold', 'lavender'],
    avoidCompanions: ['tomato'],
    pestShieldSummary: 'Shade-tolerant legumes and aromatic border herbs preserve moisture and attract pollinators.',
    nextRotationSuggestions: ['beans', 'cassava', 'okra'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Leaf Spot'],
  },
  {
    id: 'strawberry',
    label: 'Strawberry',
    emoji: '🍓',
    family: 'Rosaceae',
    nutrientRole: 'light_feeder',
    season: 'cool',
    aliases: ['strawberry', 'strawberries', 'fragaria'],
    goodCompanions: ['onion', 'garlic', 'marigold', 'lettuce', 'beans'],
    avoidCompanions: ['cabbage', 'tomato', 'potato'],
    pestShieldSummary: 'Alliums deter mites and slugs while lettuce shades berry roots gently.',
    nextRotationSuggestions: ['beans', 'onion', 'carrot'],
    frostSensitive: false,
    heatSensitive: true,
    keyDiseaseWatch: ['Gray Mold (Botrytis)', 'Powdery Mildew', 'Leaf Spot'],
  },
  {
    id: 'lettuce',
    label: 'Lettuce',
    emoji: '🥗',
    family: 'Asteraceae',
    nutrientRole: 'light_feeder',
    season: 'cool',
    aliases: ['lettuce', 'spinach', 'greens', 'arugula', 'lactuca sativa'],
    goodCompanions: ['carrot', 'onion', 'strawberry', 'tomato', 'cucumber', 'basil'],
    avoidCompanions: ['cabbage'],
    pestShieldSummary: 'Tall fruiting crops offer cooling dappled shade that delays bolting in warm afternoons.',
    nextRotationSuggestions: ['tomato', 'beans', 'pepper'],
    frostSensitive: false,
    heatSensitive: true,
    keyDiseaseWatch: ['Downy Mildew', 'Gray Mold (Botrytis)'],
  },
  {
    id: 'lavender',
    label: 'Lavender',
    emoji: '💜',
    family: 'Lamiaceae',
    nutrientRole: 'soil_builder',
    season: 'year_round',
    aliases: ['lavender', 'lavandula'],
    goodCompanions: ['cabbage', 'rosemary', 'plantain', 'strawberry'],
    avoidCompanions: ['cucumber'],
    pestShieldSummary: 'Recruits bees and bumblebees while its scent discourages moths, aphids, and fleas.',
    nextRotationSuggestions: ['carrot', 'onion', 'rosemary'],
    frostSensitive: false,
    heatSensitive: false,
    keyDiseaseWatch: ['Gray Mold (Botrytis)', 'Powdery Mildew'],
  },
  {
    id: 'rosemary',
    label: 'Rosemary',
    emoji: '🌱',
    family: 'Lamiaceae',
    nutrientRole: 'soil_builder',
    season: 'year_round',
    aliases: ['rosemary', 'salvia rosmarinus'],
    goodCompanions: ['cabbage', 'carrot', 'lavender', 'beans'],
    avoidCompanions: ['basil', 'cucumber'],
    pestShieldSummary: 'Woody camphor-rich foliage masks brassicas and carrots from cabbage moths and carrot fly.',
    nextRotationSuggestions: ['carrot', 'onion', 'beans'],
    frostSensitive: true,
    heatSensitive: false,
    keyDiseaseWatch: ['Powdery Mildew'],
  },
  {
    id: 'potato',
    label: 'Potato',
    emoji: '🥔',
    family: 'Solanaceae',
    nutrientRole: 'heavy_feeder',
    season: 'cool',
    aliases: ['potato', 'potatoes', 'solanum tuberosum'],
    goodCompanions: ['beans', 'marigold', 'maize'],
    avoidCompanions: ['tomato', 'pepper', 'cucumber', 'squash', 'strawberry', 'carrot', 'okra'],
    pestShieldSummary: 'Keep apart from other nightshades to slow blight jump; beans and marigolds help shield beetles.',
    nextRotationSuggestions: ['beans', 'cabbage', 'onion'],
    frostSensitive: true,
    heatSensitive: true,
    keyDiseaseWatch: ['Late Blight', 'Early Blight'],
  },
];

// Explicit pair rationale lookup (normalized sorted key `a|b`)
const PAIR_DETAILS: Record<string, { reason: string; pestsDeterred: string[] }> = {
  'basil|tomato': {
    reason: 'Basil masks tomato scent, boosts vigor, and deters sap-sucking pests.',
    pestsDeterred: ['Whiteflies', 'Thrips', 'Tomato hornworm'],
  },
  'marigold|tomato': {
    reason: 'Marigold roots suppress nematodes and flowers draw aphid-eating hoverflies.',
    pestsDeterred: ['Root-knot nematodes', 'Aphids', 'Whiteflies'],
  },
  'garlic|tomato': {
    reason: 'Sulfur aroma confuses spider mites and helps reduce fungal spore pressure.',
    pestsDeterred: ['Spider mites', 'Aphids'],
  },
  'onion|tomato': {
    reason: 'Allium fragrance keeps aphids and beetles away from tender tomato shoots.',
    pestsDeterred: ['Aphids', 'Flea beetles'],
  },
  'carrot|tomato': {
    reason: 'Deep carrots aerate soil while tomato shade keeps roots cooler.',
    pestsDeterred: ['Carrot rust fly'],
  },
  'potato|tomato': {
    reason: 'Both belong to Solanaceae and share Early & Late Blight plus heavy nutrient draw.',
    pestsDeterred: [],
  },
  'cabbage|tomato': {
    reason: 'Tomatoes compete heavily with brassicas for calcium and nitrogen.',
    pestsDeterred: [],
  },
  'maize|tomato': {
    reason: 'Both attract corn earworm / tomato fruitworm (same moth pest).',
    pestsDeterred: [],
  },
  'basil|pepper': {
    reason: 'Aromatic oils deter thrips and aphids around pepper blossoms.',
    pestsDeterred: ['Thrips', 'Aphids', 'Whiteflies'],
  },
  'marigold|pepper': {
    reason: 'Attracts beneficial predators while suppressing soil nematodes.',
    pestsDeterred: ['Nematodes', 'Aphids'],
  },
  'beans|maize': {
    reason: 'Beans climb maize stalks and replenish nitrogen for hungry corn.',
    pestsDeterred: ['Weeds (via canopy)'],
  },
  'maize|squash': {
    reason: 'Squash vines act as living mulch to lock in soil moisture around maize.',
    pestsDeterred: ['Stem borers (lowered stress)'],
  },
  'beans|squash': {
    reason: 'Part of the Three Sisters: nitrogen fixing meets cooling weed-suppressing vines.',
    pestsDeterred: ['Weeds', 'Raccoons (prickly stems)'],
  },
  'cabbage|onion': {
    reason: 'Onions hide brassica leaf scent from cabbage moths and loopers.',
    pestsDeterred: ['Cabbage white moth', 'Aphids'],
  },
  'cabbage|marigold': {
    reason: 'Flowers draw parasitic wasps that keep cabbage caterpillars in check.',
    pestsDeterred: ['Cabbage worms', 'Flea beetles'],
  },
  'carrot|onion': {
    reason: 'Classic mutual shield: onions deter carrot fly and carrots deter onion fly.',
    pestsDeterred: ['Carrot rust fly', 'Onion fly'],
  },
  'beans|onion': {
    reason: 'Allelopathic sulfur exudates from alliums can slow beneficial bean root nodules.',
    pestsDeterred: [],
  },
  'beans|garlic': {
    reason: 'Strong allium root exudates can stunt nitrogen-fixing bean rhizobia.',
    pestsDeterred: [],
  },
  'cabbage|strawberry': {
    reason: 'Brassicas compete heavily and can harbor pests that damage fruiting berries.',
    pestsDeterred: [],
  },
  'cucumber|potato': {
    reason: 'Potatoes release compounds that can weaken cucumber blight resistance.',
    pestsDeterred: [],
  },
  'potato|squash': {
    reason: 'Shared heavy feeding and tangled canopies encourage rapid fungal moisture.',
    pestsDeterred: [],
  },
  'basil|rosemary': {
    reason: 'Mismatched watering needs: basil loves steady moisture while rosemary prefers dry soil.',
    pestsDeterred: [],
  },
};

function pairKey(a: string, b: string): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

export function normalizeCropKey(input?: string | null): string | null {
  if (!input) return null;
  const hay = input.toLowerCase().trim();
  if (!hay) return null;

  // Direct ID match first
  const direct = COMPANION_CROPS.find((c) => c.id === hay);
  if (direct) return direct.id;

  // Alias substring match (longest alias first so specific names win)
  const candidates: Array<{ id: string; alias: string }> = [];
  for (const c of COMPANION_CROPS) {
    for (const alias of c.aliases) {
      candidates.push({ id: c.id, alias });
    }
  }
  candidates.sort((a, b) => b.alias.length - a.alias.length);
  for (const item of candidates) {
    if (hay.includes(item.alias)) return item.id;
  }
  return null;
}

export function getCompanionProfile(cropIdOrName?: string | null): CompanionCropProfile | null {
  const key = normalizeCropKey(cropIdOrName);
  if (!key) return null;
  return COMPANION_CROPS.find((c) => c.id === key) ?? null;
}

export function getCompatibility(cropA: string, cropB: string): CompanionPairInsight | null {
  const pA = getCompanionProfile(cropA);
  const pB = getCompanionProfile(cropB);
  if (!pA || !pB || pA.id === pB.id) return null;

  const key = pairKey(pA.id, pB.id);
  const detail = PAIR_DETAILS[key];

  if (pA.avoidCompanions.includes(pB.id) || pB.avoidCompanions.includes(pA.id)) {
    return {
      cropA: pA.id,
      cropB: pB.id,
      relation: 'avoid',
      reason:
        detail?.reason ??
        (pA.family === pB.family
          ? `Both belong to ${pA.family} — sharing pests and soil-borne diseases.`
          : 'Competing root space, water needs, or pest attraction.'),
      pestsDeterred: [],
    };
  }

  if (pA.goodCompanions.includes(pB.id) || pB.goodCompanions.includes(pA.id)) {
    return {
      cropA: pA.id,
      cropB: pB.id,
      relation: 'good',
      reason:
        detail?.reason ??
        `${pA.label} and ${pB.label} balance nutrients and help disrupt common garden pests.`,
      pestsDeterred: detail?.pestsDeterred ?? ['Aphids', 'Beneficial predator attraction'],
    };
  }

  return {
    cropA: pA.id,
    cropB: pB.id,
    relation: 'neutral',
    reason: 'No known negative interaction; maintain normal spacing and airflow.',
    pestsDeterred: [],
  };
}

export function getGardenCompanionMatrix(cropNamesOrIds: string[]): {
  profiles: CompanionCropProfile[];
  goodPairs: CompanionPairInsight[];
  avoidPairs: CompanionPairInsight[];
  recommendedAdditions: Array<{ profile: CompanionCropProfile; helpsCount: number; helpsLabels: string[] }>;
} {
  const seen = new Set<string>();
  const profiles: CompanionCropProfile[] = [];
  for (const name of cropNamesOrIds) {
    const p = getCompanionProfile(name);
    if (p && !seen.has(p.id)) {
      seen.add(p.id);
      profiles.push(p);
    }
  }

  const goodPairs: CompanionPairInsight[] = [];
  const avoidPairs: CompanionPairInsight[] = [];
  for (let i = 0; i < profiles.length; i++) {
    for (let j = i + 1; j < profiles.length; j++) {
      const insight = getCompatibility(profiles[i].id, profiles[j].id);
      if (!insight) continue;
      if (insight.relation === 'good') goodPairs.push(insight);
      else if (insight.relation === 'avoid') avoidPairs.push(insight);
    }
  }

  // Recommend unplanted companions that benefit the most planted crops without conflicts
  const recommendedAdditions = COMPANION_CROPS.filter((cand) => !seen.has(cand.id))
    .map((cand) => {
      const hasConflict = profiles.some(
        (p) => p.avoidCompanions.includes(cand.id) || cand.avoidCompanions.includes(p.id)
      );
      if (hasConflict) return { profile: cand, helpsCount: 0, helpsLabels: [] };
      const helped = profiles.filter(
        (p) => p.goodCompanions.includes(cand.id) || cand.goodCompanions.includes(p.id)
      );
      return {
        profile: cand,
        helpsCount: helped.length,
        helpsLabels: helped.map((h) => h.label),
      };
    })
    .filter((item) => item.helpsCount > 0)
    .sort((a, b) => b.helpsCount - a.helpsCount)
    .slice(0, 4);

  return { profiles, goodPairs, avoidPairs, recommendedAdditions };
}

export interface RotationPlanItem {
  currentCrop: CompanionCropProfile;
  nextCrops: CompanionCropProfile[];
  reason: string;
}

export function buildSeasonalRotationPlan(cropNamesOrIds: string[]): RotationPlanItem[] {
  const seen = new Set<string>();
  const plan: RotationPlanItem[] = [];
  for (const name of cropNamesOrIds) {
    const p = getCompanionProfile(name);
    if (!p || seen.has(p.id)) continue;
    seen.add(p.id);
    const nextCrops = p.nextRotationSuggestions
      .map((id) => COMPANION_CROPS.find((c) => c.id === id))
      .filter((c): c is CompanionCropProfile => Boolean(c));

    const roleReason =
      p.nutrientRole === 'heavy_feeder'
        ? `Follow heavy-feeding ${p.label} (${p.family}) with nitrogen fixers or light root feeders to break soil disease cycles.`
        : p.nutrientRole === 'nitrogen_fixer'
        ? `After nitrogen-fixing ${p.label}, plant hungry fruiting or leafy crops to use the enriched soil.`
        : `Rotate away from ${p.family} next season to keep pests confused and maintain balanced soil minerals.`;

    plan.push({
      currentCrop: p,
      nextCrops,
      reason: roleReason,
    });
  }
  return plan;
}
