// T-085: Plant Species & Growth Stage Identification Service (Seedling to Full Blown Plant)
import {
  type PlantIdentificationResult,
  type PlantLifeStage,
  PlantIdentificationResultSchema,
} from '@verdescan/shared';

export interface PlantIdentifyRequest {
  base64?: string;
  images?: Array<{ base64: string; mimeType?: string; part?: string }>;
  mimeType?: string;
  plantPart?: string;
  notes?: string;
  stageHint?: PlantLifeStage | 'auto';
  location?: string;
  forceMock?: boolean;
}

export interface PlantCandidateOption {
  commonName: string;
  scientificName: string;
  family?: string;
  genus?: string;
  confidence: number;
  referenceImageUrl?: string;
  source?: string;
  suggestedCropId?: string;
}

/**
 * Curated Ingested Botanical Knowledge Base across Life Cycle Stages
 */
export const CURATED_PLANT_IDENTIFICATIONS: Array<{
  cropId: string;
  commonName: string;
  scientificName: string;
  family: string;
  genus: string;
  stages: Record<
    PlantLifeStage,
    {
      stageDescription: string;
      botanicalFeatures: string[];
      careRecommendations: {
        sunlight: string;
        watering: string;
        soilAndNutrition: string;
        stageWatchouts: string;
      };
      healthNotes: string;
    }
  >;
  alternativeMatches: Array<{ commonName: string; scientificName: string; confidence: number }>;
}> = [
  {
    cropId: 'tomato',
    commonName: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    family: 'Solanaceae (Nightshade Family)',
    genus: 'Solanum',
    stages: {
      seedling: {
        stageDescription:
          'Emergent seedling with linear-elliptic cotyledons and 1–2 tiers of serrated, glandular-pubescent true leaves.',
        botanicalFeatures: [
          'Narrow oblong seed leaves (cotyledons) with smooth margins',
          'First true leaves show characteristic pinnatifid serration',
          'Fine glandular hairs (trichomes) emitting distinct solanaceous fragrance',
          'Stems show purplish anthocyanin pigmentation under strong light',
        ],
        careRecommendations: {
          sunlight: 'Provide 14–16 hours of bright light; keep grow lights 5–10cm above canopy to prevent legginess.',
          watering: 'Gentle bottom-watering when top 1cm of seed starting mix feels dry; maintain 40–50% soil moisture.',
          soilAndNutrition: 'Use sterile, well-draining seed mix. Begin 1/4 strength balanced organic fish emulsion at 2nd true leaf.',
          stageWatchouts: 'Watch for damping-off fungus (Pythium/Rhizoctonia) at the soil line. Ensure steady airflow.',
        },
        healthNotes: 'Healthy, upright cotyledons with sturdy hypocotyl and no damping-off lesions.',
      },
      vegetative: {
        stageDescription:
          'Active vegetative expansion with alternating pinnate foliage, robust central leader, and active axillary side-shoots (suckers).',
        botanicalFeatures: [
          'Compound pinnate leaves with 5–9 toothed leaflets',
          'Stout pubescent stem with micro-trichomes',
          'Active axillary lateral bud development at leaf petioles',
          'Vibrant emerald green coloration across leaf surfaces',
        ],
        careRecommendations: {
          sunlight: 'Full daylight exposure (6–8+ hours of direct sunlight daily).',
          watering: 'Deep root irrigation twice weekly; avoid wetting foliage to prevent Alternaria spores.',
          soilAndNutrition: 'Side-dress with well-rotted organic compost; maintain nitrogen for leafy frame development.',
          stageWatchouts: 'Prune away lowest leaves touching soil (bottom 25cm) to break splash-borne fungal inoculation.',
        },
        healthNotes: 'Vigorous leaf turgor and stout internodes indicating adequate solar radiance.',
      },
      flowering: {
        stageDescription:
          'Reproductive onset: Branching cymes bearing clusters of bright yellow, star-shaped blossoms with fused anther cones.',
        botanicalFeatures: [
          'Inflorescence clusters of 4–8 nodding yellow pentamerous flowers',
          'Fused central yellow anther cone enclosing the pistil',
          'Glandular calyx holding expanding flower buds',
          'Leaf expansion decelerates as energy redirects to floral anthesis',
        ],
        careRecommendations: {
          sunlight: 'Minimum 8 hours full sunlight to promote fertile pollen release.',
          watering: 'Consistent root zone hydration (35–45% VWC); moisture stress causes flower and blossom drop.',
          soilAndNutrition: 'Transition to high-potassium and phosphorus feed (bone meal, kelp extract, or wood ash tea).',
          stageWatchouts: 'Night temperatures below 13°C or above 32°C lead to pollen sterility and flower abortion.',
        },
        healthNotes: 'Abundant floral trusses with open yellow petals ready for gentle vibration or buzz-pollination.',
      },
      fruiting: {
        stageDescription:
          'Fruit sizing and maturation: Clusters of firm green berries swelling at floral nodes, with oldest fruit reaching breaker blush.',
        botanicalFeatures: [
          'Glossy green expanding fruit clusters with prominent calyx crowns',
          'Breaker stage initiated: Pink or peach blush emerging from blossom scar',
          'Vines heavy with fruit clusters requiring structural trellising',
          'Slight corking rings forming on fruit pedicels',
        ],
        careRecommendations: {
          sunlight: 'Continuous full sun; do not over-prune leaves above fruits to protect against sunscald.',
          watering: 'Even, consistent drip irrigation; erratic swings between dry and wet trigger blossom-end rot and skin cracking.',
          soilAndNutrition: 'Replenish calcium and potassium. Avoid excessive nitrogen which causes leafy growth over fruit ripening.',
          stageWatchouts: 'Scout fruit undersides for caterpillar bores (Helicoverpa armigera) and stinkbug punctures.',
        },
        healthNotes: 'Firm, glossy fruit set with healthy calyx retention and no sunken apical blossom lesions.',
      },
      mature: {
        stageDescription:
          'Full-blown mature plant: Dense, expansive vine laden with ripe red/orange tomatoes exhibiting harvest-ready gloss.',
        botanicalFeatures: [
          'Fully colored, aromatic fruit yielding slightly to gentle pressure',
          'Natural abscission zone visible on pedicel for clean snapping harvest',
          'Mature woody base stem with extensive branching framework',
          'Lower foliage naturally senescing as carbohydrates concentrate in fruit',
        ],
        careRecommendations: {
          sunlight: 'Full daylight to preserve sugar-acid flavor volatiles and lycopene synthesis.',
          watering: 'Slightly reduce watering 48 hours before picking to concentrate natural tomato sugars.',
          soilAndNutrition: 'Maintain mulch layer; clear fallen leaf litter to prevent post-harvest spore carryover.',
          stageWatchouts: 'Harvest fruits at breaker to pink stage if heavy rain threatens skin cracking.',
        },
        healthNotes: 'Harvest-ready vigor with uniform pigmentation and natural floral aroma.',
      },
    },
    alternativeMatches: [
      { commonName: 'Habanero Pepper', scientificName: 'Capsicum chinense', confidence: 0.12 },
      { commonName: 'Eggplant / Garden Egg', scientificName: 'Solanum melongena', confidence: 0.08 },
    ],
  },
  {
    cropId: 'pepper',
    commonName: 'Pepper / Chili',
    scientificName: 'Capsicum annuum',
    family: 'Solanaceae (Nightshade Family)',
    genus: 'Capsicum',
    stages: {
      seedling: {
        stageDescription:
          'Dicotyledonous seedling with smooth, pointed ovate cotyledons and shiny, unnotched emerald true leaves.',
        botanicalFeatures: [
          'Smooth pointed lance-shaped cotyledons without serration',
          'First true leaves feature prominent center midrib and glossy cuticle',
          'Erect, wiry hypocotyl with smooth green or purple stem surface',
          'Absence of glandular leaf hairs (unlike tomato seedlings)',
        ],
        careRecommendations: {
          sunlight: 'Warm, intense light (24–28°C ambient temperature preferred for rapid seedling vigor).',
          watering: 'Moist but well-aerated media; peppers are sensitive to root asphyxiation.',
          soilAndNutrition: 'Light organic kelp or dilute worm tea once first true leaves expand.',
          stageWatchouts: 'Damping off and stunted growth caused by cool soil temperatures (<20°C).',
        },
        healthNotes: 'Glossy leaf cuticles, sturdy center stalk, and active apical meristem.',
      },
      vegetative: {
        stageDescription:
          'Branching juvenile bush with smooth, glossy ovate leaves and early dichotomous fork division.',
        botanicalFeatures: [
          'Dichotomous branching pattern where main stem forks into two leaders',
          'Dark emerald green, entire leaves with acuminated tips',
          'Angular, slightly grooved green stem with smooth bark',
          'Compact, sturdy internodes resistant to lodging',
        ],
        careRecommendations: {
          sunlight: '6–10 hours of bright sunlight.',
          watering: 'Irrigate thoroughly when top 2–3cm of soil dries out.',
          soilAndNutrition: 'Rich loam with balanced nitrogen and organic compost.',
          stageWatchouts: 'Scout underside of foliage for aphids and thrips vectoring viruses.',
        },
        healthNotes: 'Deep chlorophyll green with no stippling or curling at growing tips.',
      },
      flowering: {
        stageDescription:
          'Anthesis stage: Small solitary or paired white to greenish-white flowers nodding at each branch division fork.',
        botanicalFeatures: [
          'Nodding solitary white star flowers with 5–6 petals and violet-blue anthers',
          'Flower emergence concentrated primarily at branching nodes and forks',
          'Short, curved pedicel holding flowers facing downward',
          'Glossy green sepals persisting around ovary',
        ],
        careRecommendations: {
          sunlight: 'Full sunlight; high ambient heat (>35°C) can cause floral drop.',
          watering: 'Even moisture; ensure drainage is sharp.',
          soilAndNutrition: 'Boost phosphorus and potassium; avoid high nitrogen which stalls bud formation.',
          stageWatchouts: 'Whiteflies clustering under leaves transmitting Pepper Veinal Mottle Virus.',
        },
        healthNotes: 'Clean, open white blossoms with vibrant pollen shed.',
      },
      fruiting: {
        stageDescription:
          'Fruit enlargement stage: Pendant glossy green pods sizing rapidly with thick, firm pericarp walls.',
        botanicalFeatures: [
          'Glossy conical or bell-shaped green pods hanging from node stems',
          'Calcyx firmly clasping the fruit shoulder',
          'Thickening pod walls with firm structural turgor',
          'Initial faint corking striations appearing as pods reach final size',
        ],
        careRecommendations: {
          sunlight: 'Direct sunlight to encourage capsaicin and carotenoid development.',
          watering: 'Deep root zone watering twice weekly.',
          soilAndNutrition: 'Supply soluble calcium to prevent blossom-end rot on pod tips.',
          stageWatchouts: 'Inspect pod surfaces for fruit fly (Bactrocera) punctures and sunscald.',
        },
        healthNotes: 'Firm, unblemished pods with glossy epicarp and intact green pedicels.',
      },
      mature: {
        stageDescription:
          'Full-blown mature pepper bush loaded with brightly colored, harvest-ready red, yellow, or orange pods.',
        botanicalFeatures: [
          'Complete color transition from green to deep glossy crimson, orange, or gold',
          'Stem shows woody lignification at base of crown',
          'Capsaicin potency and aromatic volatiles at maximum concentration',
          'Slight horizontal corking fissures near pedicel confirming maturity',
        ],
        careRecommendations: {
          sunlight: 'Full daylight.',
          watering: 'Moderate watering; slight water taper enhances heat and pungency in hot peppers.',
          soilAndNutrition: 'Maintain soil mulch ring to stabilize root temperature.',
          stageWatchouts: 'Use clean shears to harvest; pulling pods by hand can tear branch bark.',
        },
        healthNotes: 'Vibrant, high-density pod set with rich pigmentation and healthy canopy.',
      },
    },
    alternativeMatches: [
      { commonName: 'Tomato', scientificName: 'Solanum lycopersicum', confidence: 0.15 },
      { commonName: 'Sweet Pepper / Bell Pepper', scientificName: 'Capsicum annuum var. grossum', confidence: 0.14 },
    ],
  },
  {
    cropId: 'maize',
    commonName: 'Maize (Sweet Corn)',
    scientificName: 'Zea mays',
    family: 'Poaceae (Grass Family)',
    genus: 'Zea',
    stages: {
      seedling: {
        stageDescription:
          'Emergent monocot shoot: Pointed spear-like coleoptile unfurling into parallel-veined, clasping leaf blades.',
        botanicalFeatures: [
          'Single seed leaf emergence (monocotyledonous coleoptile)',
          'Long linear leaf blades with distinct parallel venation',
          'Sheathing leaf base wrapping tightly around central stem',
          'Erect, spear-like growth habit',
        ],
        careRecommendations: {
          sunlight: 'Full sun from germination.',
          watering: 'Keep seed furrow evenly moist until seedlings reach 15cm height.',
          soilAndNutrition: 'Warm soil (>16°C). Apply starter organic nitrogen.',
          stageWatchouts: 'Protect from cutworms and stem borers severing seedlings at ground level.',
        },
        healthNotes: 'Strong upright seedling vigor with rich green blades and no chlorotic banding.',
      },
      vegetative: {
        stageDescription:
          'Rapid vegetative elongation: Stout jointed culm with broad arching leaf blades and emergent aerial brace roots.',
        botanicalFeatures: [
          'Thick cylindrical stalk with distinct nodes and internodes',
          'Broad undulating linear-lanceolate leaves with prominent white midrib',
          'Whorled brace roots anchoring lower stem nodes into soil',
          'Rapid daily vertical growth rate',
        ],
        careRecommendations: {
          sunlight: 'Minimum 8 hours full sun.',
          watering: 'High water requirement during canopy expansion.',
          soilAndNutrition: 'Heavy nitrogen feeder; side-dress with composted manure or nitrogen-rich meal.',
          stageWatchouts: 'Scout leaf whorl for Fall Armyworm (Spodoptera frugiperda) feeding frass.',
        },
        healthNotes: 'Vigorous leaf whorl with thick, sturdy stalk and dark green canopy.',
      },
      flowering: {
        stageDescription:
          'Tasseling and silking: Terminal male flower tassels shedding pollen while female ear shoots emerge with moist silks.',
        botanicalFeatures: [
          'Terminal branched tassel with dangling anthers shedding golden pollen',
          'Lateral ear shoots developing at mid-stalk nodes',
          'Silks (styles) emerging as glossy, moist pale green threads from husk tip',
          'Wind pollination window actively open',
        ],
        careRecommendations: {
          sunlight: 'Full sunlight.',
          watering: 'CRITICAL PERIOD: Water deficit during silking leads to barren ears and missing kernels.',
          soilAndNutrition: 'Maintain steady potassium and moisture levels.',
          stageWatchouts: 'Corn earworm moths laying eggs directly on green silk threads.',
        },
        healthNotes: 'Full, moist silk emergence aligned with pollen drop for complete kernel set.',
      },
      fruiting: {
        stageDescription:
          'Ear development and blister/milk stage: Plump ears filling out, kernels swollen with sweet milky sap.',
        botanicalFeatures: [
          'Ears angled outward from stalk, firm and rounded to the touch',
          'Silks transitioning from pale green to dry reddish-brown',
          'Kernels at "milk stage": thumbnail puncture releases sweet milky liquid',
          'Tight, protective green husks enclosing cob',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Continue deep weekly soaking to ensure plump, well-filled kernel tips.',
          soilAndNutrition: 'No additional fertilizer needed at late ear fill.',
          stageWatchouts: 'Bird and rodent predation as sugars peak in ears.',
        },
        healthNotes: 'Well-filled ear cobs with dried brown silks and plump kernel rows.',
      },
      mature: {
        stageDescription:
          'Full-blown mature corn: Husks bleached to dry straw, silks brittle, ears heavy and ready for harvest.',
        botanicalFeatures: [
          'Outer husk leaves dry, papery, and straw-tan colored',
          'Ear tips feel blunt, filled completely to the crown',
          'Ear drooping downward on the shank confirming maturity',
          'Kernels firm and denting or rich golden yellow',
        ],
        careRecommendations: {
          sunlight: 'Full sunlight.',
          watering: 'Taper irrigation as harvest commences.',
          soilAndNutrition: 'Chop and incorporate corn stover into soil after harvest to build organic matter.',
          stageWatchouts: 'Harvest in cool morning hours to preserve kernel sweetness.',
        },
        healthNotes: 'Firm, fully developed ears with intact husk protection.',
      },
    },
    alternativeMatches: [
      { commonName: 'Sorghum', scientificName: 'Sorghum bicolor', confidence: 0.16 },
      { commonName: 'Pearl Millet', scientificName: 'Pennisetum glaucum', confidence: 0.10 },
    ],
  },
  {
    cropId: 'okra',
    commonName: 'Okra (Lady Finger)',
    scientificName: 'Abelmoschus esculentus',
    family: 'Malvaceae (Mallow Family)',
    genus: 'Abelmoschus',
    stages: {
      seedling: {
        stageDescription:
          'Broad-leaved seedling with thick, kidney-shaped (reniform) cotyledons and early palmate-lobed true leaves.',
        botanicalFeatures: [
          'Thick rounded cotyledons with distinct basal notch',
          'First true leaves feature wavy, toothed margins and palmate venation',
          'Erect, pubescent hypocotyl resistant to wind breakage',
          'Rapid taproot downward extension',
        ],
        careRecommendations: {
          sunlight: 'Full sun and high heat (>25°C).',
          watering: 'Moist, well-drained soil; avoids stagnant water.',
          soilAndNutrition: 'Warm soil bed with balanced organic matter.',
          stageWatchouts: 'Flea beetles chewing tiny shot-holes in young seedling leaves.',
        },
        healthNotes: 'Vibrant, thick cotyledons and healthy taproot anchor.',
      },
      vegetative: {
        stageDescription:
          'Stout vegetative shrub with large palmate 3–5 lobed leaves covered in micro-bristles, preparing flower nodes.',
        botanicalFeatures: [
          'Large palmate leaves with 3–5 deep serrated lobes',
          'Thick, fibrous central stem with rough hispid hairs',
          'Broad umbrella-like leaf canopy capturing maximum sunlight',
          'Visible flower bud primordia forming in upper leaf axils',
        ],
        careRecommendations: {
          sunlight: 'Unrestricted full sunlight.',
          watering: 'Deep weekly watering; highly drought-tolerant once established.',
          soilAndNutrition: 'Side-dress with organic compost.',
          stageWatchouts: 'Cotton aphid colonies on leaf undersides.',
        },
        healthNotes: 'Broad, vigorous green canopy with thick stem caliber.',
      },
      flowering: {
        stageDescription:
          'Anthesis stage: Magnificent hibiscus-like cream-yellow flowers with striking deep maroon/purple center throats.',
        botanicalFeatures: [
          'Solitary large cream/yellow flowers with 5 broad petals',
          'Striking dark crimson-purple nectar star at base of throat',
          'Flowers open at sunrise and typically shed petals by afternoon',
          'Rapid post-pollination ovary elongation into pod within 48 hours',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Consistent irrigation to sustain daily flower production.',
          soilAndNutrition: 'Phosphorus and potassium boost to sustain continuous budding.',
          stageWatchouts: 'Ensure bumblebee and solitary pollinator access.',
        },
        healthNotes: 'Showy, undamaged blossoms with active pollinator visitation.',
      },
      fruiting: {
        stageDescription:
          'Pod development stage: Slender, angular green pentagonal capsules pointing skyward, tender and crisp.',
        botanicalFeatures: [
          'Erect, ribbed pods measuring 5–9cm in length',
          'Tender pod tip that snaps crisply when bent gently',
          'Delicate white edible seeds inside 5-chambered locules',
          'Continuous succession of pods forming up the central stem',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Regular root hydration.',
          soilAndNutrition: 'Compost tea or liquid organic fertilizer every 2 weeks.',
          stageWatchouts: 'Harvest pods every 2–3 days; pods left longer become tough, fibrous, and unpalatable.',
        },
        healthNotes: 'Tender, snap-crisp pods with bright green coloration.',
      },
      mature: {
        stageDescription:
          'Full-blown mature okra plant: Tall woody multi-branched stem up to 2m tall with mature pods and seed capsules.',
        botanicalFeatures: [
          'Lignified woody main stalk with thick bark',
          'Heavy succession of harvested nodes and upper pod clusters',
          'Mature pods drying to brown fibrous capsules splitting along suture lines',
          'Broad, resilient root system supporting tall frame',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Maintain deep root watering.',
          soilAndNutrition: 'Wear gloves when handling mature okra to avoid skin irritation from pod micro-spines.',
          stageWatchouts: 'Root-knot nematodes on older root crowns; rotate beds after season.',
        },
        healthNotes: 'Sturdy, productive canopy with continuous upward fruiting cycles.',
      },
    },
    alternativeMatches: [
      { commonName: 'Roselle / Hibiscus', scientificName: 'Hibiscus sabdariffa', confidence: 0.14 },
      { commonName: 'Cotton', scientificName: 'Gossypium hirsutum', confidence: 0.11 },
    ],
  },
  {
    cropId: 'cabbage',
    commonName: 'Cabbage',
    scientificName: 'Brassica oleracea var. capitata',
    family: 'Brassicaceae (Mustard / Cabbage Family)',
    genus: 'Brassica',
    stages: {
      seedling: {
        stageDescription:
          'Crucifer seedling with notched butterfly-wing shaped cotyledons and glaucous, waxy blue-green first leaves.',
        botanicalFeatures: [
          'Distinctive heart/butterfly shaped cotyledons with apical notch',
          'Smooth waxy (glaucous) blue-green true leaves',
          'Short, compact hypocotyl',
          'Slight peppery cruciferous taste and scent',
        ],
        careRecommendations: {
          sunlight: 'Cool-season crop; full sun in cool weather (15–20°C).',
          watering: 'Even moisture; avoid waterlogged soil.',
          soilAndNutrition: 'Rich soil with pH > 6.8 to inhibit clubroot spores.',
          stageWatchouts: 'Flea beetles and damping off in warm seedling trays.',
        },
        healthNotes: 'Waxy blue-green leaves with crisp turgor.',
      },
      vegetative: {
        stageDescription:
          'Rosette stage: Expanding circle of broad, paddle-shaped outer leaves laying foundation for head cupping.',
        botanicalFeatures: [
          'Circular horizontal rosette of thick, wavy outer wrapper leaves',
          'Prominent white central veins and glaucous bloom',
          'Short, thick unbranched stem base',
          'Leaves begin curling inward at center crown',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Deep root irrigation.',
          soilAndNutrition: 'High nitrogen feeding to build large outer wrapper leaf area.',
          stageWatchouts: 'Cabbage looper caterpillars and diamondback moth larvae chewing holes.',
        },
        healthNotes: 'Broad, intact wrapper leaves with healthy center heart cupping.',
      },
      flowering: {
        stageDescription:
          'Premature bolting stage: Central head elongates into tall flowering stalk with pale yellow 4-petaled cruciform blooms.',
        botanicalFeatures: [
          'Elongated central flower stalk breaking through head',
          'Loose yellow 4-petal flowers arranged in a cross (cruciform)',
          'Narrower stem leaves along elongated raceme',
          'Triggered by heat stress or prolonged cold exposure',
        ],
        careRecommendations: {
          sunlight: 'Cool microclimate or light shade cloth.',
          watering: 'Cool water to alleviate heat stress.',
          soilAndNutrition: 'Harvest immediately if bolting begins, as leaves turn bitter.',
          stageWatchouts: 'Aphids colonizing flower stalk crevices.',
        },
        healthNotes: 'Cruciform yellow blooms with elongated seed pods.',
      },
      fruiting: {
        stageDescription:
          'Silique seed pod formation following pollination, or dense head formation prior to seed set.',
        botanicalFeatures: [
          'Slender two-valved seed pods (siliques) containing small spherical seeds',
          'Outer leaves protecting developing seed pods',
          'Plant energy fully diverted into seed maturation',
          'Firm structural stem supporting pod weight',
        ],
        careRecommendations: {
          sunlight: 'Full sun to mature seed crop.',
          watering: 'Moderate moisture.',
          soilAndNutrition: 'Allow pods to dry on plant if saving seed.',
          stageWatchouts: 'Bird predation on maturing seed pods.',
        },
        healthNotes: 'Plump siliques maturing uniformly along stalk.',
      },
      mature: {
        stageDescription:
          'Full-blown mature cabbage: Dense, rock-firm spherical head enclosed by protective outer wrapper leaves.',
        botanicalFeatures: [
          'Tightly packed, heavy head with solid resistance when squeezed',
          'Outer wrapper leaves curling outward away from tight head',
          'Head reaches 15–20cm diameter with smooth, glossy surface',
          'Clean basal stalk ready for harvest cut',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Steady moisture; avoid heavy rain bursts after dry spell to prevent head splitting.',
          soilAndNutrition: 'Harvest by cutting base cleanly with sanitized knife.',
          stageWatchouts: 'Head splitting if left unharvested past peak maturity.',
        },
        healthNotes: 'Solid, firm, heavy head with pristine outer wrapper protection.',
      },
    },
    alternativeMatches: [
      { commonName: 'Kale', scientificName: 'Brassica oleracea var. acephala', confidence: 0.15 },
      { commonName: 'Broccoli', scientificName: 'Brassica oleracea var. italica', confidence: 0.12 },
    ],
  },
  {
    cropId: 'cassava',
    commonName: 'Cassava (Manioc)',
    scientificName: 'Manihot esculenta',
    family: 'Euphorbiaceae (Spurge Family)',
    genus: 'Manihot',
    stages: {
      seedling: {
        stageDescription:
          'Sprouting stake cutting or seedling: Delicate emergent shoots with reddish petioles and 3–5 lobed juvenile leaves.',
        botanicalFeatures: [
          'Erect green/red shoot emerging from cutting bud node',
          'Early leaves with 3 slender radiating lobes',
          'Slender fibrous feeder roots emerging from nodal callous',
          'Smooth stem bark with visible nodal scars',
        ],
        careRecommendations: {
          sunlight: 'Warm, sunny location (>22°C).',
          watering: 'Keep soil moist during first 4 weeks of rooting.',
          soilAndNutrition: 'Well-draining loose sandy loam.',
          stageWatchouts: 'Termites and cutworms damaging tender emerging shoot bases.',
        },
        healthNotes: 'Vibrant reddish-green bud shoots with active rooting nodes.',
      },
      vegetative: {
        stageDescription:
          'Active canopy growth: Multi-stemmed shrub with distinctive umbrella-like 5–9 palmately divided dark green leaves.',
        botanicalFeatures: [
          'Deeply 5–9 palmately lobed leaves resembling a green hand',
          'Long slender reddish or pale green petioles',
          'Prominent white latex sap exuding when stem or petiole is cut',
          'Stout woody main stems with swollen leaf nodes',
        ],
        careRecommendations: {
          sunlight: 'Full tropical sun (8+ hours).',
          watering: 'Extremely drought tolerant once established.',
          soilAndNutrition: 'Loose, deep soil allowing unobstructed root swelling.',
          stageWatchouts: 'Cassava Mosaic Disease (whitefly-vectored leaf distortion) and green mites.',
        },
        healthNotes: 'Dense palmately-divided canopy with upright stems.',
      },
      flowering: {
        stageDescription:
          'Floral branching phase: Terminal panicles bearing small unisexual greenish-white to reddish apetalous flowers.',
        botanicalFeatures: [
          'Terminal branched flower clusters',
          'Female flowers open at bottom of panicle before male flowers at top',
          'Dichotomous branching of main woody stems occurring at floral initiation',
          'Three-winged spherical seed capsules forming post-pollination',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Natural rainfall typically sufficient.',
          soilAndNutrition: 'Potassium promotes heavy starch translocation to roots.',
          stageWatchouts: 'Whitefly infestations on tender flower panicles.',
        },
        healthNotes: 'Healthy floral branching with active nectar glands.',
      },
      fruiting: {
        stageDescription:
          'Capsule development and subsurface tuber bulking: Globose 3-winged seed capsules overhead while root tubers swell underground.',
        botanicalFeatures: [
          'Winged green capsules dehiscing explosively when dry',
          'Soil cracking around stem base indicating large subterranean tuber expansion',
          'Lower foliage beginning gradual natural yellowing',
          'Woody stem caliber reaching 3–5cm thickness',
        ],
        careRecommendations: {
          sunlight: 'Full sun.',
          watering: 'Moderate soil moisture.',
          soilAndNutrition: 'Maintain mound or ridge soil around root base to prevent sun exposure on tubers.',
          stageWatchouts: 'Root rots in waterlogged clay soils.',
        },
        healthNotes: 'Expansive woody canopy with visible soil mounding around tuber roots.',
      },
      mature: {
        stageDescription:
          'Full-blown mature cassava: Tall woody bush with swollen, starch-rich subterranean storage tubers ready for harvest.',
        botanicalFeatures: [
          'Woody multi-stemmed shrub standing 2–3m tall',
          'Subterranean cluster of 4–8 large cylindrical starch tubers (50–100cm long)',
          'Rough brown corky bark protecting crisp white or yellow starch core',
          'Lower trunk clear of leaves with prominent leaf scar bumps',
        ],
        careRecommendations: {
          sunlight: 'Full daylight.',
          watering: 'Harvest in dry weather to ease digging.',
          soilAndNutrition: 'Save healthy 20–25cm stem cuttings (with 5–7 nodes) for the next planting season.',
          stageWatchouts: 'Process or consume tubers within 48–72 hours of harvest to prevent post-harvest deterioration.',
        },
        healthNotes: 'Heavy, firm, high-yield starch tubers with pristine white core.',
      },
    },
    alternativeMatches: [
      { commonName: 'Yam', scientificName: 'Dioscorea rotundata', confidence: 0.12 },
      { commonName: 'Sweet Potato', scientificName: 'Ipomoea batatas', confidence: 0.10 },
    ],
  },
  {
    cropId: 'monstera',
    commonName: 'Monstera Deliciosa (Swiss Cheese Plant)',
    scientificName: 'Monstera deliciosa',
    family: 'Araceae (Arum Family)',
    genus: 'Monstera',
    stages: {
      seedling: {
        stageDescription:
          'Juvenile sprout: Small heart-shaped solid leaves without perforations or fenestrations, creeping toward shade.',
        botanicalFeatures: [
          'Small cordate (heart-shaped) juvenile leaves with smooth, solid edges',
          'Absence of holes (fenestrations) typical of young seedlings',
          'Slender flexible petiole with small sheathing wing',
          'Negative phototropism (skototropism): creeps toward dark shadows seeking tree trunks',
        ],
        careRecommendations: {
          sunlight: 'Bright indirect light; protect tender seedling from direct scorching sun.',
          watering: 'Keep potting mix lightly moist; 50–60% humidity.',
          soilAndNutrition: 'Airy, chunky aroid mix (orchid bark, perlite, peat moss).',
          stageWatchouts: 'Root rot from heavy, dense waterlogged soil.',
        },
        healthNotes: 'Unblemished emerald juvenile leaves with active root tip growth.',
      },
      vegetative: {
        stageDescription:
          'Active juvenile-to-subadult climbing vine: Leaves expanding in size and developing initial side leaf splits.',
        botanicalFeatures: [
          'Larger leathery cordate leaves developing 2–4 deep lateral leaf cuts (pinnatifid)',
          'Emergence of thick cord-like aerial roots from stem nodes',
          'Stout climbing green stem anchoring to vertical moss poles or supports',
          'Glossy, thick waxy cuticle resisting water loss',
        ],
        careRecommendations: {
          sunlight: 'Medium to bright filtered indirect light.',
          watering: 'Allow top 50% of potting mix to dry between waterings.',
          soilAndNutrition: 'Feed monthly with balanced organic liquid houseplant fertilizer.',
          stageWatchouts: 'Dust accumulation on broad leaves; wipe clean with damp cloth.',
        },
        healthNotes: 'Healthy emergent leaf unfurling with pristine fresh splits.',
      },
      flowering: {
        stageDescription:
          'Floral anthesis: Thick spadix enclosed by a creamy-white boat-shaped spathe bract.',
        botanicalFeatures: [
          'Creamy white boat-shaped spathe bract',
          'Dense central columnar spadix covered in tiny bisexual flowers',
          'Thermogenerative floral heating attracting pollinating beetles',
          'Emerges from mature climbing nodes in warm, humid subtropical climates',
        ],
        careRecommendations: {
          sunlight: 'Bright indirect sunlight with high ambient humidity (>65%).',
          watering: 'Steady, thorough watering.',
          soilAndNutrition: 'Support aerial roots into soil or moist moss pole.',
          stageWatchouts: 'Spider mites in dry indoor air.',
        },
        healthNotes: 'Magnificent white spathe with firm central spadix.',
      },
      fruiting: {
        stageDescription:
          'Fruit development: Columnar spadix maturing into compound fruit with hexagonal green tile scales.',
        botanicalFeatures: [
          'Elongated cylindrical fruit covered in green hexagonal tile-like plates',
          'High calcium oxalate crystal content in immature fruit',
          'Fruit requires 10–12 months on the vine to ripen',
          'Heavy fruit supported by stout climbing stem',
        ],
        careRecommendations: {
          sunlight: 'Bright indirect light.',
          watering: 'Consistent hydration.',
          soilAndNutrition: 'Maintain support structure for heavy mature vine.',
          stageWatchouts: 'Never consume unripened fruit as calcium oxalate causes intense throat irritation.',
        },
        healthNotes: 'Firm, intact green fruit with clean hexagonal platelet grid.',
      },
      mature: {
        stageDescription:
          'Full-blown mature giant Monstera: Massive 1-meter broad leaves with dual tiers of fenestration holes and deep splits.',
        botanicalFeatures: [
          'Massive glossy leathery leaves with dual perforations (splits plus inner holes)',
          'Heavy woody climbing rhizome with extensive aerial root ropes',
          'Distinct ruffled geniculum at leaf-stem junction allowing leaf to orient to light',
          'Imposing architectural presence reaching multi-meter dimensions',
        ],
        careRecommendations: {
          sunlight: 'Abundant bright indirect light.',
          watering: 'Deep drenching when soil dries.',
          soilAndNutrition: 'Tuck long aerial roots into soil or water container.',
          stageWatchouts: 'Support heavy climbing stems with sturdy hardwood or cedar trellises.',
        },
        healthNotes: 'Magnificent multi-fenestrated foliage with pristine leaf margins and vigorous aerial roots.',
      },
    },
    alternativeMatches: [
      { commonName: 'Split-Leaf Philodendron', scientificName: 'Thaumatophyllum bipinnatifidum', confidence: 0.16 },
      { commonName: 'Monstera Adansonii', scientificName: 'Monstera adansonii', confidence: 0.12 },
    ],
  },
];

