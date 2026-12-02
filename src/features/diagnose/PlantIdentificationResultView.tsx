// T-085: Plant Species & Growth Stage Identification Result View
// Displays complete botanical classification from seedling to mature plant,
// stage progress tracker, botanical markers, and stage-specific care recommendations.
import React, { useState } from 'react';
import {
  Sprout,
  CheckCircle2,
  AlertTriangle,
  Sun,
  Droplets,
  Layers,
  ShieldAlert,
  Volume2,
  VolumeX,
  Plus,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Heart,
  Bot,
  ExternalLink,
  ChevronRight,
  Stethoscope,
} from 'lucide-react';
import type { PlantIdentificationResult, PlantLifeStage } from '@verdescan/shared';
import { addGardenPlant, saveCustomCrop } from '../../lib/garden';
import { triggerHaptic } from '../../lib/haptics';

export interface PlantIdentificationResultViewProps {
  result: PlantIdentificationResult;
  thumbnailUrl?: string | null;
  onReset: () => void;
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

export function PlantIdentificationResultView({
  result,
  thumbnailUrl,
  onReset,
  onScanForDisease,
  onAskBotanist,
}: PlantIdentificationResultViewProps) {
  const [isReadingAloud, setIsReadingAloud] = useState(false);
  const [addedToGarden, setAddedToGarden] = useState(false);
  const [activeStageTab, setActiveStageTab] = useState<PlantLifeStage>(result.growthStage);

  // Audio Guidance
  const toggleSpeech = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      return;
    }

