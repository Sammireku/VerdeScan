// In-App Plant Database & Species Identification Encyclopedia View
import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  BookOpen,
  Sprout,
  Sun,
  Droplets,
  ShieldAlert,
  ChevronRight,
  Plus,
  Scan,
  Tag,
  Layers,
  Sparkles,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Globe,
} from 'lucide-react';
import {
  CURATED_PLANT_IDENTIFICATIONS,
  type PlantCandidateOption,
} from '../../lib/plant-identification';
import { addGardenPlant, saveCustomCrop } from '../../lib/garden';
import type { Plant, PlantLifeStage } from '@verdescan/shared';
import { triggerHaptic } from '../../lib/haptics';

export interface PlantDatabaseViewProps {
  onClose: () => void;
  onOpenScan?: () => void;
  onAskBotanist?: (query?: string) => void;
  onOpenBotanist?: (query?: string) => void;
}

interface DatabasePlantItem {
  id: string;
  commonName: string;
  scientificName: string;
  family: string;
  genus: string;
  category: 'Vegetables' | 'Houseplants' | 'Grains & Roots' | 'Herbs';
  imageUrl: string;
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
}

const DATABASE_PLANTS: DatabasePlantItem[] = [
  {
    id: 'tomato',
    commonName: 'Tomato',
    scientificName: 'Solanum lycopersicum',
    family: 'Solanaceae (Nightshade Family)',
    genus: 'Solanum',
    category: 'Vegetables',
    imageUrl: 'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
    stages: CURATED_PLANT_IDENTIFICATIONS[0].stages,
    alternativeMatches: CURATED_PLANT_IDENTIFICATIONS[0].alternativeMatches,
  },
  {
    id: 'pepper',
    commonName: 'Pepper / Chili',
    scientificName: 'Capsicum annuum',
    family: 'Solanaceae (Nightshade Family)',
    genus: 'Capsicum',
    category: 'Vegetables',
    imageUrl: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=600&q=80',
    stages: CURATED_PLANT_IDENTIFICATIONS[1].stages,
    alternativeMatches: CURATED_PLANT_IDENTIFICATIONS[1].alternativeMatches,
  },
  {
    id: 'maize',
    commonName: 'Maize (Sweet Corn)',
    scientificName: 'Zea mays',
    family: 'Poaceae (Grass Family)',
    genus: 'Zea',
    category: 'Grains & Roots',
    imageUrl: 'https://images.unsplash.com/photo-1551754655-cd97e68d20e7?auto=format&fit=crop&w=600&q=80',
    stages: CURATED_PLANT_IDENTIFICATIONS[2].stages,
    alternativeMatches: [
      { commonName: 'Sorghum', scientificName: 'Sorghum bicolor', confidence: 0.14 },
      { commonName: 'Pearl Millet', scientificName: 'Cenchrus americanus', confidence: 0.09 },
    ],
  },
  {
    id: 'snake-plant',
    commonName: 'Snake Plant',
    scientificName: 'Sansevieria trifasciata',
    family: 'Asparagaceae',
    genus: 'Dracaena',
    category: 'Houseplants',
    imageUrl: 'https://images.unsplash.com/photo-1593482892290-f54927ae1bf6?auto=format&fit=crop&w=600&q=80',
    stages: {
      seedling: {
        stageDescription: 'Firm succulent rhizome shoot with upright banded juvenile leaves.',
        botanicalFeatures: ['Stiff vertical sword-like blades', 'Deep green horizontal cross-banding', 'Thick succulent water-storing cuticle'],
        careRecommendations: {
          sunlight: 'Tolerates low light; thrives in bright indirect light.',
          watering: 'Water thoroughly only when soil is 100% dry (every 2-3 weeks).',
          soilAndNutrition: 'Porous succulent mix with 30% perlite.',
          stageWatchouts: 'Overwatering causes basal stem rot.',
        },
        healthNotes: 'Turgid upright spears.',
      },
      vegetative: {
        stageDescription: 'Mature rosette of thick architectural leaves with vibrant gold margins.',
        botanicalFeatures: ['Stiff fibrous foliage up to 90cm', 'Yellow leaf margins', 'Tough drought-resistant fibers'],
        careRecommendations: {
          sunlight: 'Bright indirect to partial sun.',
          watering: 'Allow complete dry down between irrigation cycles.',
          soilAndNutrition: 'Minimal feeding once per season with balanced liquid fertilizer.',
          stageWatchouts: 'Keep leaves free of dust to maintain stomatal gas exchange.',
        },
        healthNotes: 'Excellent structural turgor.',
      },
      flowering: {
        stageDescription: 'Rare fragrant raceme spikes bearing small greenish-white tubular blossoms.',
        botanicalFeatures: ['Elongated central flower stalk', 'Clustered fragrant white tubular flowers', 'Sticky nectar droplets'],
        careRecommendations: {
          sunlight: 'Bright filtered sunlight.',
          watering: 'Maintain normal dry-down routine.',
          soilAndNutrition: 'No extra fertilizer required.',
          stageWatchouts: 'Enjoy fragrant evening blooms.',
        },
        healthNotes: 'Healthy inflorescence spike.',
      },
      fruiting: {
        stageDescription: 'Small orange-red spherical berries following flower pollination.',
        botanicalFeatures: ['Small fleshy globose berries', 'Contained seeds'],
        careRecommendations: {
          sunlight: 'Bright indirect light.',
          watering: 'Moderate watering.',
          soilAndNutrition: 'Standard care.',
          stageWatchouts: 'Berries are ornamental; keep away from household pets.',
        },
        healthNotes: 'Normal berry development.',
      },
      mature: {
        stageDescription: 'Established specimen with dense clump of tall, stately architectural blades.',
        botanicalFeatures: ['Dense rhizomatous root clump', 'Fully mature coloration'],
        careRecommendations: {
          sunlight: 'Adaptable to any indoor lighting.',
          watering: 'Low water requirement.',
          soilAndNutrition: 'Repot every 2-3 years if roots crowd pot.',
          stageWatchouts: 'Root-bound plants produce more offsets (pups).',
        },
        healthNotes: 'Vigorous perennial indoor specimen.',
      },
    },
    alternativeMatches: [{ commonName: 'ZZ Plant', scientificName: 'Zamioculcas zamiifolia', confidence: 0.12 }],
  },
  {
    id: 'zz-plant',
    commonName: 'ZZ Plant',
    scientificName: 'Zamioculcas zamiifolia',
    family: 'Araceae',
    genus: 'Zamioculcas',
    category: 'Houseplants',
    imageUrl: 'https://images.unsplash.com/photo-1632490518543-9828236df7a3?auto=format&fit=crop&w=600&q=80',
    stages: {
      seedling: {
        stageDescription: 'Small underground potato-like rhizome tuber producing glossy green leaflets.',
        botanicalFeatures: ['Swollen basal rhizome tubers', 'Thick waxy pinnate stems', 'Glossy leaflets'],
        careRecommendations: {
          sunlight: 'Low to bright indirect light.',
          watering: 'Water deeply every 3-4 weeks.',
          soilAndNutrition: 'Chunky well-draining aroid mix.',
          stageWatchouts: 'Avoid waterlogged soil at all costs.',
        },
        healthNotes: 'Plump rhizomes and waxy stems.',
      },
      vegetative: {
        stageDescription: 'Luxuriant stem canopy with glossy emerald leaves reflecting ambient light.',
        botanicalFeatures: ['Thick succulent petiole bases', 'Waxy ovate leaflets', 'Vibrant green luster'],
        careRecommendations: {
          sunlight: 'Bright indirect or fluorescent office light.',
          watering: 'Allow soil to dry thoroughly between waterings.',
          soilAndNutrition: 'Dilute balanced houseplant fertilizer twice a year.',
          stageWatchouts: 'Yellowing leaves indicate overwatering.',
        },
        healthNotes: 'Flawless waxy cuticle.',
      },
      flowering: {
        stageDescription: 'Discreet greenish-yellow spadix nestled near the soil base.',
        botanicalFeatures: ['Small hooded spathe', 'Erect central spadix'],
        careRecommendations: {
          sunlight: 'Indirect indoor light.',
          watering: 'Standard maintenance.',
          soilAndNutrition: 'No special adjustments needed.',
          stageWatchouts: 'Inflorescence is subtle and ground-level.',
        },
        healthNotes: 'Healthy flower spathe.',
      },
      fruiting: {
        stageDescription: 'Infrequent white to brown berries developing near soil level.',
        botanicalFeatures: ['Small globose seed pods'],
        careRecommendations: {
          sunlight: 'Standard indoor lighting.',
          watering: 'Standard watering schedule.',
          soilAndNutrition: 'Standard care.',
          stageWatchouts: 'Toxic if ingested by pets.',
        },
        healthNotes: 'Normal mature health.',
      },
      mature: {
        stageDescription: 'Dense multi-stemmed specimen with arching glossy green or raven black fronds.',
        botanicalFeatures: ['Multiple swollen tuber clumps', 'Arching stems up to 1m'],
        careRecommendations: {
          sunlight: 'Adaptable to low or bright spaces.',
          watering: 'Drought tolerant.',
          soilAndNutrition: 'Repot when rhizomes push against pot walls.',
          stageWatchouts: 'Extremely resilient indoor plant.',
        },
        healthNotes: 'Robust specimen vitality.',
      },
    },
    alternativeMatches: [{ commonName: 'Peace Lily', scientificName: 'Spathiphyllum spp.', confidence: 0.1 }],
  },
];

