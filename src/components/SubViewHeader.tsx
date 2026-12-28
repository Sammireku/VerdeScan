import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { triggerHaptic } from '../lib/haptics';

interface SubViewHeaderProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  badgeIcon?: React.ReactNode;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Unified botanical header bar for sub-views (Calendar, Recovery, Settings, etc.)
 * ensuring consistent back button touch target, title scale, and rounded-b-[28px] surface.
 */
export const SubViewHeader: React.FC<SubViewHeaderProps> = ({
  title,
  subtitle,
  badgeText,
  badgeIcon,
  onBack,
  rightSlot,
  children,
}) => {
  return (
    <header className="bg-[#1A3B29] text-white px-4 pt-4 pb-5 rounded-b-[28px] shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic('tap');
                onBack();
              }}
              aria-label="Go back"
              className="w-10 h-10 rounded-full bg-white/14 hover:bg-white/24 active:scale-95 flex items-center justify-center transition-all shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
          )}
          {badgeText && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/14 text-white px-3 py-1 rounded-full">
              {badgeIcon}
              <span>{badgeText}</span>
            </span>
          )}
        </div>
        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>

      <div>
        <h1 className="text-xl font-extrabold tracking-tight leading-tight">{title}</h1>
        {subtitle && (
          <p className="text-xs text-white/78 mt-1 leading-snug">{subtitle}</p>
        )}
      </div>

      {children}
    </header>
  );
};