    const care = result.careRecommendations;
    const text = `Identified plant: ${result.commonName}, scientific name ${result.scientificName}, family ${result.family}. Detected growth stage: ${result.growthStage}. ${result.stageDescription}. Sunlight needs: ${care.sunlight}. Watering: ${care.watering}. Stage watchouts: ${care.stageWatchouts}.`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.95;
    utterance.onend = () => setIsReadingAloud(false);
    utterance.onerror = () => setIsReadingAloud(false);
    window.speechSynthesis.speak(utterance);
    setIsReadingAloud(true);
  };

  // Add to Garden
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
      createdAt: new Date().toISOString(),
    });

    setAddedToGarden(true);
    setTimeout(() => setAddedToGarden(false), 4000);
  };

  const currentStageIndex = STAGES.findIndex((s) => s.id === result.growthStage);

  return (
    <div className="space-y-4 pb-6 animate-in fade-in slide-in-from-bottom-2">
      {/* 1. HERO HEADER: PLANT TAXONOMY & CONFIDENCE */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm relative overflow-hidden">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-[#D8F3DC] text-[#1A3B29] text-[11px] font-extrabold px-3 py-1 rounded-full flex items-center gap-1 shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#2D6A4F]" />
                <span>{Math.round(result.confidence * 100)}% Botanical Match</span>
              </span>

              {result.isSeedling && (
                <span className="bg-[#FEF3C7] text-[#92400E] text-[11px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Sprout className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>Seedling / Sprout Phase</span>
                </span>
              )}

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  result.healthAssessment === 'healthy'
                    ? 'bg-[#E8F5E9] text-[#2D6A4F]'
                    : result.healthAssessment === 'attention_needed'
                    ? 'bg-[#FFF3E0] text-[#E65100]'
                    : 'bg-[#FFEBEE] text-[#C62828]'
                }`}
              >
                ● {result.healthAssessment === 'healthy' ? 'Healthy Foliage' : result.healthAssessment}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-[#19201D] tracking-tight truncate pt-1">
              {result.commonName}
            </h2>

            <p className="text-xs font-serif italic text-[#5E6D65]">
              {result.scientificName} &bull; <span className="font-sans not-italic">{result.family}</span>
            </p>
          </div>

          {/* Action pills: Voice read & Image thumb */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            {thumbnailUrl && (
              <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-[#E6EBE4] shadow-xs bg-stone-100">
                <img
                  src={thumbnailUrl}
                  alt={result.commonName}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <button
              type="button"
              onClick={toggleSpeech}
              className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                isReadingAloud ? 'bg-[#E09F3E] text-white animate-pulse' : 'bg-stone-100 text-[#19201D] hover:bg-stone-200'
              }`}
              title="Read identification aloud"
            >
              {isReadingAloud ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {result.healthNotes && (
          <p className="mt-3 text-xs text-[#5E6D65] bg-[#F6F8F5] p-2.5 rounded-xl border border-[#E6EBE4]">
            <span className="font-bold text-[#19201D]">Foliar Health: </span>
            {result.healthNotes}
          </p>
        )}
      </div>

      {/* 2. FIVE-STAGE GROWTH STEPPER (Seedling to Mature) */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">🌱</span>
            <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D]">
              Growth Stage Identification
            </h3>
          </div>
          <span className="text-[11px] font-bold text-[#2D6A4F] bg-[#D8F3DC] px-2.5 py-0.5 rounded-full">
            Stage {currentStageIndex + 1} of 5 ({Math.round(result.stageConfidence * 100)}% Confidence)
          </span>
        </div>

        {/* Stepper bar */}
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
                    : 'bg-[#F6F8F5] text-stone-400 hover:text-stone-600'
                }`}
              >
                <span className="text-base mb-0.5">{s.icon}</span>
                <span className="text-[10px] font-black leading-tight truncate w-full">{s.label}</span>
                {isCurrent && (
                  <span className="absolute -top-1.5 right-1 w-3 h-3 rounded-full bg-[#78C441] border border-white" />
                )}
              </button>
            );
          })}
        </div>

        {/* Highlighted Stage Callout */}
        <div className="bg-[#F6F8F5] p-3.5 rounded-2xl border border-[#E6EBE4] space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#19201D] capitalize flex items-center gap-1.5">
              <span>{STAGES.find((s) => s.id === activeStageTab)?.icon}</span>
              <span>
                {activeStageTab === result.growthStage
                  ? `Current Detected Stage: ${result.growthStage.toUpperCase()}`
                  : `Stage Overview: ${activeStageTab.toUpperCase()}`}
              </span>
            </span>
            {activeStageTab === result.growthStage && (
              <span className="text-[10px] text-[#2D6A4F] font-extrabold uppercase tracking-wide">
                Active Specimen
              </span>
            )}
          </div>
          <p className="text-xs text-[#5E6D65] leading-relaxed">
            {result.stageDescription}
          </p>
        </div>
      </div>

      {/* 3. BOTANICAL MARKERS & MORPHOLOGY */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-3">
        <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-[#78C441]" />
          <span>Diagnostic Botanical Markers</span>
        </h3>
        <p className="text-[11px] text-[#5E6D65]">
          Physical anatomical traits observed on this specimen confirming species and maturity stage:
        </p>

        <div className="space-y-2">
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

      {/* 4. STAGE-SPECIFIC AGRONOMIC CARE ADVICE */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
            <Sun className="w-4 h-4 text-[#E09F3E]" />
            <span>Care Protocol for {result.growthStage} stage</span>
          </h3>
          <span className="text-[10px] text-[#5E6D65]">Tailored Agronomy</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Sunlight */}
          <div className="bg-[#FFFBEB] p-3.5 rounded-2xl border border-[#FEF3C7] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#92400E]">
              <Sun className="w-4 h-4 text-[#D97706]" />
              <span>Sunlight & Exposure</span>
            </div>
            <p className="text-xs text-[#78350F] leading-snug">
              {result.careRecommendations.sunlight}
            </p>
          </div>

          {/* Watering */}
          <div className="bg-[#EFF6FF] p-3.5 rounded-2xl border border-[#DBEAFE] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1E40AF]">
              <Droplets className="w-4 h-4 text-[#3B82F6]" />
              <span>Watering & Moisture</span>
            </div>
            <p className="text-xs text-[#1E3A8A] leading-snug">
              {result.careRecommendations.watering}
            </p>
          </div>

          {/* Soil & Nutrition */}
          <div className="bg-[#F0FDF4] p-3.5 rounded-2xl border border-[#DCFCE7] space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#166534]">
              <Layers className="w-4 h-4 text-[#22C55E]" />
              <span>Soil & Nutrition</span>
            </div>
            <p className="text-xs text-[#14532D] leading-snug">
              {result.careRecommendations.soilAndNutrition}
            </p>
          </div>

          {/* Watchouts */}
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

      {/* 5. ALTERNATIVE SPECIES MATCHES (IF ANY) */}
      {result.alternativeMatches && result.alternativeMatches.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-2.5">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D]">
            Alternative Taxonomic Candidates
          </h3>
          <div className="space-y-1.5">
            {result.alternativeMatches.map((alt, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs p-2.5 bg-[#F6F8F5] rounded-xl border border-[#E6EBE4]"
              >
                <div>
                  <span className="font-bold text-[#19201D]">{alt.commonName}</span>
                  <span className="italic text-stone-500 ml-1.5">({alt.scientificName})</span>
                </div>
                <span className="text-[11px] font-mono text-stone-500 bg-white px-2 py-0.5 rounded border border-[#E6EBE4]">
                  {Math.round(alt.confidence * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. PRIMARY ACTION BUTTONS */}
      <div className="space-y-2.5 pt-2">
        {/* Add to Garden Button */}
        <button
          type="button"
          onClick={handleAddToGarden}
          disabled={addedToGarden}
          className={`w-full py-3.5 px-4 rounded-2xl font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.98] ${
            addedToGarden
              ? 'bg-[#2D6A4F] text-white'
              : 'bg-[#78C441] hover:bg-[#6BB536] text-white'
          }`}
        >
          {addedToGarden ? (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>Added to My Garden! ✓</span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add {result.commonName} to My Garden Plant List</span>
            </>
          )}
        </button>

        {/* Scan for Disease Cross-link */}
        {onScanForDisease && (
          <button
            type="button"
            onClick={() => onScanForDisease(result.suggestedCropId || result.commonName, result.commonName)}
            className="w-full py-3 px-4 rounded-2xl font-bold text-xs bg-white hover:bg-stone-50 text-[#19201D] border border-[#E6EBE4] flex items-center justify-center gap-2 shadow-xs transition-all active:scale-[0.98]"
          >
            <Stethoscope className="w-4 h-4 text-[#BC4749]" />
            <span>Scan this {result.commonName} for Diseases & Pests</span>
          </button>
        )}

        {/* Ask AI Botanist Button */}
        {onAskBotanist && (
          <button
            type="button"
            onClick={() => onAskBotanist(result.commonName, result.growthStage)}
            className="w-full py-3 px-4 rounded-2xl font-bold text-xs bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#2D6A4F] border border-[#A3D995] flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <Bot className="w-4 h-4 text-[#2D6A4F]" />
            <span>Ask AI Botanist about this {result.commonName} ({result.growthStage})</span>
          </button>
        )}

        {/* New Scan Reset */}
        <button
          type="button"
          onClick={onReset}
          className="w-full py-3 px-4 rounded-2xl font-bold text-xs bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center gap-1.5 transition-all"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Identify Another Plant / Specimen</span>
        </button>
      </div>
    </div>
  );
}
