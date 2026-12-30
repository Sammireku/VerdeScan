// Photo Recovery Timeline & Organic Treatment Tracker Card
// Side-by-side Day 0 vs Latest comparison using EXIF-stripped canvas-compressed local photos.
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Camera,
  CheckCircle2,
  TrendingUp,
  Minus,
  AlertTriangle,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  X,
} from 'lucide-react';
import {
  getRecoveryEntriesForPlant,
  addRecoveryEntry,
  deleteRecoveryEntry,
  subscribeRecovery,
  type RecoveryLogEntry,
  type RecoveryStatus,
} from '../../lib/recovery';
import { processImageFile } from '../../lib/image';
import { triggerHaptic } from '../../lib/haptics';

export interface RecoveryTimelineCardProps {
  plantId: string;
  plantName: string;
  defaultConcernName?: string;
}

const STATUS_META: Record<
  RecoveryStatus,
  { label: string; badge: string; icon: React.ComponentType<{ className?: string }> }
> = {
  improving: {
    label: 'Improving',
    badge: 'bg-[#D8F3DC] text-[#15803D]',
    icon: TrendingUp,
  },
  steady: {
    label: 'Steady',
    badge: 'bg-[#FEF3DC] text-[#B45309]',
    icon: Minus,
  },
  worsening: {
    label: 'Needs Care',
    badge: 'bg-[#FEE2E2] text-[#B91C1C]',
    icon: AlertTriangle,
  },
  resolved: {
    label: 'Recovered',
    badge: 'bg-[#1B663E] text-white',
    icon: CheckCircle2,
  },
};

const QUICK_TREATMENTS = [
  'Pruned affected lower leaves',
  'Switched to morning base watering',
  'Rinsed leaf undersides with water',
  'Added clean straw mulch barrier',
  'Top-dressed with organic compost',
];

