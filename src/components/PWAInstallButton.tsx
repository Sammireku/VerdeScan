import React, { useState } from 'react';
import { Download, Share, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../lib/usePWAInstall';
import { triggerHaptic } from '../lib/haptics';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'compact' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center gap-2 text-xs font-bold text-[#1B663E] bg-[#EDF7F1] border border-[#C6E4D1] px-3 py-2 rounded-xl">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Installed as offline app</span>
        </div>
      );
    }
    return null;
  }

  if (isInstallable) {
    if (variant === 'card') {
      return (
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            void install();
          }}
          className="w-full bg-[#1A3B29] hover:bg-[#143021] text-white text-xs font-bold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors min-h-[44px]"
        >
          <Download className="w-4 h-4 text-[#78C441]" />
          <span>Install VerdeScan App (Offline Ready)</span>
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => {
          triggerHaptic('tap');
          void install();
        }}
        className="inline-flex items-center gap-1.5 rounded-full bg-[#1A3B29] hover:bg-[#143021] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition-colors min-h-[34px]"
      >
        <Download className="w-3.5 h-3.5 text-[#78C441]" />
        <span>Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setShowIOSGuide(true);
          }}
          className={
            variant === 'card'
              ? 'w-full bg-[#1A3B29] hover:bg-[#143021] text-white text-xs font-bold px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors min-h-[44px]'
              : 'inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DC] bg-white px-3 py-1.5 text-[11px] font-bold text-[#1A3B29] hover:bg-[#F5F9F4] min-h-[34px]'
          }
        >
          <Share className="w-3.5 h-3.5" />
          <span>{variant === 'card' ? 'Install on iPhone / iPad' : 'Install'}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl border border-[#E6EBE4] space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#19201D]">Install on iPhone / iPad</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close guide"
                  className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-xs text-[#4A5568] space-y-2 list-decimal pl-4 leading-relaxed">
                <li>
                  Tap the <strong>Share</strong> button in the Safari toolbar.
                </li>
                <li>
                  Scroll down and select <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> to launch VerdeScan offline like a native app.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full rounded-xl bg-[#1A3B29] text-white py-2.5 text-xs font-bold min-h-[44px]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
