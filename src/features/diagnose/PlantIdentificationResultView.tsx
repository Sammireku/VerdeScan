// T-085: Plant Species, Growing Tips & Disease Check View
// Shown after selecting a matched plant from the camera floating card or HomeView Recently Identified.
import React, { useMemo, useState } from 'react';
import {
  Sprout,
  CheckCircle2,
  Sun,
  Droplets,
  Layers,
  ShieldAlert,
  AlertTriangle,
  Volume2,
  VolumeX,
  Plus,
  RotateCcw,
  Bot,
  Stethoscope,
  FileText,
  Mic,
  MicOff,
  Loader2,
  Camera,
} from 'lucide-react';
import type { PlantIdentificationResult, PlantLifeStage } from '@verdescan/shared';
import { addGardenPlant, saveCustomCrop } from '../../lib/garden';
import { getCloseMatchCandidates } from '../../lib/plant-identification';
import { useVoiceDictation } from '../../lib/speech';
import { triggerHaptic } from '../../lib/haptics';
import { CompanionMatrixCard } from '../../components/CompanionMatrixCard';
import { RecoveryTimelineCard } from '../garden/RecoveryTimelineCard';

export interface PlantIdentificationResultViewProps {
  result: PlantIdentificationResult;
  thumbnailUrl?: string | null;
  hasCapturedPhoto?: boolean;
  isDiagnosingDisease?: boolean;
  diseaseCheckNotice?: string | null;
  onReset: () => void;
  onDiagnoseWithCapturedPhoto?: (cropId: string, plantName: string, symptomNotes: string) => void;
  onScanForDisease?: (cropId: string, plantName: string) => void;
  onAskBotanist?: (plantName: string, stage: string) => void;
}

const STAGES: Array<{
  id: PlantLifeStage;
  label: string;
  sublabel: string;
  icon: string;
}> = [
  { id: 'seedling', label: 'Seedling', sublabel: 'Sprout / Cotyledons', icon: '🌱' },
  { id: 'vegetative', label: 'Vegetative', sublabel: 'Leaf Expansion & Stems', icon: '🌿' },
  { id: 'flowering', label: 'Flowering', sublabel: 'Buds & Anthesis', icon: '🌸' },
  { id: 'fruiting', label: 'Fruiting', sublabel: 'Pod / Berry Sizing', icon: '🍅' },
  { id: 'mature', label: 'Mature', sublabel: 'Adult / Harvest Ready', icon: '🌳' },
];

type ConcernSeverity = 'low' | 'moderate' | 'high';

interface DetectedConcernViewItem {
  name: string;
  severity: ConcernSeverity;
  symptoms: string;
  organicFixes: string[];
  preventionTip?: string;
}

