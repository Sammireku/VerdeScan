import React, { useEffect, useRef, useState } from 'react';
import { Download, Share2, X, Award, Sparkles, Check } from 'lucide-react';
import { loadGardenGameState, BADGE_DEFS, getLevelInfo } from '../lib/garden-game';
import { loadLessonProgress, PLANTING_LESSONS, countCompletedSteps } from '../lib/planting-lessons';
import { getWeeklyGardenDigest } from '../lib/garden-streaks';
import { triggerHaptic } from '../lib/haptics';
import { playGardenSound } from '../lib/sound';
import { LeafCelebrationBurst } from './LeafCelebrationBurst';

interface ShareableShowcaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export const ShareableShowcaseModal: React.FC<ShareableShowcaseModalProps> = ({
  isOpen,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  const game = loadGardenGameState();
  const levelInfo = getLevelInfo(game.xp);
  const lessonProg = loadLessonProgress();
  const lessonsCompleted = PLANTING_LESSONS.filter(
    (l) => countCompletedSteps(lessonProg, l.id) >= l.steps.length
  ).length;
  const digest = getWeeklyGardenDigest();
  const unlockedBadges = BADGE_DEFS.filter((b) => game.unlockedBadgeIds.includes(b.id));

  useEffect(() => {
    if (!isOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 900;
    canvas.width = W;
    canvas.height = H;

    // Warm botanical cream backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1A3B29');
    bg.addColorStop(0.46, '#235338');
    bg.addColorStop(0.46, '#F7F4EC');
    bg.addColorStop(1, '#EFEADD');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle organic top rings
    ctx.strokeStyle = 'rgba(120, 196, 65, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(620, 90, 160, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(80, 290, 110, 0, Math.PI * 2);
    ctx.stroke();

    // Brand mark
    ctx.fillStyle = '#78C441';
    drawRoundedRect(ctx, 48, 48, 44, 44, 14);
    ctx.fill();
    ctx.fillStyle = '#1A3B29';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('V', 62, 79);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 26px Inter, system-ui, sans-serif';
    ctx.fillText('VerdeScan', 108, 72);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.font = '600 13px Inter, system-ui, sans-serif';
    ctx.fillText('GROWER SHOWCASE CARD', 108, 92);

    // Title block
    ctx.fillStyle = '#A7F3D0';
    ctx.font = '700 15px Inter, system-ui, sans-serif';
    ctx.fillText(`LEVEL ${levelInfo.level} · ${levelInfo.title.toUpperCase()}`, 48, 178);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 48px Inter, system-ui, sans-serif';
    ctx.fillText(`${game.xp.toLocaleString()} XP Earned`, 48, 232);

    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.font = '500 18px Inter, system-ui, sans-serif';
    ctx.fillText(
      `${lessonsCompleted}/${PLANTING_LESSONS.length} planting lessons mastered · ${digest.currentStreak}-day care streak`,
      48,
      272
    );

    // Progress bar inside dark zone
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    drawRoundedRect(ctx, 48, 304, W - 96, 14, 7);
    ctx.fill();
    const fillW = Math.max(24, (W - 96) * Math.min(1, levelInfo.pct / 100));
    ctx.fillStyle = '#78C441';
    drawRoundedRect(ctx, 48, 304, fillW, 14, 7);
    ctx.fill();

    // Elevated stat cards grid
    const stats = [
      { label: 'LESSONS DONE', value: `${lessonsCompleted}/${PLANTING_LESSONS.length}`, accent: '#1B663E' },
      { label: 'CARE STREAK', value: `${digest.currentStreak}d`, accent: '#C96D2E' },
      { label: 'HARVESTS', value: `${game.stats.cropsHarvested}`, accent: '#B45309' },
      { label: 'BADGES', value: `${unlockedBadges.length}/${BADGE_DEFS.length}`, accent: '#1D4ED8' },
    ];

    const cardW = (W - 96 - 24) / 2;
    const cardH = 120;
    stats.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 48 + col * (cardW + 24);
      const y = 368 + row * (cardH + 20);
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, x, y, cardW, cardH, 24);
      ctx.fill();
      ctx.strokeStyle = '#E6DFD0';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = st.accent;
      ctx.font = '800 12px Inter, system-ui, sans-serif';
      ctx.fillText(st.label, x + 26, y + 40);

      ctx.fillStyle = '#19201D';
      ctx.font = '800 40px Inter, system-ui, sans-serif';
      ctx.fillText(st.value, x + 26, y + 88);
    });

    // Badges ribbon
    ctx.fillStyle = '#5C5947';
    ctx.font = '800 14px Inter, system-ui, sans-serif';
    ctx.fillText('EARNED BADGES', 48, 678);

    const displayBadges = unlockedBadges.slice(0, 6);
    if (displayBadges.length === 0) {
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, 48, 698, W - 96, 84, 20);
      ctx.fill();
      ctx.strokeStyle = '#E6DFD0';
      ctx.stroke();
      ctx.fillStyle = '#5C5947';
      ctx.font = '600 16px Inter, system-ui, sans-serif';
      ctx.fillText('Complete a lesson or harvest your first crop to unlock badges!', 78, 746);
    } else {
      displayBadges.forEach((badge, idx) => {
        const bw = (W - 96 - 20) / 3;
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const x = 48 + col * (bw + 10);
        const y = 696 + row * 56;
        ctx.fillStyle = '#FFFFFF';
        drawRoundedRect(ctx, x, y, bw, 46, 14);
        ctx.fill();
        ctx.strokeStyle = '#DCE5DC';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#1A3B29';
        ctx.font = '700 13px Inter, system-ui, sans-serif';
        const tierDot = badge.tier === 'gold' ? '★' : badge.tier === 'silver' ? '◆' : '●';
        ctx.fillText(`${tierDot} ${badge.title}`.slice(0, 20), x + 12, y + 28);
      });
    }

    // Footer
    ctx.fillStyle = '#756F61';
    ctx.font = '600 14px Inter, system-ui, sans-serif';
    ctx.fillText('Grown organically with VerdeScan · Offline-First Agronomy', 48, 848);
  }, [isOpen, game.xp, game.stats.cropsHarvested, lessonsCompleted, digest.currentStreak, unlockedBadges, levelInfo.level, levelInfo.title, levelInfo.pct]);

  if (!isOpen) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    triggerHaptic('success');
    playGardenSound('complete');
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `verdescan-garden-card-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2200);
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    triggerHaptic('tap');
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && navigator.share) {
        const file = new File([blob], 'verdescan-showcase.png', { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: 'My VerdeScan Garden Progress',
            text: `Level ${levelInfo.level} (${game.xp} XP) · ${lessonsCompleted}/${PLANTING_LESSONS.length} planting lessons mastered!`,
            files: [file],
          });
          return;
        }
      }
    } catch {
      // fall through to download
    }
    handleDownload();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
    >
      <LeafCelebrationBurst active={downloaded} />
      <div className="bg-[#FBF8F1] rounded-3xl w-full max-w-sm border border-[#E2D9C8] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#EAE2D3]">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#1B663E]" />
            <h3 className="text-sm font-extrabold text-[#19201D]">Share Garden Showcase</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close showcase"
            className="w-8 h-8 rounded-full bg-[#EFE9DC] text-[#454334] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="rounded-2xl overflow-hidden border border-[#DFD6C6] shadow-sm bg-[#1A3B29]">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownload}
              className="bg-white hover:bg-stone-50 border border-[#DFD6C6] text-[#19201D] rounded-xl py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px]"
            >
              {downloaded ? (
                <>
                  <Check className="w-4 h-4 text-[#1B663E]" />
                  <span>Saved PNG</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-[#1B663E]" />
                  <span>Save PNG</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleShare()}
              className="bg-[#1A3B29] hover:bg-[#143021] text-white rounded-xl py-2.5 px-3 text-xs font-bold flex items-center justify-center gap-1.5 min-h-[44px]"
            >
              <Share2 className="w-4 h-4 text-[#78C441]" />
              <span>Share Card</span>
            </button>
          </div>

          <p className="text-[11px] text-[#6B6657] flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-[#78C441]" />
            <span>Generated offline right on your device</span>
          </p>
        </div>
      </div>
    </div>
  );
};
