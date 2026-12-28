// Curved Notch Floating-Circle Bottom Navigation Bar inspired by attached navbar design
// Adapts the liquid concave cutout & elevated white circular orb to VerdeScan's botanical palette.
import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Home, Activity, Scan, Bot, Sprout } from 'lucide-react';

export type NavTab = 'home' | 'diagnose' | 'ai_expert' | 'plants';

export interface BottomNavProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  onOpenScan: () => void;
  queuedCount?: number;
}

interface NavSlot {
  id: NavTab | 'scan';
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const NAV_SLOTS: NavSlot[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'diagnose', label: 'Diagnose', Icon: Activity },
  { id: 'scan', label: 'Scan', Icon: Scan },
  { id: 'ai_expert', label: 'AI Expert', Icon: Bot },
  { id: 'plants', label: 'My Plants', Icon: Sprout },
];

// Build a continuous smooth white bar path with a rounded top silhouette and a concave cradle centered at `cx` (in 0..500 viewBox)
function buildNotchBarPath(cx: number): string {
  const rLeft = 28;
  const w = 500;
  const h = 86;
  const yTop = 20;
  const notchHalf = 48;
  const dipDepth = 29;
  const clampedCx = Math.max(notchHalf + 18, Math.min(w - notchHalf - 18, cx));

  const nL = clampedCx - notchHalf;
  const nR = clampedCx + notchHalf;
  const nBottom = yTop + dipDepth;

  return [
    `M 0 ${yTop + rLeft}`,
    `Q 0 ${yTop} ${rLeft} ${yTop}`,
    `L ${nL - 8} ${yTop}`,
    `C ${nL + 10} ${yTop}, ${clampedCx - 30} ${nBottom}, ${clampedCx} ${nBottom}`,
    `C ${clampedCx + 30} ${nBottom}, ${nR - 10} ${yTop}, ${nR + 8} ${yTop}`,
    `L ${w - rLeft} ${yTop}`,
    `Q ${w} ${yTop} ${w} ${yTop + rLeft}`,
    `L ${w} ${h}`,
    `L 0 ${h}`,
    'Z',
  ].join(' ');
}

export function BottomNav({
  activeTab,
  setActiveTab,
  onOpenScan,
  queuedCount = 0,
}: BottomNavProps) {
  const activeSlotIndex = useMemo(() => {
    const idx = NAV_SLOTS.findIndex((s) => s.id === activeTab);
    return idx >= 0 ? idx : 0;
  }, [activeTab]);

  // Center X inside a 500-unit wide bar for 5 equal slots (50, 150, 250, 350, 450)
  const centerPct = (activeSlotIndex + 0.5) * 20;
  const activeSlot = NAV_SLOTS[activeSlotIndex];
  const barPath = buildNotchBarPath((activeSlotIndex + 0.5) * 100);

  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-40 pointer-events-none flex justify-center"
    >
      <div className="relative w-full max-w-md pointer-events-auto">
        {/* Soft ambient shadow under the floating bar */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-5 bottom-0 rounded-t-[28px] shadow-[0_-10px_28px_rgba(27,102,62,0.12)] pointer-events-none"
        />

        {/* Animated Concave White Notch Background */}
        <svg
          viewBox="0 0 500 86"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block w-full h-[86px] drop-shadow-[0_-4px_14px_rgba(25,32,29,0.06)]"
        >
          <motion.path
            initial={false}
            animate={{ d: barPath }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            fill="#FFFFFF"
          />
        </svg>

        {/* Safe-area bottom white filler extension */}
        <div className="bg-white w-full pb-[env(safe-area-inset-bottom)]" />

        {/* Floating White Circular Active Orb nestled inside the notch */}
        <motion.button
          type="button"
          onClick={() => setActiveTab(activeTab)}
          aria-label={activeSlot.label}
          initial={false}
          animate={{ left: `${centerPct}%` }}
          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
          style={{ transform: 'translateX(-50%)' }}
          className="absolute -top-[8px] z-20 w-[56px] h-[56px] rounded-full bg-white flex items-center justify-center shadow-[0_8px_24px_rgba(27,102,62,0.22),0_2px_6px_rgba(25,32,29,0.08)] border border-[#EBF3EE]"
        >
          <motion.span
            key={activeTab}
            initial={{ scale: 0.72, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 460, damping: 24 }}
            className="text-[#1B663E]"
          >
            <activeSlot.Icon className="w-[24px] h-[24px] stroke-[2.3]" />
          </motion.span>
        </motion.button>

        {/* Interactive Tab Row */}
        <div className="absolute inset-x-0 top-[20px] h-[66px] z-10 grid grid-cols-5 items-center px-1">
          {NAV_SLOTS.map((slot) => {
            const isActive = slot.id === activeTab;
            const isScan = slot.id === 'scan';
            const Icon = slot.Icon;

            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => {
                  if (isScan) {
                    onOpenScan();
                  } else {
                    setActiveTab(slot.id as NavTab);
                  }
                }}
                aria-label={slot.label}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex flex-col items-center justify-end h-full pb-2.5 focus:outline-none touch-target group"
              >
                {/* Icon shown in-bar for inactive tabs (active icon floats up in the orb) */}
                <span
                  className={`mb-1 flex items-center justify-center transition-all duration-200 ${
                    isActive
                      ? 'opacity-0 scale-75 pointer-events-none h-[22px]'
                      : isScan
                      ? 'w-9 h-9 -mt-3 rounded-2xl bg-[#1A3B29] text-[#8CE052] shadow-sm group-active:scale-95'
                      : 'text-[#A6B0B8] group-hover:text-[#5B686F] h-[22px]'
                  }`}
                >
                  <Icon className={isScan ? 'w-5 h-5 stroke-[2.2]' : 'w-[21px] h-[21px] stroke-[1.9]'} />
                </span>

                {/* Label directly beneath icon or active floating orb */}
                <span
                  className={`text-[10.5px] leading-none tracking-tight transition-colors ${
                    isActive
                      ? 'text-[#1B663E] font-bold'
                      : isScan
                      ? 'text-[#1A3B29] font-semibold'
                      : 'text-[#A6B0B8] font-medium'
                  }`}
                >
                  {slot.label}
                </span>

                {/* Offline queued scans badge on Diagnose */}
                {slot.id === 'diagnose' && queuedCount > 0 && (
                  <span className="absolute top-1.5 right-3.5 min-w-[16px] h-4 px-1 rounded-full bg-[#D97706] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                    {queuedCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
