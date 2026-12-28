import React, { useEffect, useState } from 'react';
import { Flame, Share2, Calendar, Award } from 'lucide-react';
import { getWeeklyGardenDigest, type WeeklyDigestSummary } from '../lib/garden-streaks';
import { triggerHaptic } from '../lib/haptics';

interface WeeklyDigestCardProps {
  onOpenCalendar?: () => void;
  onOpenShare?: () => void;
}

export const WeeklyDigestCard: React.FC<WeeklyDigestCardProps> = ({
  onOpenCalendar,
  onOpenShare,
}) => {
  const [digest, setDigest] = useState<WeeklyDigestSummary>(() => getWeeklyGardenDigest());

  useEffect(() => {
    const refresh = () => setDigest(getWeeklyGardenDigest());
    window.addEventListener('verdescan-streak-updated', refresh);
    return () => window.removeEventListener('verdescan-streak-updated', refresh);
  }, []);

  return (
    <div className="bg-white rounded-3xl p-4 border border-[#E6EBE4] shadow-2xs space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF3E6] text-[#C96D2E] flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B675E]">
              Weekly Garden Digest
            </p>
            <h3 className="text-sm font-extrabold text-[#19201D]">
              {digest.currentStreak > 0
                ? `${digest.currentStreak}-day care streak`
                : 'Start your care streak today'}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {onOpenCalendar && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onOpenCalendar();
              }}
              aria-label="Open seasonal planting calendar"
              className="w-9 h-9 rounded-xl bg-[#F2F5F1] hover:bg-[#E4EDE2] text-[#1A3B29] flex items-center justify-center transition-colors"
            >
              <Calendar className="w-4 h-4" />
            </button>
          )}
          {onOpenShare && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onOpenShare();
              }}
              aria-label="Share garden showcase card"
              className="w-9 h-9 rounded-xl bg-[#1A3B29] hover:bg-[#143021] text-white flex items-center justify-center transition-colors"
            >
              <Share2 className="w-4 h-4 text-[#78C441]" />
            </button>
          )}
        </div>
      </div>

      {/* 7-day calm activity strip */}
      <div className="grid grid-cols-7 gap-1.5">
        {digest.last7Days.map((d) => (
          <div key={d.date} className="flex flex-col items-center gap-1">
            <div
              className={`w-full h-2.5 rounded-full transition-colors ${
                d.active ? 'bg-[#1B663E]' : 'bg-[#EFECE4]'
              }`}
            />
            <span className="text-[10px] font-bold text-[#756F61]">{d.label}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#F0EDE5]">
        <div className="text-center">
          <p className="text-sm font-extrabold text-[#19201D] tabular-nums">{digest.xpThisWeek}</p>
          <p className="text-[10px] text-[#6B675E] font-medium">XP this week</p>
        </div>
        <div className="text-center border-x border-[#F0EDE5]">
          <p className="text-sm font-extrabold text-[#19201D] tabular-nums">
            {digest.lessonsThisWeek}
          </p>
          <p className="text-[10px] text-[#6B675E] font-medium">Lessons</p>
        </div>
        <div className="text-center">
          <p className="text-sm font-extrabold text-[#19201D] tabular-nums flex items-center justify-center gap-1">
            <Award className="w-3.5 h-3.5 text-[#78C441]" />
            <span>{digest.careActionsThisWeek + digest.scansThisWeek}</span>
          </p>
          <p className="text-[10px] text-[#6B675E] font-medium">Care &amp; scans</p>
        </div>
      </div>
    </div>
  );
};