export function RecoveryTimelineCard({
  plantId,
  plantName,
  defaultConcernName = '',
}: RecoveryTimelineCardProps) {
  const [entries, setEntries] = useState<RecoveryLogEntry[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [concernName, setConcernName] = useState(defaultConcernName);
  const [treatmentApplied, setTreatmentApplied] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<RecoveryStatus>('improving');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = useCallback(() => {
    setEntries(getRecoveryEntriesForPlant(plantId));
  }, [plantId]);

  useEffect(() => {
    load();
    return subscribeRecovery(load);
  }, [load]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessingPhoto(true);
    try {
      // Strip EXIF GPS metadata & downscale via HTML Canvas
      const processed = await processImageFile(file, 640);
      setPhotoDataUrl(`data:image/jpeg;base64,${processed.base64}`);
    } catch {
      // ignore invalid photo
    } finally {
      setIsProcessingPhoto(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!concernName.trim() && !treatmentApplied.trim() && !photoDataUrl) return;
    triggerHaptic('success');
    addRecoveryEntry({
      plantId,
      plantName,
      concernName: concernName.trim() || 'Leaf health check',
      treatmentApplied: treatmentApplied.trim() || 'Observed & monitored',
      status,
      notes: notes.trim(),
      photoDataUrl,
    });
    setTreatmentApplied('');
    setNotes('');
    setPhotoDataUrl(undefined);
    setStatus('improving');
    setIsFormOpen(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const photoEntries = entries.filter((e) => Boolean(e.photoDataUrl));
  const baselinePhoto = photoEntries[0];
  const latestPhoto = photoEntries.length >= 2 ? photoEntries[photoEntries.length - 1] : null;
  const daysBetween =
    baselinePhoto && latestPhoto
      ? Math.max(
          1,
          Math.round((latestPhoto.createdAt - baselinePhoto.createdAt) / (1000 * 60 * 60 * 24))
        )
      : 0;

  return (
    <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#1B663E]" />
            <span>Recovery Timeline &amp; Treatments</span>
          </h3>
          <p className="text-[11px] text-[#5E6D65] mt-0.5">
            Compare follow-up leaf photos side-by-side over 7–14 days after organic care.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setIsFormOpen((v) => !v);
          }}
          className="shrink-0 text-xs font-extrabold px-3 py-2 rounded-xl bg-[#1A3B29] hover:bg-[#143021] text-white inline-flex items-center gap-1 min-h-[38px]"
        >
          {isFormOpen ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{isFormOpen ? 'Close' : 'Log Check'}</span>
        </button>
      </div>

      {/* Side-by-side Day 0 vs Latest Photo Comparison */}
      {baselinePhoto && latestPhoto && (
        <div className="rounded-2xl bg-[#F3FAF6] border border-[#CCE6D7] p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#1A3B29]">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#1B663E]" />
              <span>Side-by-side progress ({daysBetween}d apart)</span>
            </span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${STATUS_META[latestPhoto.status].badge}`}>
              {STATUS_META[latestPhoto.status].label}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <div className="aspect-square rounded-xl overflow-hidden border border-[#DCEAE1] bg-stone-100">
                <img
                  src={baselinePhoto.photoDataUrl}
                  alt="Baseline leaf photo"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[10.5px] font-bold text-[#5E6D65] text-center">
                Day 0 · {baselinePhoto.loggedAt}
              </p>
            </div>
            <div className="space-y-1">
              <div className="aspect-square rounded-xl overflow-hidden border border-[#1B663E]/40 bg-stone-100">
                <img
                  src={latestPhoto.photoDataUrl}
                  alt="Latest follow-up leaf photo"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[10.5px] font-bold text-[#1B663E] text-center">
                Latest · {latestPhoto.loggedAt}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Add Recovery Entry Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-[#FBF8F1] border border-[#EFE9DB] p-3.5 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={concernName}
              onChange={(e) => setConcernName(e.target.value)}
              placeholder="Concern (e.g. Early Blight spots)"
              className="w-full text-xs font-medium bg-white border border-[#DFD6C6] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1B663E]"
            />
            <input
              type="text"
              value={treatmentApplied}
              onChange={(e) => setTreatmentApplied(e.target.value)}
              placeholder="Organic fix applied"
              className="w-full text-xs font-medium bg-white border border-[#DFD6C6] rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#1B663E]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_TREATMENTS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTreatmentApplied(item)}
                className="text-[10.5px] font-semibold bg-white hover:bg-[#E6F4EC] border border-[#DFD6C6] text-[#19201D] px-2.5 py-1 rounded-full min-h-[32px]"
              >
                + {item}
              </button>
            ))}
          </div>

          {/* Status buttons */}
          <div className="grid grid-cols-4 gap-1.5">
            {(['improving', 'steady', 'worsening', 'resolved'] as RecoveryStatus[]).map((st) => {
              const active = status === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`text-[10.5px] font-bold py-2 px-1.5 rounded-xl border transition-colors min-h-[36px] ${
                    active
                      ? 'bg-[#1B663E] text-white border-[#1B663E]'
                      : 'bg-white text-[#5E6D65] border-[#DFD6C6]'
                  }`}
                >
                  {STATUS_META[st].label}
                </button>
              );
            })}
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional observation (new leaves clear, spots stopped spreading...)"
            className="w-full text-xs font-medium bg-white border border-[#DFD6C6] rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-[#1B663E]"
          />

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B663E] bg-white border border-[#CCE6D7] hover:bg-[#E6F4EC] px-3 py-2 rounded-xl cursor-pointer min-h-[40px]">
              {isProcessingPhoto ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              <span>{photoDataUrl ? 'Replace Photo' : 'Add Leaf Photo'}</span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              className="text-xs font-extrabold bg-[#78C441] hover:bg-[#6BB536] text-[#081C11] px-4 py-2 rounded-xl min-h-[40px]"
            >
              Save Follow-Up
            </button>
          </div>

          {photoDataUrl && (
            <div className="relative w-24 h-24 rounded-xl overflow-hidden border border-[#CCE6D7]">
              <img src={photoDataUrl} alt="Selected follow-up preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setPhotoDataUrl(undefined)}
                aria-label="Remove photo"
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center text-[10px]"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </form>
      )}

      {/* Timeline Entries */}
      {entries.length === 0 ? (
        <p className="text-xs text-[#6B7280] bg-[#F6F8F5] rounded-2xl p-3.5 border border-dashed border-[#D1D5DB] text-center">
          No recovery checks logged yet. Tap <strong>Log Check</strong> to save Day 0 and track leaf improvement over time.
        </p>
      ) : (
        <div className="space-y-2">
          {entries.slice().reverse().map((entry) => {
            const meta = STATUS_META[entry.status];
            const Icon = meta.icon;
            return (
              <div
                key={entry.id}
                className="flex items-start gap-3 bg-[#F6F8F5] rounded-2xl p-3 border border-[#E6EBE4]"
              >
                {entry.photoDataUrl ? (
                  <img
                    src={entry.photoDataUrl}
                    alt={entry.concernName}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#DCEAE1]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#E6F4EC] text-[#1B663E] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                )}

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${meta.badge}`}>
                      {meta.label}
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#6B7280]">
                      {entry.loggedAt}
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-[#19201D] truncate">
                    {entry.concernName}
                  </p>
                  <p className="text-[11px] text-[#2D6A4F] font-semibold">
                    Fix: {entry.treatmentApplied}
                  </p>
                  {entry.notes && (
                    <p className="text-[11px] text-[#5E6D65] leading-snug">{entry.notes}</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    deleteRecoveryEntry(entry.id);
                  }}
                  aria-label="Delete recovery entry"
                  className="text-stone-300 hover:text-[#BC4749] p-1 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