/**
 * Deterministically match an offline plant identification when network is unavailable
 */
export function getOfflinePlantIdentification(req: PlantIdentifyRequest): PlantIdentificationResult {
  const notes = (req.notes || '').toLowerCase();
  const hint = req.stageHint && req.stageHint !== 'auto' ? req.stageHint : undefined;
  const part = (req.plantPart || '').toLowerCase();

  // Pick matching plant profile based on notes, part, or fallback
  let profile = CURATED_PLANT_IDENTIFICATIONS[0]; // default Tomato

  if (notes.includes('pepper') || notes.includes('chili') || notes.includes('habanero')) {
    profile = CURATED_PLANT_IDENTIFICATIONS[1];
  } else if (notes.includes('corn') || notes.includes('maize')) {
    profile = CURATED_PLANT_IDENTIFICATIONS[2];
  } else if (notes.includes('okra') || notes.includes('lady finger')) {
    profile = CURATED_PLANT_IDENTIFICATIONS[3];
  } else if (notes.includes('cabbage') || notes.includes('brassica') || notes.includes('kale')) {
    profile = CURATED_PLANT_IDENTIFICATIONS[4];
  } else if (notes.includes('cassava') || notes.includes('manioc') || notes.includes('yuca')) {
    profile = CURATED_PLANT_IDENTIFICATIONS[5];
  } else if (notes.includes('monstera') || notes.includes('cheese plant') || notes.includes('indoor')) {
    profile = CURATED_PLANT_IDENTIFICATIONS[6];
  }

  // Detect stage
  let stage: PlantLifeStage = hint || 'seedling';
  if (!hint) {
    if (notes.includes('flower') || notes.includes('bloom') || part === 'flower') {
      stage = 'flowering';
    } else if (notes.includes('fruit') || notes.includes('pod') || notes.includes('ear') || part === 'fruit') {
      stage = 'fruiting';
    } else if (notes.includes('mature') || notes.includes('harvest') || notes.includes('big') || notes.includes('full')) {
      stage = 'mature';
    } else if (notes.includes('seedling') || notes.includes('sprout') || notes.includes('baby') || notes.includes('cotyledon')) {
      stage = 'seedling';
    } else if (notes.includes('leaf') || notes.includes('vegetative') || part === 'leaf') {
      stage = 'vegetative';
    } else {
      // Deterministic based on time
      const stages: PlantLifeStage[] = ['seedling', 'vegetative', 'flowering', 'fruiting', 'mature'];
      stage = stages[new Date().getMinutes() % stages.length];
    }
  }

  const stageData = profile.stages[stage];

  const closeMatches = getCloseMatchCandidates(
    {
      id: `pid-offline-${Date.now()}`,
      commonName: profile.commonName,
      scientificName: profile.scientificName,
      family: profile.family,
      genus: profile.genus,
      growthStage: stage,
      stageConfidence: 0.94,
      confidence: 0.96,
      stageDescription: stageData.stageDescription,
      botanicalFeatures: stageData.botanicalFeatures,
      careRecommendations: stageData.careRecommendations,
      healthAssessment: 'healthy',
      healthNotes: stageData.healthNotes,
      suggestedCropId: profile.cropId,
      alternativeMatches: profile.alternativeMatches,
      isSeedling: stage === 'seedling',
      timestamp: Date.now(),
    },
    0.6
  );

  return {
    id: `pid-offline-${Date.now()}`,
    commonName: profile.commonName,
    scientificName: profile.scientificName,
    family: profile.family,
    genus: profile.genus,
    growthStage: stage,
    stageConfidence: 0.94,
    confidence: 0.96,
    stageDescription: stageData.stageDescription,
    botanicalFeatures: stageData.botanicalFeatures,
    careRecommendations: stageData.careRecommendations,
    healthAssessment: 'healthy',
    healthNotes: stageData.healthNotes,
    suggestedCropId: profile.cropId,
    alternativeMatches: profile.alternativeMatches,
    closeMatches,
    source: 'in-app-db',
    isSeedling: stage === 'seedling',
    timestamp: Date.now(),
  };
}