const LOCAL_CONCERN_RULES: Array<{
  keywords: string[];
  concern: DetectedConcernViewItem;
}> = [
  {
    keywords: ['brown spot', 'yellow ring', 'halo', 'blight', 'lesion', 'dark spot', 'alternaria', 'leaf spot'],
    concern: {
      name: 'Possible Fungal Leaf Spot / Early Blight',
      severity: 'high',
      symptoms: 'Brown or dark spots often surrounded by yellowing halos on older foliage.',
      organicFixes: [
        'Snip off affected lower leaves with clean sanitized scissors and discard away from compost.',
        'Switch to morning root-zone watering so foliage stays completely dry.',
        'Add a thin layer of clean straw or leaf mulch to stop soil spores splashing onto leaves.',
      ],
      preventionTip: 'Space plants for brisk airflow and avoid overhead watering late in the day.',
    },
  },
  {
    keywords: ['powdery', 'white dust', 'white film', 'mildew', 'chalky'],
    concern: {
      name: 'Powdery Mildew Risk',
      severity: 'moderate',
      symptoms: 'Dusty white or pale gray coating across upper leaf surfaces.',
      organicFixes: [
        'Remove heavily coated leaves to halt spore spread to young shoots.',
        'Thin crowded inner stems to boost morning sun penetration and air circulation.',
        'Water at the soil base in early morning rather than wetting the canopy.',
      ],
      preventionTip: 'Keep plants in full recommended light and avoid excessive high-nitrogen feeding.',
    },
  },
  {
    keywords: ['pest', 'insect', 'aphid', 'whitefly', 'mite', 'bug', 'sticky', 'webbing', 'chewed'],
    concern: {
      name: 'Sap-Sucking or Chewing Pests',
      severity: 'moderate',
      symptoms: 'Visible tiny insects, honeydew sheen, fine webbing, or chewed leaf edges.',
      organicFixes: [
        'Rinse leaf undersides firmly with a gentle stream of plain water to dislodge pests.',
        'Wipe soft stems and undersides with a damp cloth or soft brush to remove clustered insects.',
        'Encourage beneficial predators such as ladybugs, lacewings, and hoverflies nearby.',
      ],
      preventionTip: 'Inspect new growth and leaf undersides twice weekly before colonies expand.',
    },
  },
  {
    keywords: ['curl', 'distort', 'crinkl', 'twist', 'mosaic'],
    concern: {
      name: 'Leaf Curl or Viral / Pest Stress',
      severity: 'moderate',
      symptoms: 'Curled, cupped, or distorted new leaves that may slow shoot growth.',
      organicFixes: [
        'Check undersides of curled leaves for hidden aphids, mites, or thrips and rinse gently.',
        'Verify watering cadence — both bone-dry heat stress and waterlogging curl foliage.',
        'Shade temporarily during harsh midday heatwaves if leaves curl upward to conserve moisture.',
      ],
      preventionTip: 'Keep tools sanitized between plants and remove severely stunted shoots if viral patterns spread.',
    },
  },
  {
    keywords: ['wilt', 'droop', 'floppy', 'limp', 'root rot', 'soggy', 'damp'],
    concern: {
      name: 'Wilting / Root Moisture Stress',
      severity: 'high',
      symptoms: 'Drooping stems or midday collapse caused by dry soil, poor drainage, or root stress.',
      organicFixes: [
        'Check soil 3 cm down: soak deeply at the base if dry, or pause watering if soggy.',
        'Confirm container drainage holes run completely clear and empty any standing saucer water.',
        'If roots smell sour or look mushy, gently move into fresh, airy compost with better drainage.',
      ],
      preventionTip: 'Water deeply only when the top few centimetres feel dry to the touch.',
    },
  },
  {
    keywords: ['yellow', 'chloros', 'pale', 'nitrogen'],
    concern: {
      name: 'Yellowing Lower Leaves (Chlorosis)',
      severity: 'low',
      symptoms: 'Lower foliage turning pale yellow while new growth stays lighter green.',
      organicFixes: [
        'Trim spent, fully yellowed bottom leaves so the plant redirects energy upward.',
        'Top-dress the soil surface with a modest layer of mature organic compost.',
        'Double-check watering rhythm since overwatering mimics nutrient deficiency closely.',
      ],
      preventionTip: 'Keep soil evenly moist and lightly mulched so roots absorb nutrients steadily.',
    },
  },
];

function detectLocalConcerns(text: string): DetectedConcernViewItem[] {
  const hay = text.toLowerCase();
  if (!hay.trim()) return [];
  const hits: DetectedConcernViewItem[] = [];
  for (const rule of LOCAL_CONCERN_RULES) {
    if (rule.keywords.some((kw) => hay.includes(kw))) {
      hits.push(rule.concern);
    }
  }
  return hits;
}

const SEVERITY_STYLES: Record<
  ConcernSeverity,
  {
    card: string;
    badge: string;
    label: string;
  }
