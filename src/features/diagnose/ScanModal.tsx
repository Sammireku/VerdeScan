// Full screen / sheet modal for Scan & Plant Health Diagnosis & Botanical Identification
import React, { useState } from 'react';
import { X, ArrowLeft, RotateCcw } from 'lucide-react';
import { CameraWizard } from './CameraWizard';
import { ResultView } from './ResultView';
import { PlantIdentificationResultView } from './PlantIdentificationResultView';
import type { Locale, SubmitDiagnosisRes, PlantIdentificationResult } from '@verdescan/shared';

export interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  isOnline: boolean;
  initialMode?: 'identify' | 'diagnose';
  onNavigateTab?: (tab: 'garden' | 'guides') => void;
  onAskBotanist?: (query: string) => void;
}

export function ScanModal({
  isOpen,
  onClose,
  locale,
  isOnline,
  initialMode = 'diagnose',
  onNavigateTab,
  onAskBotanist,
}: ScanModalProps) {
  const [currentDiagnosisResult, setCurrentDiagnosisResult] = useState<SubmitDiagnosisRes | null>(null);
  const [currentPlantResult, setCurrentPlantResult] = useState<PlantIdentificationResult | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<'identify' | 'diagnose'>(initialMode);

  if (!isOpen) return null;

  const handleDiagnosisComplete = (res: SubmitDiagnosisRes, thumb?: string) => {
    setCurrentDiagnosisResult(res);
    setCurrentPlantResult(null);
    setThumbnailUrl(thumb || null);
  };

  const handlePlantIdentified = (res: PlantIdentificationResult, thumb?: string) => {
    setCurrentPlantResult(res);
    setCurrentDiagnosisResult(null);
    setThumbnailUrl(thumb || null);
  };

  const handleReset = () => {
    setCurrentDiagnosisResult(null);
    setCurrentPlantResult(null);
    setThumbnailUrl(null);
  };

  const handleScanForDiseaseFromPlant = (_cropId: string, _plantName: string) => {
    setCurrentPlantResult(null);
    setCurrentDiagnosisResult(null);
    setActiveMode('diagnose');
  };

  const hasResult = Boolean(currentDiagnosisResult || currentPlantResult);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in cursor-pointer"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#F6F8F5] w-full max-w-lg h-[92vh] sm:h-[88vh] rounded-t-3xl sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden border border-[#E6EBE4] cursor-default"
      >
        {/* Bottom Sheet Grab Handle for mobile gesture ergonomics */}
        <div className="w-12 h-1.5 rounded-full bg-stone-300 mx-auto my-2 shrink-0 sm:hidden" />

        {/* Modal Top Bar */}
        <div className="bg-white border-b border-[#E6EBE4] px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {hasResult ? (
              <button
                type="button"
                onClick={handleReset}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 hover:text-black touch-target"
                title="Back to camera"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : null}
            <div>
              <h3 className="font-extrabold text-sm text-[#19201D] leading-tight">
                {currentPlantResult
                  ? 'Plant Species Classification'
                  : currentDiagnosisResult
                  ? 'Diagnosis Assessment'
                  : activeMode === 'identify'
                  ? 'Plant Species & Growth Stage'
                  : 'Scan Crop Problem & Health'}
              </h3>
              <p className="text-[10px] text-[#5E6D65]">
                {currentPlantResult
                  ? 'Botanical Taxon & Stage Care'
                  : currentDiagnosisResult
                  ? 'Reviewed Agronomy Guidance'
                  : 'EXIF Stripped • Daylight Photography'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasResult && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-bold text-[#78C441] bg-[#D8F3DC]/70 hover:bg-[#D8F3DC] px-2.5 py-1 rounded-xl flex items-center gap-1 touch-target"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>New Scan</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-500 hover:text-black flex items-center justify-center text-xs font-bold touch-target"
              title="Close"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {currentPlantResult ? (
            <PlantIdentificationResultView
              result={currentPlantResult}
              thumbnailUrl={thumbnailUrl}
              onReset={handleReset}
              onScanForDisease={handleScanForDiseaseFromPlant}
              onAskBotanist={
                onAskBotanist
                  ? (plantName, stage) =>
                      onAskBotanist(
                        `What are the best organic agronomic care practices for ${plantName} in its ${stage} developmental growth stage?`
                      )
                  : undefined
              }
            />
          ) : currentDiagnosisResult ? (
            <ResultView
              result={currentDiagnosisResult}
              locale={locale}
              thumbnailUrl={thumbnailUrl}
              onReset={handleReset}
            />
          ) : (
            <CameraWizard
              locale={locale}
              isOnline={isOnline}
              initialMode={activeMode}
              onDiagnosisComplete={handleDiagnosisComplete}
              onPlantIdentified={handlePlantIdentified}
              onNavigateTab={onNavigateTab}
              onClose={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
}