/**
 * Extracts all close-in plant candidates from >= 60% confidence upwards (plus the top candidate if none reach 60%).
 */
export function getCloseMatchCandidates(
  result: PlantIdentificationResult,
  minThreshold = 0.6
): PlantCandidateOption[] {
  const pool: PlantCandidateOption[] = [
    {
      commonName: result.commonName,
      scientificName: result.scientificName,
      family: result.family,
      genus: result.genus,
      confidence: result.confidence,
      referenceImageUrl: result.referenceImageUrl,
      source: result.source,
      suggestedCropId: result.suggestedCropId,
    },
    ...(result.closeMatches || []),
    ...(result.alternativeMatches || []),
  ];

  const deduped: PlantCandidateOption[] = [];
  const seen = new Set<string>();

  for (const item of [...pool].sort((a, b) => b.confidence - a.confidence)) {
    const key = item.scientificName.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(item);
  }

  const qualifying = deduped.filter((c) => c.confidence >= minThreshold);
  return qualifying.length > 0 ? qualifying : deduped.slice(0, 3);
}

/**
 * Enriches a user-selected candidate from the camera floating card with curated care & stage knowledge.
 */
export function applySelectedCandidate(
  baseResult: PlantIdentificationResult,
  candidate: PlantCandidateOption
): PlantIdentificationResult {
  const curated = CURATED_PLANT_IDENTIFICATIONS.find(
    (item) =>
      item.scientificName.toLowerCase() === candidate.scientificName.toLowerCase() ||
      item.commonName.toLowerCase() === candidate.commonName.toLowerCase() ||
      item.cropId === candidate.suggestedCropId
  );

  const stageProfile = curated?.stages[baseResult.growthStage];

  return {
    ...baseResult,
    commonName: candidate.commonName,
    scientificName: candidate.scientificName,
    family: candidate.family || curated?.family || baseResult.family,
    genus: candidate.genus || curated?.genus || baseResult.genus,
    confidence: candidate.confidence,
    referenceImageUrl: candidate.referenceImageUrl || baseResult.referenceImageUrl,
    source: candidate.source || baseResult.source,
    suggestedCropId:
      candidate.suggestedCropId ||
      curated?.cropId ||
      candidate.commonName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    stageDescription: stageProfile?.stageDescription || baseResult.stageDescription,
    botanicalFeatures: stageProfile?.botanicalFeatures || baseResult.botanicalFeatures,
    careRecommendations: stageProfile?.careRecommendations || baseResult.careRecommendations,
    healthNotes: stageProfile?.healthNotes || baseResult.healthNotes,
  };
}

/**
 * Primary plant identification dispatcher: queries server-side Pl@ntNet -> Gemini -> FloraAPI -> In-App DB endpoint,
 * with seamless offline-first fallback.
 */
export async function identifyPlantSpecies(req: PlantIdentifyRequest): Promise<PlantIdentificationResult> {
  if (req.forceMock || typeof window === 'undefined') {
    return getOfflinePlantIdentification(req);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);

    const response = await fetch('/api/plant/identify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        base64: req.base64,
        images: req.images,
        mimeType: req.mimeType || 'image/jpeg',
        plantPart: req.plantPart || 'whole',
        notes: req.notes || '',
        stageHint: req.stageHint || 'auto',
        location: req.location || 'Garden & Agricultural Plot',
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data && (data.status === 'success' || data.status === 'fallback') && data.result) {
        const validated = PlantIdentificationResultSchema.safeParse(data.result);
        if (validated.success) {
          return {
            ...validated.data,
            closeMatches: getCloseMatchCandidates(validated.data, 0.6),
          };
        }
      }
    }
  } catch (err) {
    console.warn('[PlantIdentification] Remote API call failed or timed out, executing offline botanical engine:', err);
  }

  // Graceful offline fallback
  return getOfflinePlantIdentification(req);
}