> = {
  high: {
    card: 'bg-[#FEF2F2] border-[#FECACA]',
    badge: 'bg-[#DC2626] text-white',
    label: 'High Priority',
  },
  moderate: {
    card: 'bg-[#FFFBEB] border-[#FDE68A]',
    badge: 'bg-[#D97706] text-white',
    label: 'Moderate',
  },
  low: {
    card: 'bg-[#F0FDF4] border-[#BBF7D0]',
    badge: 'bg-[#2D6A4F] text-white',
    label: 'Low',
  },
};

export function PlantIdentificationResultView({
  result,
  thumbnailUrl,
  hasCapturedPhoto = false,
  isDiagnosingDisease = false,
  diseaseCheckNotice = null,
  onReset,
  onDiagnoseWithCapturedPhoto,
  onScanForDisease,
  onAskBotanist,
}: PlantIdentificationResultViewProps) {
  const [isReadingAloud, setIsReadingAloud] = useState(false);
  const [addedToGarden, setAddedToGarden] = useState(false);
  const [activeStageTab, setActiveStageTab] = useState<PlantLifeStage>(result.growthStage);
  const [diseaseNotes, setDiseaseNotes] = useState('');
  const [imgBroken, setImgBroken] = useState(false);

  const {
    isListening: isDictating,
    startListening: startDictation,
    stopListening: stopDictation,
    isSupported: isDictationSupported,
  } = useVoiceDictation((txt) => {
    setDiseaseNotes((prev) => (prev ? `${prev} ${txt}` : txt).slice(0, 350));
  });

  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      return;
    }

    const care = result.careRecommendations;
    const text = `Identified plant: ${result.commonName}, scientific name ${result.scientificName}. Growth stage: ${result.growthStage}. ${result.stageDescription}. Sunlight growing tip: ${care.sunlight}. Watering: ${care.watering}. Watchouts: ${care.stageWatchouts}.`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setIsReadingAloud(false);
    utterance.onerror = () => setIsReadingAloud(false);
    window.speechSynthesis.speak(utterance);
    setIsReadingAloud(true);
  };

  const handleAddToGarden = async () => {
    triggerHaptic('success');
    const cropId = result.suggestedCropId || result.commonName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    saveCustomCrop(result.commonName);

    await addGardenPlant({
      id: `plant-${Date.now()}`,
      cropId,
      nickname: `My ${result.commonName}`,
      location: result.growthStage === 'seedling' ? 'container' : 'bed',
      sunExposure: 'full',
      cropVariety: result.scientificName,
      plantingDate: new Date().toISOString().split('T')[0],
      environment: result.isSeedling ? 'Seedling Nursery' : 'Outdoor Garden',
      primaryPhotoUrl: thumbnailUrl || undefined,
      currentStage: result.growthStage,
      stageConfidence: result.stageConfidence,
      createdAt: new Date().toISOString(),
    });

    setAddedToGarden(true);
    setTimeout(() => setAddedToGarden(false), 4000);
  };

  const currentStageIndex = STAGES.findIndex((s) => s.id === result.growthStage);
  const closeCandidates = getCloseMatchCandidates(result, 0.58).filter(
    (c) => c.scientificName.toLowerCase() !== result.scientificName.toLowerCase()
  );

  const heroImageSrc = !imgBroken ? thumbnailUrl || result.referenceImageUrl || '' : '';
  const resolvedCropId =
    result.suggestedCropId || result.commonName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const detectedConcerns = useMemo<DetectedConcernViewItem[]>(() => {
    const merged: DetectedConcernViewItem[] = [];
    const seen = new Set<string>();
    const addUnique = (item: DetectedConcernViewItem) => {
      const key = item.name.trim().toLowerCase();
      if (!key || seen.has(key)) return;
      seen.add(key);
      merged.push(item);
    };

    if (Array.isArray(result.detectedConcerns)) {
      for (const c of result.detectedConcerns) {
        addUnique(c);
      }
    }

    if (result.healthNotes) {
      for (const c of detectLocalConcerns(result.healthNotes)) {
        addUnique(c);
      }
    }

    if (diseaseNotes.trim()) {
      for (const c of detectLocalConcerns(diseaseNotes)) {
        addUnique(c);
      }
    }

    return merged;
  }, [result.detectedConcerns, result.healthNotes, diseaseNotes]);

  const hasHealthConcern =
    detectedConcerns.length > 0 || result.healthAssessment !== 'healthy';

  const topSeverity: ConcernSeverity = useMemo(() => {
    if (detectedConcerns.some((c) => c.severity === 'high')) return 'high';
    if (
      detectedConcerns.some((c) => c.severity === 'moderate') ||
      result.healthAssessment === 'stressed'
    ) {
      return 'moderate';
    }
    return 'low';
  }, [detectedConcerns, result.healthAssessment]);

  const primaryConcernName = detectedConcerns[0]?.name;

  return (
    <div className="space-y-4 pb-8 animate-in fade-in slide-in-from-bottom-2">
      {/* 1. HERO HEADER: SELECTED PLANT TAXONOMY & PHOTO THUMBNAIL */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0 flex-1">
            <p className="text-xs font-extrabold text-[#2D6A4F]">
              {Math.round(result.confidence * 100)}% match &middot;{' '}
              <span className="capitalize">{result.growthStage} stage</span>
              {result.source ? ` · ${result.source === 'plantnet' ? 'Pl@ntNet' : result.source === 'floraapi' ? 'FloraAPI' : result.source === 'in-app-db' ? 'In-App DB' : 'AI Vision'}` : ''}
            </p>

            <h2 className="text-xl sm:text-2xl font-black text-[#19201D] tracking-tight leading-snug">
              {result.commonName}
            </h2>

            <p className="text-xs text-[#5E6D65]">
              <span className="font-serif italic">{result.scientificName}</span>
              <span> &middot; {result.family}</span>
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border border-[#E6EBE4] shadow-xs bg-gradient-to-br from-[#1A3B29] to-[#2D6A4F] flex items-center justify-center relative">
              <Sprout className="w-7 h-7 text-[#86EFAC]/80" />
              {heroImageSrc && (
                <img
                  src={heroImageSrc}
                  alt={result.commonName}
                  referrerPolicy="no-referrer"
                  onError={() => setImgBroken(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
            </div>

            <button
              type="button"
              onClick={toggleSpeech}
              className={`w-10 h-10 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all ${
                isReadingAloud
                  ? 'bg-[#E09F3E] text-white animate-pulse'
                  : 'bg-[#F6F8F5] text-[#19201D] hover:bg-stone-200 border border-[#E6EBE4]'
              }`}
              title="Read growing tips aloud"
              aria-label="Read growing tips aloud"
            >
              {isReadingAloud ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {result.healthNotes && (
          <p className="text-xs text-[#5E6D65] bg-[#F6F8F5] p-3 rounded-xl border border-[#E6EBE4]">
            <span className="font-bold text-[#19201D]">Initial Visual Note: </span>
            {result.healthNotes}
          </p>
        )}
      </div>

      {/* 1B. DETECTED CONCERNS & SUGGESTED ORGANIC FIXES */}
      {hasHealthConcern && (
        <div
          className={`rounded-3xl p-5 border-2 shadow-sm space-y-3 ${
            topSeverity === 'high'
              ? 'bg-[#FEF2F2] border-[#FCA5A5]'
              : topSeverity === 'moderate'
              ? 'bg-[#FFFBEB] border-[#FCD34D]'
              : 'bg-[#F6F8F5] border-[#BBF7D0]'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
                {topSeverity === 'high' ? (
                  <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                )}
                <span>Detected Concerns &amp; Suggested Fixes</span>
              </h3>
              <p className="text-[11px] text-[#5E6D65]">
                Organic-first care steps based on detected visual signs and your notes. Always follow product labels if using any approved garden input.
              </p>
            </div>
            <span
              className={`shrink-0 text-[10px] font-black uppercase tracking-wide px-2.5 py-1 rounded-full ${
                SEVERITY_STYLES[topSeverity].badge
              }`}
            >
              {detectedConcerns.length > 0
                ? `${detectedConcerns.length} ${detectedConcerns.length === 1 ? 'Issue' : 'Issues'}`
                : result.healthAssessment === 'stressed'
                ? 'Stressed'
                : 'Needs Care'}
            </span>
          </div>

          {detectedConcerns.length > 0 ? (
            <div className="space-y-2.5">
              {detectedConcerns.map((concern) => {
                const sevStyle = SEVERITY_STYLES[concern.severity] || SEVERITY_STYLES.moderate;
                return (
                  <div
                    key={concern.name}
                    className={`rounded-2xl p-3.5 border space-y-2 bg-white/90 ${sevStyle.card.split(' ')[1]}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#19201D] leading-snug">
                        {concern.name}
                      </p>
                      <span
                        className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${sevStyle.badge}`}
                      >
                        {sevStyle.label}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#5E6D65] leading-snug">
                      {concern.symptoms}
                    </p>

                    <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-wider text-[#2D6A4F]">
                        Suggested Fixes
                      </p>
                      <ul className="space-y-1">
                        {concern.organicFixes.map((fix, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2 text-xs text-[#19201D] leading-snug"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#2D6A4F] shrink-0 mt-0.5" />
                            <span>{fix}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {concern.preventionTip && (
                      <p className="text-[11px] text-[#5E6D65] bg-[#F6F8F5] px-2.5 py-1.5 rounded-xl border border-[#E6EBE4]">
                        <span className="font-bold text-[#19201D]">Prevention: </span>
                        {concern.preventionTip}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white/90 rounded-2xl p-3.5 border border-[#E6EBE4] space-y-1.5">
              <p className="text-xs font-bold text-[#19201D]">
                Possible plant stress detected
              </p>
              <p className="text-xs text-[#5E6D65] leading-snug">
                {result.healthNotes ||
                  'Run a full disease check on this photo or add symptom notes below to get targeted organic fixes.'}
              </p>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-0.5">
            {hasCapturedPhoto && onDiagnoseWithCapturedPhoto ? (
              <button
                type="button"
                disabled={isDiagnosingDisease}
                onClick={() =>
                  onDiagnoseWithCapturedPhoto(
                    resolvedCropId,
                    result.commonName,
                    diseaseNotes.trim() || primaryConcernName || ''
                  )
                }
                className="touch-target flex-1 py-2.5 px-3.5 rounded-2xl font-extrabold text-xs bg-[#1A3B29] hover:bg-[#12281C] disabled:bg-stone-300 text-white shadow-sm flex items-center justify-center gap-2 min-h-[44px] active:scale-[0.99] transition-all"
              >
                {isDiagnosingDisease ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#86EFAC]" />
                    <span>Running Full Check...</span>
                  </>
                ) : (
                  <>
                    <Stethoscope className="w-4 h-4 text-[#86EFAC]" />
                    <span>Run Full Photo Disease Check</span>
                  </>
                )}
              </button>
            ) : onScanForDisease ? (
              <button
                type="button"
                onClick={() => onScanForDisease(resolvedCropId, result.commonName)}
                className="touch-target flex-1 py-2.5 px-3.5 rounded-2xl font-extrabold text-xs bg-[#1A3B29] hover:bg-[#12281C] text-white shadow-sm flex items-center justify-center gap-2 min-h-[44px] active:scale-[0.99] transition-all"
              >
                <Camera className="w-4 h-4 text-[#86EFAC]" />
                <span>Scan Affected Leaf Close-Up</span>
              </button>
            ) : null}

            {onAskBotanist && (
              <button
                type="button"
                onClick={() =>
                  onAskBotanist(
                    primaryConcernName
                      ? `${result.commonName} (${primaryConcernName})`
                      : result.commonName,
                    result.growthStage
                  )
                }
                className="touch-target py-2.5 px-3.5 rounded-2xl font-bold text-xs bg-white hover:bg-[#E8F5E9] text-[#2D6A4F] border border-[#A3D995] flex items-center justify-center gap-2 min-h-[44px] active:scale-[0.99] transition-all"
              >
                <Bot className="w-4 h-4" />
                <span>Ask Botanist for Fix</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 2. ADDITIONAL INFORMATION & DISEASE SYMPTOMS INPUT (USER INPUT FOR DISEASE) */}
      <div className="bg-white rounded-3xl p-5 border-2 border-[#78C441]/35 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-[#BC4749]" />
              <span>Additional Information & Disease Check</span>
            </h3>
            <p className="text-[11px] text-[#5E6D65]">
              Add any spots, pests, wilting, or care details you notice on this {result.commonName} to check for diseases.
            </p>
          </div>

          {isDictationSupported && (
            <button
              type="button"
              onClick={isDictating ? stopDictation : startDictation}
              className={`w-10 h-10 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shrink-0 transition-all ${
                isDictating
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-[#E8F5E9] text-[#2D6A4F] hover:bg-[#C8E6C9]'
              }`}
              title={isDictating ? 'Stop voice notes' : 'Voice dictate symptoms'}
              aria-label="Voice dictate symptoms"
            >
              {isDictating ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}
        </div>

        <textarea
          value={diseaseNotes}
          onChange={(e) => setDiseaseNotes(e.target.value.slice(0, 350))}
          rows={3}
          placeholder={`Describe symptoms or additional context on this ${result.commonName}: e.g. yellow halos around brown leaf spots, curled new leaves, tiny insects near base, watered yesterday...`}
          className="w-full text-xs font-medium bg-[#F6F8F5] text-[#19201D] placeholder-[#5E6D65]/70 border border-[#E6EBE4] rounded-2xl p-3 focus:outline-none focus:ring-2 focus:ring-[#78C441]"
        />

        {/* Quick tap symptom observations */}
        <div className="flex flex-wrap gap-1.5">
          {[
            'Brown spots with yellow rings',
            'White powdery dust',
            'Curled or distorted leaves',
            'Pests near stem base',
            'Midday wilting',
            'Lower leaves yellowing',
          ].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() =>
                setDiseaseNotes((prev) => (prev ? `${prev}, ${tag}` : tag).slice(0, 350))
              }
              className="text-[11px] font-semibold text-[#19201D] bg-[#F6F8F5] hover:bg-[#E8F5E9] border border-[#E6EBE4] px-2.5 py-1.5 rounded-full transition-colors min-h-[36px]"
            >
              + {tag}
            </button>
          ))}
        </div>

        {diseaseCheckNotice && (
          <div className="p-3 bg-[#FEF3C7] border border-[#FDE68A] rounded-xl text-xs text-[#92400E] font-medium">
            {diseaseCheckNotice}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          {hasCapturedPhoto && onDiagnoseWithCapturedPhoto ? (
            <button
              type="button"
              disabled={isDiagnosingDisease}
              onClick={() =>
                onDiagnoseWithCapturedPhoto(resolvedCropId, result.commonName, diseaseNotes.trim())
              }
              className="touch-target flex-1 py-3 px-4 rounded-2xl font-extrabold text-xs bg-[#1A3B29] hover:bg-[#12281C] disabled:bg-stone-300 text-white shadow-sm flex items-center justify-center gap-2 min-h-[44px] active:scale-[0.99] transition-all"
            >
              {isDiagnosingDisease ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#86EFAC]" />
                  <span>Running Disease Check...</span>
                </>
              ) : (
                <>
                  <FileText className="w-4 h-4 text-[#86EFAC]" />
                  <span>Check This Photo for Diseases</span>
                </>
              )}
            </button>
          ) : null}

          {onScanForDisease && (
            <button
              type="button"
              onClick={() => onScanForDisease(resolvedCropId, result.commonName)}
              className={`touch-target py-3 px-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 min-h-[44px] transition-all active:scale-[0.99] ${
                hasCapturedPhoto
                  ? 'bg-[#F6F8F5] hover:bg-stone-100 text-[#19201D] border border-[#E6EBE4]'
                  : 'flex-1 bg-[#1A3B29] hover:bg-[#12281C] text-white shadow-sm'
              }`}
            >
              <Camera className="w-4 h-4 text-[#78C441]" />
              <span>{hasCapturedPhoto ? 'Take Close-Up Leaf Photo' : 'Scan Leaf for Disease'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. GROWING TIPS & STAGE CARE PROTOCOL */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
            <Sun className="w-4 h-4 text-[#E09F3E]" />
            <span>Growing Tips ({result.growthStage} stage)</span>
          </h3>
          <span className="text-[11px] font-medium text-[#5E6D65]">Tailored Care</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-[#FFFBEB] p-3.5 rounded-2xl border border-[#FEF3C7] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
              <Sun className="w-4 h-4 text-[#D97706]" />
              <span>Sunlight & Exposure</span>
            </div>
            <p className="text-xs text-[#78350F] leading-snug">
              {result.careRecommendations.sunlight}
            </p>
          </div>

          <div className="bg-[#EFF6FF] p-3.5 rounded-2xl border border-[#DBEAFE] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E40AF]">
              <Droplets className="w-4 h-4 text-[#3B82F6]" />
              <span>Watering & Moisture</span>
            </div>
            <p className="text-xs text-[#1E3A8A] leading-snug">
              {result.careRecommendations.watering}
            </p>
          </div>

          <div className="bg-[#F0FDF4] p-3.5 rounded-2xl border border-[#DCFCE7] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#166534]">
              <Layers className="w-4 h-4 text-[#22C55E]" />
              <span>Soil & Nutrition</span>
            </div>
            <p className="text-xs text-[#14532D] leading-snug">
              {result.careRecommendations.soilAndNutrition}
            </p>
          </div>

          <div className="bg-[#FEF2F2] p-3.5 rounded-2xl border border-[#FEE2E2] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#991B1B]">
              <ShieldAlert className="w-4 h-4 text-[#EF4444]" />
              <span>Stage Watchouts</span>
            </div>
            <p className="text-xs text-[#7F1D1D] leading-snug">
              {result.careRecommendations.stageWatchouts}
            </p>
          </div>
        </div>
      </div>

      {/* 4. FIVE-STAGE GROWTH STEPPER & BOTANICAL MARKERS */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
            <Sprout className="w-4 h-4 text-[#2D6A4F]" />
            <span>Growth Stage & Morphological Markers</span>
          </h3>
          <span className="text-[11px] font-bold text-[#2D6A4F]">
            Stage {Math.max(1, currentStageIndex + 1)} of 5
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5 pt-1">
          {STAGES.map((s, idx) => {
            const isCurrent = s.id === result.growthStage;
            const isPast = idx < currentStageIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStageTab(s.id)}
                className={`flex flex-col items-center text-center p-2 rounded-2xl transition-all relative ${
                  isCurrent
                    ? 'bg-[#1A3B29] text-white shadow-md ring-2 ring-[#78C441] ring-offset-1'
                    : isPast
                    ? 'bg-[#D8F3DC]/70 text-[#1A3B29] hover:bg-[#D8F3DC]'
                    : 'bg-[#F6F8F5] text-stone-500 hover:text-stone-700'
                }`}
              >
                <span className="text-base mb-0.5">{s.icon}</span>
                <span className="text-[10px] font-black leading-tight truncate w-full">{s.label}</span>
              </button>
            );
          })}
        </div>

        <div className="bg-[#F6F8F5] p-3.5 rounded-2xl border border-[#E6EBE4] space-y-1">
          <p className="text-xs font-bold text-[#19201D] capitalize">
            {activeStageTab === result.growthStage
              ? `Detected Stage: ${result.growthStage}`
              : `${activeStageTab} stage overview`}
          </p>
          <p className="text-xs text-[#5E6D65] leading-relaxed">{result.stageDescription}</p>
        </div>

        <div className="space-y-1.5 pt-1">
          {result.botanicalFeatures.map((feat, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 text-xs text-[#19201D] bg-[#F6F8F5] p-2.5 rounded-xl border border-[#E6EBE4]"
            >
              <div className="w-5 h-5 rounded-full bg-[#D8F3DC] text-[#2D6A4F] flex items-center justify-center shrink-0 mt-0.5 font-bold text-[10px]">
                {idx + 1}
              </div>
              <span className="leading-snug">{feat}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 4B. COMPANION PLANTING COMPATIBILITY & PEST DETERRENCE */}
      <CompanionMatrixCard
        focusCrop={resolvedCropId || result.commonName}
        onAddCompanion={(compId, compLabel) => {
          saveCustomCrop(compLabel);
          void addGardenPlant({
            id: `plant-${Date.now()}-${compId}`,
            cropId: compId,
            nickname: `Companion ${compLabel}`,
            location: 'bed',
            sunExposure: 'full',
            environment: 'Outdoor Garden',
            plantingDate: new Date().toISOString().slice(0, 10),
            currentStage: 'seedling',
            createdAt: new Date().toISOString(),
          });
        }}
      />

      {/* 4C. PHOTO RECOVERY LOG (when a concern or stress is detected) */}
      {hasHealthConcern && (
        <RecoveryTimelineCard
          plantId={resolvedCropId}
          plantName={result.commonName}
          defaultConcernName={primaryConcernName || ''}
        />
      )}

      {/* 5. OTHER CLOSE LEAF LOOK-ALIKES (>= 60%) */}
      {closeCandidates.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-2.5">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D]">
            Other Close Botanical Candidates
          </h3>
          <div className="space-y-1.5">
            {closeCandidates.map((alt, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs p-2.5 bg-[#F6F8F5] rounded-xl border border-[#E6EBE4]"
              >
                <div>
                  <span className="font-bold text-[#19201D]">{alt.commonName}</span>
                  <span className="italic text-[#5E6D65] ml-1.5">({alt.scientificName})</span>
                </div>
                <span className="text-[11px] font-bold text-[#2D6A4F]">
                  {Math.round(alt.confidence * 100)}% match
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. PRIMARY GARDEN & EXPERT ACTIONS */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={handleAddToGarden}
          disabled={addedToGarden}
          className={`touch-target w-full py-3.5 px-4 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] min-h-[48px] ${
            addedToGarden
              ? 'bg-[#2D6A4F] text-white'
              : 'bg-[#78C441] hover:bg-[#6BB536] text-[#081C11]'
          }`}
        >
          {addedToGarden ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Saved to My Garden</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add {result.commonName} to My Garden</span>
            </>
          )}
        </button>

        {onAskBotanist && (
          <button
            type="button"
            onClick={() => onAskBotanist(result.commonName, result.growthStage)}
            className="touch-target w-full py-3 px-4 rounded-2xl font-bold text-xs bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#2D6A4F] border border-[#A3D995] flex items-center justify-center gap-2 min-h-[44px] transition-all active:scale-[0.98]"
          >
            <Bot className="w-4 h-4 text-[#2D6A4F]" />
            <span>Ask AI Botanist about {result.commonName}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          className="touch-target w-full py-3 px-4 rounded-2xl font-bold text-xs bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center gap-1.5 min-h-[44px] transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Scan Another Plant</span>
        </button>
      </div>
    </div>
  );
}
