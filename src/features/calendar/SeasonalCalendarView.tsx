import React, { useState, useMemo } from 'react';
import { Calendar, ChevronRight, Globe2 } from 'lucide-react';
import {
  CLIMATE_ZONES,
  MONTHS_FULL,
  MONTHS_SHORT,
  PLANTING_CALENDAR_SCHEDULES,
  loadClimateZone,
  saveClimateZone,
  type CalendarActivity,
  type ClimateZoneId,
} from '../../lib/planting-calendar';
import type { LessonId } from '../../lib/planting-lessons';
import { LessonPlantIcon } from '../lessons/PottingCutawayDiagram';
import { triggerHaptic } from '../../lib/haptics';
import { SubViewHeader } from '../../components/SubViewHeader';

interface SeasonalCalendarViewProps {
  onClose: () => void;
  onOpenLesson: (lessonId: LessonId) => void;
}

const PHASE_STYLE: Record<CalendarActivity, { bg: string; label: string; dot: string }> = {
  seed: { bg: 'bg-[#FDE68A]', label: 'Seed / Start', dot: 'bg-[#D97706]' },
  transplant: { bg: 'bg-[#93C5FD]', label: 'Transplant', dot: 'bg-[#2563EB]' },
  care: { bg: 'bg-[#BBF7D0]', label: 'Grow / Care', dot: 'bg-[#16A34A]' },
  harvest: { bg: 'bg-[#FDBA74]', label: 'Harvest', dot: 'bg-[#EA580C]' },
};

export const SeasonalCalendarView: React.FC<SeasonalCalendarViewProps> = ({
  onClose,
  onOpenLesson,
}) => {
  const [zone, setZone] = useState<ClimateZoneId>(() => loadClimateZone());
  const currentMonth = new Date().getMonth();
  const [onlyThisMonth, setOnlyThisMonth] = useState(false);

  const activeZone = CLIMATE_ZONES.find((z) => z.id === zone) ?? CLIMATE_ZONES[0];

  const handleSelectZone = (next: ClimateZoneId) => {
    triggerHaptic('tap');
    setZone(next);
    saveClimateZone(next);
  };

  const rows = useMemo(() => {
    return PLANTING_CALENDAR_SCHEDULES.filter((crop) => {
      if (!onlyThisMonth) return true;
      return crop.zones[zone][currentMonth].length > 0;
    });
  }, [zone, onlyThisMonth, currentMonth]);

  return (
    <div className="min-h-full bg-[#F7F4EC] pb-24">
      <SubViewHeader
        title="Seasonal Planting Calendar"
        subtitle={activeZone.note}
        onBack={onClose}
        rightSlot={
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/15 px-3 py-1.5 rounded-full">
            <Calendar className="w-3.5 h-3.5 text-[#78C441]" />
            <span>{MONTHS_FULL[currentMonth]}</span>
          </span>
        }
      >
        {/* Climate Zone Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          <Globe2 className="w-3.5 h-3.5 text-[#78C441] shrink-0 mr-0.5" />
          {CLIMATE_ZONES.map((z) => {
            const active = z.id === zone;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => handleSelectZone(z.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors min-h-[32px] ${
                  active
                    ? 'bg-[#78C441] text-[#142D1F]'
                    : 'bg-white/12 text-white hover:bg-white/20'
                }`}
              >
                {z.shortLabel}
              </button>
            );
          })}
        </div>
      </SubViewHeader>

      <div className="px-4 pt-4 space-y-3">
        {/* Legend + Filter */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {(['seed', 'transplant', 'care', 'harvest'] as CalendarActivity[]).map((phase) => (
              <span key={phase} className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#5C5947]">
                <span className={`w-2.5 h-2.5 rounded-xs ${PHASE_STYLE[phase].dot}`} />
                <span>{PHASE_STYLE[phase].label}</span>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              triggerHaptic('tap');
              setOnlyThisMonth((v) => !v);
            }}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${
              onlyThisMonth
                ? 'bg-[#1A3B29] text-white border-[#1A3B29]'
                : 'bg-white text-[#4A5568] border-[#E2D9C8]'
            }`}
          >
            Active in {MONTHS_FULL[currentMonth].slice(0, 3)}
          </button>
        </div>

        {/* Gantt Rows */}
        <div className="bg-white rounded-3xl border border-[#E6DFD0] shadow-xs overflow-hidden">
          <div className="grid grid-cols-[120px_1fr] items-center px-3 py-2 bg-[#F2ECE0] border-b border-[#E6DFD0]">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#5C5947]">
              Crop / Skill
            </span>
            <div className="grid grid-cols-12 gap-0.5 text-center">
              {MONTHS_SHORT.map((m, idx) => (
                <span
                  key={`${m}-${idx}`}
                  className={`text-[10px] font-bold rounded py-0.5 ${
                    idx === currentMonth
                      ? 'bg-[#1A3B29] text-white'
                      : 'text-[#6B6657]'
                  }`}
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#F0E9DC]">
            {rows.map((crop) => {
              const schedule = crop.zones[zone];
              const thisMonthPhases = schedule[currentMonth];
              return (
                <button
                  key={crop.lessonId}
                  type="button"
                  onClick={() => {
                    triggerHaptic('tap');
                    onOpenLesson(crop.lessonId);
                  }}
                  className="w-full grid grid-cols-[120px_1fr] items-center px-3 py-2.5 text-left hover:bg-[#FAF7F0] transition-colors gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                      style={{ backgroundColor: crop.tintBg }}
                    >
                      <LessonPlantIcon lessonId={crop.lessonId} className="w-6 h-6" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-extrabold text-[#19201D] truncate leading-tight">
                        {crop.name}
                      </p>
                      <p className="text-[9.5px] text-[#6B6657] truncate">
                        {thisMonthPhases.length > 0
                          ? PHASE_STYLE[thisMonthPhases[0]].label
                          : crop.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <div className="grid grid-cols-12 gap-0.5 flex-1">
                      {schedule.map((phases, idx) => {
                        const primary = phases[0];
                        return (
                          <div
                            key={idx}
                            className={`h-5 rounded-[5px] flex items-center justify-center ${
                              idx === currentMonth ? 'ring-1 ring-[#1A3B29]' : ''
                            } ${primary ? PHASE_STYLE[primary].bg : 'bg-[#F5F2EB]'}`}
                            title={
                              primary
                                ? `${MONTHS_FULL[idx]}: ${phases.map((p) => PHASE_STYLE[p].label).join(', ')}`
                                : `${MONTHS_FULL[idx]}: Rest`
                            }
                          />
                        );
                      })}
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#A09A8D] shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