export function PlantDatabaseView({
  onClose,
  onOpenScan,
  onAskBotanist,
  onOpenBotanist,
}: PlantDatabaseViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activePlant, setActivePlant] = useState<DatabasePlantItem | null>(null);
  const [activeStage, setActiveStage] = useState<PlantLifeStage>('vegetative');
  const [addedPlantId, setAddedPlantId] = useState<string | null>(null);
  const [floraResults, setFloraResults] = useState<PlantCandidateOption[]>([]);
  const [isSearchingFlora, setIsSearchingFlora] = useState(false);

  const askBotanistHandler = onAskBotanist || onOpenBotanist;

  const categories = ['All', 'Vegetables', 'Houseplants', 'Grains & Roots'];

  useEffect(() => {
    const q = searchQuery.trim();
    if (q.length < 3) {
      setFloraResults([]);
      setIsSearchingFlora(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsSearchingFlora(true);
      try {
        const res = await fetch(`/api/plant/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = (await res.json()) as { results?: PlantCandidateOption[] };
          setFloraResults(Array.isArray(data.results) ? data.results : []);
        }
      } catch {
        // Offline or aborted
      } finally {
        setIsSearchingFlora(false);
      }
    }, 350);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const handleSelectFloraCandidate = (item: PlantCandidateOption) => {
    triggerHaptic();
    const fallbackStageCare = {
      sunlight: 'Provide 6–8 hours of bright daylight matching species origin.',
      watering: 'Water deeply when top 2–3cm of soil feels dry to the touch.',
      soilAndNutrition: 'Use well-draining, compost-amended organic loam.',
      stageWatchouts: 'Inspect foliage undersides weekly for pests or foliar moisture spots.',
    };
    const dynamicItem: DatabasePlantItem = {
      id: item.suggestedCropId || item.scientificName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      commonName: item.commonName,
      scientificName: item.scientificName,
      family: item.family || 'Plantae',
      genus: item.genus || item.scientificName.split(' ')[0] || 'Genus',
      category: 'Vegetables',
      imageUrl:
        item.referenceImageUrl ||
        'https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=600&q=80',
      stages: {
        seedling: {
          stageDescription: `Emergent ${item.commonName} (${item.scientificName}) seedling developing cotyledons and primary true leaves.`,
          botanicalFeatures: [`Taxonomic Family: ${item.family || 'Plantae'}`, `Genus: ${item.genus || 'Botanical'}`, 'Early tender root system'],
          careRecommendations: fallbackStageCare,
          healthNotes: 'Protect young shoots from damping-off moisture.',
        },
        vegetative: {
          stageDescription: `Active leafy growth of ${item.commonName} (${item.scientificName}) expanding photosynthetic canopy.`,
          botanicalFeatures: [`Binomial: ${item.scientificName}`, `Family: ${item.family || 'Plantae'}`, 'Expanding petiole & leaf blades'],
          careRecommendations: fallbackStageCare,
          healthNotes: 'Balanced structural stems and foliage vigor.',
        },
        flowering: {
          stageDescription: `Floral anthesis in ${item.commonName} preparing pollination structures.`,
          botanicalFeatures: ['Emergent floral buds', `Taxonomic family ${item.family || 'Plantae'}`, 'Pollinator attraction phase'],
          careRecommendations: fallbackStageCare,
          healthNotes: 'Avoid overhead foliar watering during bloom.',
        },
        fruiting: {
          stageDescription: `Post-pollination pod, capsule, or fruit maturation for ${item.commonName}.`,
          botanicalFeatures: ['Swelling ovary / seed structure', 'Peak nutrient translocation', 'Steady root moisture demand'],
          careRecommendations: fallbackStageCare,
          healthNotes: 'Maintain even hydration without dry-wet spikes.',
        },
        mature: {
          stageDescription: `Fully established mature ${item.commonName} (${item.scientificName}) specimen.`,
          botanicalFeatures: ['Lignified root crown', `Family: ${item.family || 'Plantae'}`, 'Full seasonal frame'],
          careRecommendations: fallbackStageCare,
          healthNotes: 'Healthy mature architecture ready for seasonal upkeep.',
        },
      },
      alternativeMatches: [],
    };
    setActivePlant(dynamicItem);
    setActiveStage('vegetative');
  };

  const filteredPlants = useMemo(() => {
    return DATABASE_PLANTS.filter((plant) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        plant.commonName.toLowerCase().includes(q) ||
        plant.scientificName.toLowerCase().includes(q) ||
        plant.family.toLowerCase().includes(q) ||
        plant.id.toLowerCase().includes(q);

      const matchesCat = selectedCategory === 'All' || plant.category === selectedCategory;
      return matchesSearch && matchesCat;
    });
  }, [searchQuery, selectedCategory]);

  const handleAddPlantToGarden = async (plant: DatabasePlantItem) => {
    triggerHaptic();
    saveCustomCrop(plant.commonName);
    const newPlant: Plant = {
      id: `db-plant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      cropId: plant.id,
      nickname: `${plant.commonName} (Database)`,
      cropVariety: plant.scientificName,
      plantingDate: new Date().toISOString().split('T')[0],
      source: 'In-App Plant Database',
      environment: plant.category === 'Houseplants' ? 'Indoor / Windowsill' : 'Raised Bed',
      location: plant.category === 'Houseplants' ? 'indoor' : 'bed',
      sunExposure: 'full',
      currentStage: activeStage,
      createdAt: new Date().toISOString(),
      primaryPhotoUrl: plant.imageUrl,
    };

    await addGardenPlant(newPlant);
    setAddedPlantId(plant.id);
    setTimeout(() => setAddedPlantId(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#F8FAF7] flex flex-col overflow-hidden animate-in fade-in duration-200">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-[#E6EBE4] px-4 py-3 flex items-center justify-between shrink-0 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 text-[#19201D] flex items-center justify-center transition-colors touch-target"
            title="Back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-extrabold text-[#19201D] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#78C441]" />
              <span>Plant Identification Database</span>
            </h1>
            <p className="text-[11px] text-[#5E6D65]">
              Curated botanical library across 5 life stages &amp; identification keys
            </p>
          </div>
        </div>

        {onOpenScan && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenScan();
            }}
            className="bg-[#78C441] hover:bg-[#6BB536] text-white font-extrabold text-xs px-3 py-2 rounded-xl flex items-center gap-1.5 shadow-xs transition-all touch-target"
          >
            <Scan className="w-4 h-4" />
            <span className="hidden sm:inline">Scan Plant</span>
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-4xl mx-auto w-full">
        {/* Search & Filter Bar */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by common name, scientific binomial (e.g. Solanum), family..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-[#E6EBE4] rounded-2xl text-xs font-bold text-[#19201D] shadow-2xs focus:ring-2 focus:ring-[#78C441] focus:outline-none"
            />
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setSelectedCategory(cat);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition-all touch-target ${
                  selectedCategory === cat
                    ? 'bg-[#19201D] text-white shadow-xs'
                    : 'bg-white text-[#5E6D65] border border-[#E6EBE4] hover:border-stone-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Plant Species Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filteredPlants.map((plant) => (
            <div
              key={plant.id}
              onClick={() => {
                triggerHaptic();
                setActivePlant(plant);
                setActiveStage('vegetative');
              }}
              className="bg-white rounded-3xl border border-[#E6EBE4] overflow-hidden shadow-2xs hover:border-[#78C441] transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="relative aspect-video w-full bg-stone-100 overflow-hidden">
                <img
                  src={plant.imageUrl}
                  alt={plant.commonName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2 left-2 bg-black/65 backdrop-blur-md text-white text-[10px] font-extrabold px-2 py-0.5 rounded-lg">
                  {plant.category}
                </div>
                {addedPlantId === plant.id && (
                  <div className="absolute inset-0 bg-[#78C441]/90 backdrop-blur-xs flex items-center justify-center text-white text-xs font-extrabold gap-1 animate-in fade-in">
                    <CheckCircle2 className="w-5 h-5" /> Added to Garden!
                  </div>
                )}
              </div>

              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-extrabold text-sm text-[#19201D] group-hover:text-[#78C441] transition-colors">
                      {plant.commonName}
                    </h3>
                    <ChevronRight className="w-4 h-4 text-stone-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                  </div>
                  <p className="text-[11px] italic font-medium text-[#5E6D65]">
                    {plant.scientificName}
                  </p>
                  <p className="text-[10px] text-[#78716C] bg-[#F6F8F5] px-2 py-0.5 rounded-md w-fit">
                    Family: {plant.family}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F0F4EF] flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#2D6A4F] flex items-center gap-1">
                    <Sprout className="w-3.5 h-3.5" /> 5 Life Stages
                  </span>
                  <span className="text-[#5E6D65] font-semibold group-hover:text-[#78C441]">
                    View Keys &rarr;
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredPlants.length === 0 && floraResults.length === 0 && !isSearchingFlora && (
          <div className="bg-white rounded-3xl border border-[#E6EBE4] p-12 text-center space-y-3 shadow-2xs">
            <BookOpen className="w-10 h-10 text-stone-300 mx-auto" />
            <h3 className="font-extrabold text-sm text-[#19201D]">No matching plant species found</h3>
            <p className="text-xs text-[#5E6D65]">Try searching for another common name, family, or taxon.</p>
          </div>
        )}

        {/* Live FloraAPI Global Species Results */}
        {searchQuery.trim().length >= 3 && (isSearchingFlora || floraResults.length > 0) && (
          <section className="space-y-2.5 pt-2">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-black tracking-wider uppercase text-[#19201D] flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>FloraAPI Global Botanical Index</span>
              </h3>
              {isSearchingFlora && (
                <span className="text-[11px] font-bold text-[#2D6A4F] flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Searching...
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {floraResults.map((item, idx) => (
                <button
                  key={`${item.scientificName}-${idx}`}
                  type="button"
                  onClick={() => handleSelectFloraCandidate(item)}
                  className="bg-white hover:bg-[#F6F8F5] rounded-2xl border border-[#E6EBE4] hover:border-[#78C441] p-3 flex items-center gap-3 text-left transition-all shadow-2xs"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#D8F3DC] overflow-hidden flex items-center justify-center shrink-0">
                    {item.referenceImageUrl ? (
                      <img
                        src={item.referenceImageUrl}
                        alt={item.commonName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Sprout className="w-5 h-5 text-[#2D6A4F]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-[#19201D] truncate">{item.commonName}</p>
                    <p className="text-[11px] italic text-[#5E6D65] truncate">{item.scientificName}</p>
                    <p className="text-[10px] text-[#2D6A4F] font-semibold truncate">
                      {item.family || 'Plantae'} &middot; FloraAPI
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Plant Detail & Identification Encyclopedia Modal / Drawer */}
      {activePlant && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setActivePlant(null);
          }}
          className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl flex flex-col"
          >
            {/* Modal Header Image & Title */}
            <div className="relative aspect-[21/9] w-full bg-stone-900 shrink-0">
              <img
                src={activePlant.imageUrl}
                alt={activePlant.commonName}
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <button
                type="button"
                onClick={() => setActivePlant(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center text-xs font-bold hover:bg-black/80 transition-colors touch-target"
              >
                ✕
              </button>

              <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                <div className="flex items-center gap-2">
                  <span className="bg-[#78C441] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                    {activePlant.category}
                  </span>
                  <span className="text-[11px] text-stone-200">{activePlant.family}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold">{activePlant.commonName}</h2>
                <p className="text-xs italic text-stone-300">{activePlant.scientificName} (Genus: {activePlant.genus})</p>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-5">
              {/* Life Stage Selector Tabs */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#19201D] flex items-center gap-1.5">
                  <Sprout className="w-3.5 h-3.5 text-[#78C441]" />
                  <span>Select Developmental Life Stage for Identification &amp; Care:</span>
                </label>
                <div className="grid grid-cols-5 gap-1.5 bg-[#F6F8F5] p-1 rounded-2xl">
                  {(['seedling', 'vegetative', 'flowering', 'fruiting', 'mature'] as PlantLifeStage[]).map((stg) => (
                    <button
                      key={stg}
                      type="button"
                      onClick={() => {
                        triggerHaptic();
                        setActiveStage(stg);
                      }}
                      className={`py-2 px-1 rounded-xl text-[10px] sm:text-xs font-extrabold capitalize transition-all touch-target ${
                        activeStage === stg
                          ? 'bg-[#19201D] text-white shadow-xs'
                          : 'text-[#5E6D65] hover:text-[#19201D]'
                      }`}
                    >
                      {stg}
                    </button>
                  ))}
                </div>
              </div>

              {/* Stage Description & Botanical Features */}
              {activePlant.stages[activeStage] && (
                <div className="space-y-4">
                  <div className="bg-[#EBF5FF] border border-[#BFDBFE] p-4 rounded-2xl space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E40AF]">
                      <Sparkles className="w-4 h-4 text-[#2563EB]" />
                      <span className="capitalize">{activeStage} Stage Overview</span>
                    </div>
                    <p className="text-xs text-[#1E3A8A] leading-relaxed">
                      {activePlant.stages[activeStage].stageDescription}
                    </p>
                    <p className="text-[11px] text-[#1D4ED8] font-semibold italic">
                      🌿 Health Assessment: {activePlant.stages[activeStage].healthNotes}
                    </p>
                  </div>

                  {/* Botanical Identification Keys */}
                  <div className="bg-white border border-[#E6EBE4] p-4 rounded-2xl space-y-2.5 shadow-2xs">
                    <h4 className="text-xs font-extrabold text-[#19201D] flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-[#78C441]" />
                      <span>Key Botanical Identification Markers ({activeStage}):</span>
                    </h4>
                    <ul className="space-y-2">
                      {activePlant.stages[activeStage].botanicalFeatures.map((feat, idx) => (
                        <li key={idx} className="text-xs text-[#5E6D65] flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#78C441] mt-1.5 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Stage-Specific Care & Agronomy */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-[#F6F8F5] p-3.5 rounded-2xl space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#19201D]">
                        <Sun className="w-3.5 h-3.5 text-[#E09F3E]" />
                        <span>Sunlight Requirement</span>
                      </div>
                      <p className="text-[11px] text-[#5E6D65]">
                        {activePlant.stages[activeStage].careRecommendations.sunlight}
                      </p>
                    </div>

                    <div className="bg-[#F6F8F5] p-3.5 rounded-2xl space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#19201D]">
                        <Droplets className="w-3.5 h-3.5 text-[#3B82F6]" />
                        <span>Watering &amp; Moisture</span>
                      </div>
                      <p className="text-[11px] text-[#5E6D65]">
                        {activePlant.stages[activeStage].careRecommendations.watering}
                      </p>
                    </div>

                    <div className="bg-[#F6F8F5] p-3.5 rounded-2xl space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#19201D]">
                        <Layers className="w-3.5 h-3.5 text-[#2D6A4F]" />
                        <span>Soil &amp; Nutrition</span>
                      </div>
                      <p className="text-[11px] text-[#5E6D65]">
                        {activePlant.stages[activeStage].careRecommendations.soilAndNutrition}
                      </p>
                    </div>

                    <div className="bg-[#FFF5F5] border border-[#FED7D7] p-3.5 rounded-2xl space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#C53030]">
                        <ShieldAlert className="w-3.5 h-3.5 text-[#E53E3E]" />
                        <span>Stage Watchouts</span>
                      </div>
                      <p className="text-[11px] text-[#9B2C2C]">
                        {activePlant.stages[activeStage].careRecommendations.stageWatchouts}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[#E6EBE4] flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAddPlantToGarden(activePlant)}
                  className="touch-target flex-1 bg-[#78C441] hover:bg-[#6BB536] text-white font-extrabold text-xs py-3.5 rounded-2xl shadow-sm flex items-center justify-center gap-2 transition-all min-h-[44px]"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Add {activePlant.commonName} to My Garden</span>
                </button>

                {askBotanistHandler && (
                  <button
                    type="button"
                    onClick={() => {
                      const query = `Tell me more about growing ${activePlant.commonName} (${activePlant.scientificName}) during the ${activeStage} stage. What are the best organic care practices?`;
                      setActivePlant(null);
                      onClose();
                      askBotanistHandler(query);
                    }}
                    className="touch-target px-5 bg-[#E8F5E9] hover:bg-[#D8F3DC] text-[#2D6A4F] font-bold text-xs py-3.5 rounded-2xl flex items-center justify-center gap-1.5 transition-all min-h-[44px]"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Ask AI Botanist</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
