// T-090: Log Plant Growth Milestone Modal with Photo Capture, EXIF Stripping,
// Stage Classification, and AI-Powered Vision Analysis via /api/plant/identify
import React, { useState, useRef } from 'react';
import {
  Camera,
  Upload,
  Calendar,
  Sparkles,
  Loader2,
  Trash2,
  Mic,
  MicOff,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sprout,
  X,
} from 'lucide-react';
import type { Plant, PlantGrowthMilestone, PlantLifeStage } from '@verdescan/shared';
import { processImageFile } from '../../lib/image';
import { useVoiceDictation } from '../../lib/speech';
import { triggerHaptic } from '../../lib/haptics';
import { identifyPlantSpecies } from '../../lib/plant-identification';

export interface LogMilestoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  plant: Plant;
  initialStage?: PlantLifeStage;
  onSaveMilestone: (milestone: PlantGrowthMilestone) => Promise<void>;
}

const STAGE_OPTIONS: Array<{
  id: PlantLifeStage;
  label: string;
  icon: string;
  presets: string[];
}> = [
  {
    id: 'seedling',
    label: 'Seedling',
    icon: '🌱',
    presets: [
      'Cotyledons Opened',
      'First True Leaves Formed',
      'Strong Hypocotyl Vigor',
      'Pricked Out / Transplanted',
    ],
  },
  {
    id: 'vegetative',
    label: 'Vegetative',
    icon: '🌿',
    presets: [
      'Active Foliar Expansion',
      'First Lateral Side Branches',
      'Stout Center Leader Growth',
      'Bottom Leaves Pruned',
    ],
  },
  {
    id: 'flowering',
    label: 'Flowering',
    icon: '🌸',
    presets: [
      'Flower Bud Clusters Visible',
      'First Blossom Anthesis',
      'Full Floral Bloom & Pollination',
      'Petals Dropping / Ovary Swelling',
    ],
  },
  {
    id: 'fruiting',
    label: 'Fruiting',
    icon: '🍅',
    presets: [
      'Fruit Set Initiated',
      'Pods / Berries Sizing Rapidly',
      'Breaker Blush Color Transition',
      'Firm Calyx & Pedicel Development',
    ],
  },
  {
    id: 'mature',
    label: 'Mature',
    icon: '🌳',
    presets: [
      'Peak Harvest Readiness',
      'Full Varietal Coloration & Gloss',
      'Woody Base Stem Lignification',
      'Seed Saving & Final Picking',
    ],
  },
];

