// Companion Planting Compatibility Matrix & Seasonal Rotation Planner Card
// Driven by @verdescan/kb companion-matrix database for natural organic pest deterrence.
import React, { useMemo, useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Sprout,
  Plus,
  Check,
  Grid,
} from 'lucide-react';
import {
  COMPANION_CROPS,
  getCompanionProfile,
  getCompatibility,
  getGardenCompanionMatrix,
  buildSeasonalRotationPlan,
} from '@verdescan/kb';
import { triggerHaptic } from '../lib/haptics';

export interface CompanionMatrixCardProps {
  /** Single focus crop (e.g. from PlantDetailView or PlantIdentificationResultView) */
  focusCrop?: string;
  /** Optional list of crops already in the user's garden for live conflict/synergy detection */
  gardenCropNames?: string[];
  /** Optional callback to add a recommended companion directly to My Garden */
  onAddCompanion?: (cropId: string, label: string) => void;
  /** Compact mode hides the full interactive matrix grid toggle */
  compact?: boolean;
}

export function CompanionMatrixCard({
  focusCrop,
  gardenCropNames = [],
  onAddCompanion,
  compact = false,
}: CompanionMatrixCardProps) {
  const [viewMode, setViewMode] = useState<'insights' | 'matrix' | 'rotation'>('insights');
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const focusProfile = useMemo(() => getCompanionProfile(focusCrop), [focusCrop]);

  const activeCropNames = useMemo(() => {
    if (gardenCropNames.length > 0) return gardenCropNames;
    if (focusProfile) return [focusProfile.id];
    return ['tomato', 'pepper', 'cabbage', 'maize'];
  }, [gardenCropNames, focusProfile]);

  const matrixData = useMemo(
    () => getGardenCompanionMatrix(activeCropNames),
    [activeCropNames]
  );

  const rotationPlan = useMemo(
    () => buildSeasonalRotationPlan(focusProfile ? [focusProfile.id] : activeCropNames),
    [focusProfile, activeCropNames]
  );

  const matrixCrops = useMemo(() => {
    if (matrixData.profiles.length >= 3) return matrixData.profiles.slice(0, 6);
    const seed = focusProfile
      ? [focusProfile.id, ...focusProfile.goodCompanions.slice(0, 3), ...focusProfile.avoidCompanions.slice(0, 2)]
      : ['tomato', 'basil', 'marigold', 'onion', 'cabbage', 'beans'];
    const seen = new Set<string>();
    return seed
      .map((id) => COMPANION_CROPS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => {
        if (!c || seen.has(c.id)) return false;
        seen.add(c.id);
        return true;
      });
  }, [matrixData.profiles, focusProfile]);

  const handleQuickAdd = (cropId: string, label: string) => {
    triggerHaptic('success');
    setAddedIds((prev) => (prev.includes(cropId) ? prev : [...prev, cropId]));
    onAddCompanion?.(cropId, label);
  };

  // Single-crop companion summary when inside PlantDetail / Identify
  const goodForFocus = useMemo(() => {
    if (!focusProfile) return [];
    return focusProfile.goodCompanions
      .map((id) => COMPANION_CROPS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [focusProfile]);

  const avoidForFocus = useMemo(() => {
    if (!focusProfile) return [];
    return focusProfile.avoidCompanions
      .map((id) => COMPANION_CROPS.find((c) => c.id === id))
      .filter((c): c is NonNullable<typeof c> => Boolean(c));
  }, [focusProfile]);

  return (
    <div className="bg-white rounded-3xl p-5 border border-[#E6EBE4] shadow-sm space-y-3.5">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-xs font-black uppercase tracking-wider text-[#19201D] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#1B663E]" />
            <span>
              {focusProfile
                ? `Companion Planting · ${focusProfile.label}`
                : 'Companion Matrix & Rotation Planner'}
            </span>
          </h3>
          <p className="text-[11px] text-[#5E6D65] mt-0.5">
            {focusProfile
              ? focusProfile.pestShieldSummary
              : 'Naturally deter pests and plan next-season bed rotation from your planted crops.'}
          </p>
        </div>

        {!compact && (
          <div className="inline-flex bg-[#F5F1E8] p-0.5 rounded-full border border-[#E6DFD0]">
            {(
              [
                { id: 'insights', label: 'Pairs' },
                { id: 'matrix', label: 'Matrix' },
                { id: 'rotation', label: 'Rotate' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  triggerHaptic('tap');
                  setViewMode(tab.id);
                }}
                className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-colors min-h-[30px] ${
                  viewMode === tab.id
                    ? 'bg-[#1B663E] text-white shadow-xs'
                    : 'text-[#5E6D65] hover:text-[#19201D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* VIEW 1: PAIR INSIGHTS */}
      {viewMode === 'insights' && (
        <div className="space-y-3">
          {focusProfile ? (
            <>
              <div>
                <p className="text-[10.5px] font-black uppercase tracking-wider text-[#15803D] mb-1.5">
                  Good pest-deterring neighbors
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {goodForFocus.map((comp) => {
                    const insight = getCompatibility(focusProfile.id, comp.id);
                    const isAdded = addedIds.includes(comp.id);
                    return (
                      <div
                        key={comp.id}
                        className="inline-flex items-center gap-1.5 bg-[#E8F5E9] border border-[#BBF7D0] rounded-xl px-2.5 py-1.5"
                        title={insight?.reason}
                      >
                        <span className="text-sm leading-none">{comp.emoji}</span>
                        <div className="text-[11px] leading-tight">
                          <span className="font-bold text-[#14532D]">{comp.label}</span>
                          {insight?.pestsDeterred[0] && (
                            <span className="block text-[9.5px] text-[#166534]">
                              Deters {insight.pestsDeterred[0].toLowerCase()}
                            </span>
                          )}
                        </div>
                        {onAddCompanion && (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(comp.id, comp.label)}
                            disabled={isAdded}
                            className={`ml-0.5 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${
                              isAdded
                                ? 'bg-[#1B663E] text-white'
                                : 'bg-white text-[#1B663E] hover:bg-[#1B663E] hover:text-white'
                            }`}
                            aria-label={`Add ${comp.label} to My Garden`}
                          >
                            {isAdded ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {avoidForFocus.length > 0 && (
                <div>
                  <p className="text-[10.5px] font-black uppercase tracking-wider text-[#B91C1C] mb-1.5">
                    Keep separated
                  </p>
                  <div className="space-y-1.5">
                    {avoidForFocus.map((bad) => {
                      const insight = getCompatibility(focusProfile.id, bad.id);
                      return (
                        <div
                          key={bad.id}
                          className="flex items-start gap-2 bg-[#FEF2F2] border border-[#FECACA] rounded-xl px-2.5 py-2 text-[11px]"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-[#7F1D1D]">
                              {bad.emoji} {bad.label}:
                            </strong>{' '}
                            <span className="text-[#991B1B]">{insight?.reason}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <>
              {matrixData.avoidPairs.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-black uppercase tracking-wider text-[#B91C1C]">
                    Active bed conflicts ({matrixData.avoidPairs.length})
                  </p>
                  {matrixData.avoidPairs.map((pair) => {
                    const pA = getCompanionProfile(pair.cropA);
                    const pB = getCompanionProfile(pair.cropB);
                    return (
                      <div
                        key={`${pair.cropA}-${pair.cropB}`}
                        className="flex items-start gap-2 bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-2.5 text-[11px]"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#7F1D1D]">
                            {pA?.emoji} {pA?.label} × {pB?.emoji} {pB?.label}:
                          </strong>{' '}
                          <span className="text-[#991B1B]">{pair.reason}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {matrixData.goodPairs.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-black uppercase tracking-wider text-[#15803D]">
                    Working well together ({matrixData.goodPairs.length})
                  </p>
                  {matrixData.goodPairs.slice(0, 4).map((pair) => {
                    const pA = getCompanionProfile(pair.cropA);
                    const pB = getCompanionProfile(pair.cropB);
                    return (
                      <div
                        key={`${pair.cropA}-${pair.cropB}`}
                        className="flex items-start gap-2 bg-[#E8F5E9] border border-[#BBF7D0] rounded-xl p-2.5 text-[11px]"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#15803D] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#14532D]">
                            {pA?.emoji} {pA?.label} + {pB?.emoji} {pB?.label}:
                          </strong>{' '}
                          <span className="text-[#166534]">{pair.reason}</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {matrixData.recommendedAdditions.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[10.5px] font-black uppercase tracking-wider text-[#1B663E] flex items-center gap-1">
                    <Sprout className="w-3.5 h-3.5" />
                    <span>Best organic companions to plant next</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {matrixData.recommendedAdditions.map((rec) => {
                      const isAdded = addedIds.includes(rec.profile.id);
                      return (
                        <div
                          key={rec.profile.id}
                          className="flex items-center justify-between gap-2 bg-[#F6F8F5] border border-[#E6EBE4] rounded-xl p-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-[#19201D] truncate">
                              {rec.profile.emoji} {rec.profile.label}
                            </p>
                            <p className="text-[10.5px] text-[#5E6D65] truncate">
                              Helps {rec.helpsLabels.join(', ')}
                            </p>
                          </div>
                          {onAddCompanion && (
                            <button
                              type="button"
                              onClick={() => handleQuickAdd(rec.profile.id, rec.profile.label)}
                              disabled={isAdded}
                              className={`shrink-0 text-[10.5px] font-bold px-2.5 py-1.5 rounded-lg min-h-[34px] inline-flex items-center gap-1 ${
                                isAdded
                                  ? 'bg-[#1B663E] text-white'
                                  : 'bg-white border border-[#CCE6D7] text-[#1B663E] hover:bg-[#E6F4EC]'
                              }`}
                            >
                              {isAdded ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                              <span>{isAdded ? 'Added' : 'Add'}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* VIEW 2: COMPATIBILITY MATRIX GRID */}
      {viewMode === 'matrix' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10.5px] text-[#5E6D65]">
            <span className="inline-flex items-center gap-1 font-bold">
              <Grid className="w-3.5 h-3.5 text-[#1B663E]" />
              <span>Compatibility Grid</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#22C55E]" /> Good
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444]" /> Avoid
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-stone-200" /> Neutral
              </span>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-[10.5px] border-separate border-spacing-1">
              <thead>
                <tr>
                  <th className="w-16 text-left text-[#6B7280] font-bold">Crop</th>
                  {matrixCrops.map((col) => (
                    <th key={col.id} className="text-center font-bold text-[#19201D] min-w-[40px]" title={col.label}>
                      <span className="block text-sm leading-none">{col.emoji}</span>
                      <span className="block text-[9px] truncate max-w-[44px] mx-auto mt-0.5">
                        {col.label.slice(0, 5)}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrixCrops.map((row) => (
                  <tr key={row.id}>
                    <td className="font-bold text-[#19201D] pr-1 whitespace-nowrap">
                      {row.emoji} {row.label.split(' ')[0]}
                    </td>
                    {matrixCrops.map((col) => {
                      if (row.id === col.id) {
                        return (
                          <td
                            key={col.id}
                            className="h-8 rounded-lg bg-[#F5F1E8] text-center text-stone-400 font-bold"
                          >
                            &mdash;
                          </td>
                        );
                      }
                      const insight = getCompatibility(row.id, col.id);
                      const cellClass =
                        insight?.relation === 'good'
                          ? 'bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC]'
                          : insight?.relation === 'avoid'
                          ? 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5]'
                          : 'bg-stone-100 text-stone-400';
                      const symbol =
                        insight?.relation === 'good'
                          ? '✓'
                          : insight?.relation === 'avoid'
                          ? '✕'
                          : '·';
                      return (
                        <td
                          key={col.id}
                          title={`${row.label} + ${col.label}: ${insight?.reason ?? ''}`}
                          className={`h-8 rounded-lg text-center font-black text-xs ${cellClass}`}
                        >
                          {symbol}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 3: ONE-TAP SEASONAL CROP ROTATION PLANNER */}
      {viewMode === 'rotation' && (
        <div className="space-y-2">
          <p className="text-[10.5px] font-black uppercase tracking-wider text-[#1B663E] flex items-center gap-1">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Next-season rotation recommendations</span>
          </p>
          {rotationPlan.slice(0, 4).map((item) => (
            <div
              key={item.currentCrop.id}
              className="rounded-2xl bg-[#F6F8F5] border border-[#E6EBE4] p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-xs font-extrabold text-[#19201D]">
                  {item.currentCrop.emoji} {item.currentCrop.label}{' '}
                  <span className="text-[10px] font-semibold text-[#6B7280]">
                    ({item.currentCrop.family})
                  </span>
                </p>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#DCEAE1] text-[#1B663E] capitalize">
                  {item.currentCrop.nutrientRole.replace('_', ' ')}
                </span>
              </div>
              <p className="text-[11px] text-[#5E6D65] leading-snug">{item.reason}</p>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {item.nextCrops.map((next) => (
                  <span
                    key={next.id}
                    className="inline-flex items-center gap-1 text-[10.5px] font-bold bg-[#E6F4EC] text-[#14532D] px-2 py-1 rounded-lg"
                  >
                    <span>&rarr; {next.emoji}</span>
                    <span>{next.label}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
