import React, { useEffect, useState, useCallback } from 'react';
import splashBackdrop from '../assets/images/splash_botanical_leaves_1796228130882.jpg';

export interface SplashScreenProps {
  onComplete: () => void;
  durationMs?: number;
}

export function SplashScreen({ onComplete, durationMs = 2850 }: SplashScreenProps) {
  const [isFadingOut, setIsFadingOut] = useState(false);

  const triggerDismiss = useCallback(() => {
    setIsFadingOut((prev) => (prev ? prev : true));
  }, []);

  useEffect(() => {
    const autoTimer = window.setTimeout(() => {
      triggerDismiss();
    }, durationMs);

    return () => window.clearTimeout(autoTimer);
  }, [durationMs, triggerDismiss]);

  useEffect(() => {
    if (!isFadingOut) return;
    const exitTimer = window.setTimeout(() => {
      onComplete();
    }, 480);

    return () => window.clearTimeout(exitTimer);
  }, [isFadingOut, onComplete]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerDismiss]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="VerdeScan welcome splash screen"
      onClick={triggerDismiss}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer bg-gradient-to-br from-[#062212] via-[#0A311B] to-[#04150B] transition-opacity duration-500 ease-out ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Full-bleed dark overlapping botanical foliage backdrop */}
      <img
        src={splashBackdrop}
        alt="Dark emerald tropical foliage backdrop"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />

      {/* Contrast & depth scrim matching dark forest-green mood */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#04140B]/55 via-[#072213]/45 to-[#030F08]/75"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(8,36,20,0.18)_0%,rgba(3,14,8,0.68)_85%)]"
      />

      {/* Centered Emblem + Animated Outlined Wordmark */}
      <div className="relative z-10 flex flex-col items-center justify-center px-6 text-center max-w-md w-full">
        {/* Crisp white botanical hand-tree emblem inspired by reference */}
        <div className="verdescan-emblem-enter mb-3">
          <svg
            viewBox="0 0 160 132"
            className="w-32 h-28 sm:w-36 sm:h-30 drop-shadow-[0_6px_20px_rgba(0,0,0,0.45)]"
            aria-hidden="true"
          >
            <defs>
              <mask id="verdescan-leaf-vein-mask">
                <rect x="0" y="0" width="160" height="132" fill="white" />
                {/* Delicate central vein slits on each of the 7 leaves */}
                <path d="M80 12 L80 42" stroke="black" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M56 20 L66 47" stroke="black" strokeWidth="1.9" strokeLinecap="round" />
                <path d="M104 20 L94 47" stroke="black" strokeWidth="1.9" strokeLinecap="round" />
                <path d="M35 41 L55 58" stroke="black" strokeWidth="1.9" strokeLinecap="round" />
                <path d="M125 41 L105 58" stroke="black" strokeWidth="1.9" strokeLinecap="round" />
                <path d="M27 72 L53 74" stroke="black" strokeWidth="1.8" strokeLinecap="round" />
                <path d="M133 72 L107 74" stroke="black" strokeWidth="1.8" strokeLinecap="round" />
              </mask>
            </defs>

            <g mask="url(#verdescan-leaf-vein-mask)" fill="#FFFFFF">
              {/* Top Center Leaf */}
              <path d="M80 6 C88 18 90 34 80 46 C70 34 72 18 80 6 Z" />

              {/* Upper Left & Right Leaves */}
              <path d="M52 14 C64 22 70 37 67 51 C54 45 48 30 52 14 Z" />
              <path d="M108 14 C112 30 106 45 93 51 C90 37 96 22 108 14 Z" />

              {/* Mid Left & Right Leaves */}
              <path d="M29 36 C44 39 55 50 57 62 C44 62 32 51 29 36 Z" />
              <path d="M131 36 C128 51 116 62 103 62 C105 50 116 39 131 36 Z" />

              {/* Lower Left & Right Leaves */}
              <path d="M20 71 C34 65 49 69 57 77 C45 84 30 81 20 71 Z" />
              <path d="M140 71 C130 81 115 84 103 77 C111 69 126 65 140 71 Z" />
            </g>

            {/* Stylized Hand-Shaped Tree Trunk & Cradle Branches */}
            <path
              d="M72 120 C73 108 73 98 69 89 C66 83 60 77 58 72 C57 69 60 67 62 70 C65 74 68 78 70 79 C70 72 68 62 67 57 C67 54 71 54 72 57 C73 63 74 71 75 74 C76 66 76 56 77 52 C77 49 81 49 81 52 C82 57 82 66 83 74 C84 68 85 60 86 56 C87 53 91 54 90 57 C89 63 87 73 87 79 C90 76 94 70 96 66 C98 63 101 66 99 69 C96 76 90 83 88 90 C85 98 85 108 87 120 C82 121 77 121 72 120 Z"
              fill="#FFFFFF"
            />
          </svg>
        </div>

        {/* Animated Outlined "VerdeScan" Wordmark */}
        <svg
          viewBox="0 0 360 72"
          className="w-72 sm:w-80 h-auto overflow-visible"
          role="img"
          aria-label="VerdeScan"
        >
          {/* Soft emerald luminous aura behind stroke as trace finishes */}
          <text
            x="180"
            y="50"
            textAnchor="middle"
            fill="transparent"
            stroke="#78C441"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="verdescan-outline-glow"
            style={{
              fontFamily: "'Nunito', 'Inter', system-ui, sans-serif",
              fontSize: '48px',
              fontWeight: 800,
              letterSpacing: '1.2px',
              filter: 'blur(3px)',
            }}
          >
            VerdeScan
          </text>

          {/* Animated crisp white hollow outline stroke */}
          <text
            x="180"
            y="50"
            textAnchor="middle"
            fill="transparent"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="verdescan-outline-text"
            style={{
              fontFamily: "'Nunito', 'Inter', system-ui, sans-serif",
              fontSize: '48px',
              fontWeight: 800,
              letterSpacing: '1.2px',
            }}
          >
            VerdeScan
          </text>
        </svg>
      </div>

      {/* Subtle tap-to-continue footer button for immediate dismissal */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          triggerDismiss();
        }}
        className="relative z-10 mt-14 px-5 py-2.5 min-h-[44px] rounded-full text-xs font-semibold tracking-wide text-white/75 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
      >
        Tap anywhere to continue
      </button>
    </div>
  );
}