export function LogMilestoneModal({
  isOpen,
  onClose,
  plant,
  initialStage,
  onSaveMilestone,
}: LogMilestoneModalProps) {
  const [selectedStage, setSelectedStage] = useState<PlantLifeStage>(
    initialStage || plant.currentStage || 'vegetative'
  );
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [heightCm, setHeightCm] = useState<string>('');
  const [healthStatus, setHealthStatus] = useState<'healthy' | 'attention_needed' | 'stressed'>('healthy');
  const [loggedDate, setLoggedDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Photo state
  const [photoBlob, setPhotoBlob] = useState<Blob | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);

  // AI analysis state
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  const [aiDetectedFeatures, setAiDetectedFeatures] = useState<string[]>([]);
  const [aiConfidence, setAiConfidence] = useState<number | undefined>(undefined);
  const [aiMessage, setAiMessage] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Voice dictation for notes
  const {
    isListening: isNotesDictating,
    startListening: startNotesDictation,
    stopListening: stopNotesDictation,
    isSupported: isDictationSupported,
  } = useVoiceDictation((txt) => {
    setNotes((prev) => (prev ? `${prev} ${txt}` : txt).slice(0, 400));
  });

  if (!isOpen) return null;

  const currentStageConfig = STAGE_OPTIONS.find((s) => s.id === selectedStage) || STAGE_OPTIONS[1];

  // Photo input handling (EXIF clean)
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingPhoto(true);
    setErrorMessage(null);
    try {
      const processed = await processImageFile(file);
      const preview = URL.createObjectURL(processed.blob);
      setPhotoBlob(processed.blob);
      setPhotoPreview(preview);
      setPhotoBase64(processed.base64);
      triggerHaptic('tap');
    } catch {
      setErrorMessage('Could not process photo. Please choose another image.');
    } finally {
      setIsProcessingPhoto(false);
      e.target.value = '';
    }
  };

  const handleClearPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoBlob(null);
    setPhotoPreview(null);
    setPhotoBase64(null);
    setAiDetectedFeatures([]);
    setAiConfidence(undefined);
    setAiMessage(null);
  };

  // AI stage & feature detection via /api/plant/identify
  const handleAiIdentify = async () => {
    if (!photoBase64 && !notes) {
      setErrorMessage('Please upload a plant photo or enter observations first.');
      return;
    }

    setIsAiAnalyzing(true);
    setErrorMessage(null);
    triggerHaptic('tap');

    try {
      const result = await identifyPlantSpecies({
        base64: photoBase64 || undefined,
        mimeType: 'image/jpeg',
        notes: notes || plant.nickname || plant.cropId,
        stageHint: selectedStage,
        location: plant.environment || 'Garden Bed',
      });

      if (result) {
        setSelectedStage(result.growthStage);
        setAiConfidence(result.stageConfidence);
        setAiDetectedFeatures(result.botanicalFeatures || []);
        setHealthStatus(result.healthAssessment || 'healthy');

        // If title is empty, suggest a good title
        if (!title.trim()) {
          const autoTitle = `${result.growthStage.charAt(0).toUpperCase() + result.growthStage.slice(1)}: ${
            result.botanicalFeatures[0] || 'Vigorous Growth'
          }`;
          setTitle(autoTitle.slice(0, 50));
        }

        setAiMessage(
          `AI Identified: ${result.commonName} in ${result.growthStage.toUpperCase()} stage (${Math.round(
            result.stageConfidence * 100
          )}% confidence).`
        );
        triggerHaptic('success');
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'AI identification failed.');
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMessage('Please provide a milestone title.');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    const milestone: PlantGrowthMilestone = {
      id: `milestone-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      plantId: plant.id,
      stage: selectedStage,
      title: title.trim(),
      notes: notes.trim() || undefined,
      photoUrl: photoPreview || undefined,
      heightCm: heightCm ? parseFloat(heightCm) : undefined,
      healthStatus,
      aiIdentified: Boolean(aiConfidence),
      aiConfidence,
      aiBotanicalFeatures: aiDetectedFeatures.length > 0 ? aiDetectedFeatures : undefined,
      loggedAt: loggedDate,
      createdAt: new Date().toISOString(),
    };

    try {
      await onSaveMilestone(milestone);
      triggerHaptic('success');
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not save milestone.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 cursor-pointer animate-in fade-in"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-lg p-5 sm:p-6 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto cursor-default"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6EBE4] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#D8F3DC] text-[#2D6A4F] flex items-center justify-center">
              <Sprout className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-[#19201D] leading-tight">
                Log Growth Milestone
              </h3>
              <p className="text-[11px] text-[#5E6D65]">
                {plant.nickname || 'My Plant'} &bull; {plant.cropVariety || plant.cropId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center text-xs font-bold"
          >
            ✕
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-[#FEE2E2] border border-[#FCA5A5] rounded-xl text-xs text-[#BC4749] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 1. PHOTO CAPTURE & EXIF STRIPPING */}
        <div className="space-y-1.5">
          <label className="text-xs font-black text-[#19201D] flex items-center justify-between">
            <span>Milestone Photo</span>
            <span className="text-[10px] text-[#2D6A4F] font-semibold">EXIF Clean • Offline Cached</span>
          </label>

          {photoPreview ? (
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-stone-100 border border-[#E6EBE4] shadow-xs group">
              <img src={photoPreview} alt="Milestone Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={handleClearPhoto}
                className="absolute top-2 right-2 bg-black/75 hover:bg-[#BC4749] text-white p-2 rounded-xl transition-all shadow-md"
                title="Remove photo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                <span>📸 Attached Photo</span>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#CBD5E1] hover:border-[#78C441] rounded-2xl p-6 text-center cursor-pointer transition-all bg-[#F8FAFC] hover:bg-[#F0FDF4] space-y-2"
            >
              <div className="w-12 h-12 rounded-full bg-[#E8F5E9] text-[#2D6A4F] mx-auto flex items-center justify-center">
                {isProcessingPhoto ? <Loader2 className="w-6 h-6 animate-spin" /> : <Camera className="w-6 h-6" />}
              </div>
              <p className="text-xs font-extrabold text-[#19201D]">
                Take Photo or Choose from Gallery
              </p>
              <p className="text-[10px] text-[#64748B]">
                Captures growth stage, stem height &amp; visible leaf markers
              </p>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoUpload}
            className="hidden"
          />

          {/* AI Identify Trigger Button */}
          {photoPreview && (
            <div className="pt-1">
              <button
                type="button"
                onClick={handleAiIdentify}
                disabled={isAiAnalyzing}
                className="w-full py-2.5 px-3 bg-[#E8F5E9] hover:bg-[#D8F3DC] text-[#2D6A4F] border border-[#A3D995] rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-60 shadow-2xs"
              >
                {isAiAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Analyzing Image via /api/plant/identify...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#2D6A4F]" />
                    <span>Detect Stage &amp; Botanical Markers with AI</span>
                  </>
                )}
              </button>

              {aiMessage && (
                <div className="mt-2 p-2.5 bg-[#D8F3DC]/70 border border-[#A3D995] rounded-xl text-[11px] text-[#1A3B29] font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2D6A4F] shrink-0" />
                  <span>{aiMessage}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. DEVELOPMENTAL GROWTH STAGE SELECTOR */}
        <div className="space-y-1.5">
          <label className="text-xs font-black text-[#19201D] flex items-center justify-between">
            <span>Growth Stage</span>
            <span className="text-[10px] text-[#5E6D65]">Select developmental phase</span>
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {STAGE_OPTIONS.map((st) => {
              const isSelected = st.id === selectedStage;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    setSelectedStage(st.id);
                  }}
                  className={`p-2 rounded-2xl flex flex-col items-center text-center transition-all touch-target ${
                    isSelected
                      ? 'bg-[#1A3B29] text-white shadow-md ring-2 ring-[#78C441]'
                      : 'bg-[#F6F8F5] text-stone-600 hover:bg-[#EBF0E9]'
                  }`}
                >
                  <span className="text-base">{st.icon}</span>
                  <span className="text-[10px] font-black leading-tight truncate w-full mt-0.5">
                    {st.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. MILESTONE TITLE WITH PRESET SHORTCUTS */}
        <div className="space-y-1.5">
          <label className="text-xs font-black text-[#19201D] flex items-center gap-1">
            <span>Milestone Title</span>
            <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. First flower cluster emerged, 15cm height reached..."
            className="w-full text-xs font-bold bg-[#F6F8F5] border border-[#E6EBE4] rounded-xl px-3 py-2.5 min-h-[44px] focus:ring-2 focus:ring-[#78C441] focus:outline-none"
          />

          {/* Quick preset suggestions */}
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {currentStageConfig.presets.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTitle(preset)}
                className="text-[10px] font-semibold text-[#5E6D65] bg-[#F6F8F5] hover:bg-[#EBF0E9] border border-[#E6EBE4] px-2.5 py-1 rounded-full transition-colors"
              >
                + {preset}
              </button>
            ))}
          </div>
        </div>

        {/* 4. DATE & HEIGHT INPUTS */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-[#19201D] flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#78C441]" />
              <span>Observation Date</span>
            </label>
            <input
              type="date"
              required
              value={loggedDate}
              onChange={(e) => setLoggedDate(e.target.value)}
              className="w-full text-xs font-bold bg-[#F6F8F5] border border-[#E6EBE4] rounded-xl px-3 py-2.5 min-h-[44px] focus:ring-2 focus:ring-[#78C441] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#19201D] flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[#78C441]" />
              <span>Plant Height (cm)</span>
            </label>
            <input
              type="number"
              step="0.5"
              min="0"
              placeholder="e.g. 18"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full text-xs font-bold bg-[#F6F8F5] border border-[#E6EBE4] rounded-xl px-3 py-2.5 min-h-[44px] focus:ring-2 focus:ring-[#78C441] focus:outline-none"
            />
          </div>
        </div>

        {/* 5. HEALTH STATUS */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[#19201D]">Observed Health Status</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'healthy', label: 'Healthy & Vigorous', color: 'bg-[#E8F5E9] text-[#2D6A4F] border-[#A3D995]' },
              { id: 'attention_needed', label: 'Attention Needed', color: 'bg-[#FFF3E0] text-[#E65100] border-[#FFCC80]' },
              { id: 'stressed', label: 'Stress / Symptoms', color: 'bg-[#FFEBEE] text-[#C62828] border-[#FFCDD2]' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setHealthStatus(st.id as typeof healthStatus)}
                className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all touch-target text-center ${
                  healthStatus === st.id ? `${st.color} ring-2 ring-offset-1 ring-current` : 'bg-[#F6F8F5] text-stone-500 border-[#E6EBE4]'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>

        {/* 6. OBSERVATIONS & NOTES (WITH VOICE DICTATION) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-[#19201D]">Field Observations &amp; Notes</label>
            <div className="flex items-center gap-1.5">
              {isDictationSupported && (
                <button
                  type="button"
                  onClick={isNotesDictating ? stopNotesDictation : startNotesDictation}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 transition-all ${
                    isNotesDictating
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-[#E8F5E9] text-[#2D6A4F] hover:bg-[#C8E6C9]'
                  }`}
                >
                  {isNotesDictating ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                  <span>{isNotesDictating ? 'Listening...' : 'Voice Dictate'}</span>
                </button>
              )}
              <span className="text-[10px] text-[#5E6D65] font-mono">{notes.length}/400</span>
            </div>
          </div>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, 400))}
            placeholder="Record changes in leaf color, new nodes, watering adjustments, fertilizer feeding..."
            className="w-full text-xs font-medium bg-[#F6F8F5] border border-[#E6EBE4] rounded-xl p-3 focus:ring-2 focus:ring-[#78C441] focus:outline-none"
          />
        </div>

        {/* 7. ACTION BUTTONS */}
        <div className="flex gap-2 pt-2 border-t border-[#E6EBE4]">
          <button
            type="submit"
            disabled={isSaving || !title.trim()}
            className="touch-target flex-1 bg-[#78C441] hover:bg-[#6BB536] disabled:bg-stone-300 text-white font-extrabold text-xs py-3.5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-1.5 min-h-[44px]"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Milestone...</span>
              </>
            ) : (
              <span>Save Growth Milestone</span>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="touch-target px-4 bg-stone-100 hover:bg-stone-200 text-stone-700 font-bold text-xs rounded-2xl min-h-[44px]"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
