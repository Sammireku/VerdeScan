// Full screen camera & result workflow for Plant Identification and Disease Diagnosis
import React, { useState, useEffect } from 'react';
import { X, ArrowLeft, RotateCcw } from 'lucide-react';
import { CameraWizard, type PlantIdentifyCompletePayload } from './CameraWizard';
import { ResultView } from './ResultView';
import { PlantIdentificationResultView } from './PlantIdentificationResultView';
import type { DiagnosisCaptureImage } from '../../lib/image';
import { saveRecentIdentification } from '../../lib/recent-identifications';
import { queueRunner } from '../../lib/queue';
import { triggerHaptic } from '../../lib/haptics';
import type { Locale, SubmitDiagnosisRes, PlantIdentificationResult } from '@verdescan/shared';

export interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  locale: Locale;
  isOnline: boolean;
  initialMode?: 'identify' | 'diagnose';
  initialPlantSelection?: {
    result: PlantIdentificationResult;
    thumbnailUrl: string;
  } | null;
  onNavigateTab?: (tab: 'garden' | 'guides') => void;
  onAskBotanist?: (query: string) => void;
}

export function ScanModal({
  isOpen,
  onClose,
  locale,
  isOnline,
  initialMode = 'identify',
  initialPlantSelection = null,
  onNavigateTab,
  onAskBotanist,
}: ScanModalProps) {
  const [currentDiagnosisResult, setCurrentDiagnosisResult] = useState<SubmitDiagnosisRes | null>(null);
  const [currentPlantResult, setCurrentPlantResult] = useState<PlantIdentificationResult | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [capturedImages, setCapturedImages] = useState<DiagnosisCaptureImage[]>([]);
  const [activeMode, setActiveMode] = useState<'identify' | 'diagnose'>(initialMode);
  const [isDiagnosingDisease, setIsDiagnosingDisease] = useState(false);
  const [diseaseCheckNotice, setDiseaseCheckNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveMode(initialMode);
    setDiseaseCheckNotice(null);
    setIsDiagnosingDisease(false);

    if (initialPlantSelection) {
      setCurrentPlantResult(initialPlantSelection.result);
      setThumbnailUrl(initialPlantSelection.thumbnailUrl || initialPlantSelection.result.referenceImageUrl || null);
      setCurrentDiagnosisResult(null);
      setCapturedImages([]);
    } else {
      setCurrentPlantResult(null);
      setCurrentDiagnosisResult(null);
      setThumbnailUrl(null);
      setCapturedImages([]);
    }
  }, [isOpen, initialMode, initialPlantSelection]);

  if (!isOpen) return null;

  const handleDiagnosisComplete = (res: SubmitDiagnosisRes, thumb?: string) => {
    setCurrentDiagnosisResult(res);
    setCurrentPlantResult(null);
    setThumbnailUrl(thumb || null);
  };

  const handlePlantIdentified = (payload: PlantIdentifyCompletePayload) => {
    setCurrentPlantResult(payload.result);
    setCurrentDiagnosisResult(null);
    setThumbnailUrl(payload.thumbnailUrl || payload.result.referenceImageUrl || null);
    setCapturedImages(payload.capturedImages || []);
    setDiseaseCheckNotice(null);

    const primaryImageSource =
      payload.capturedImages?.[0]?.base64
        ? `data:image/jpeg;base64,${payload.capturedImages[0].base64}`
        : payload.thumbnailUrl;

    void saveRecentIdentification(payload.result, primaryImageSource);
  };

  const handleReset = () => {
    setCurrentDiagnosisResult(null);
    setCurrentPlantResult(null);
    setThumbnailUrl(null);
    setCapturedImages([]);
    setDiseaseCheckNotice(null);
    setIsDiagnosingDisease(false);
  };

  const handleDiagnoseWithCapturedPhoto = async (
    cropId: string,
    plantName: string,
    symptomNotes: string
  ) => {
    if (capturedImages.length === 0) return;

    setIsDiagnosingDisease(true);
    setDiseaseCheckNotice(null);
    const clientRequestId = crypto.randomUUID();

    const context = {
      cropId,
      symptomsText: symptomNotes || `Visual disease inspection on ${plantName}`,
      daysSinceSymptoms: 3,
      recentWeather: 'wet' as const,
      wateringFrequency: 'daily' as const,
    };

    try {
      if (!isOnline) {
        await queueRunner.enqueue({
          id: clientRequestId,
          images: capturedImages.map((img) => ({
            part: img.part,
            blob: img.blob,
            widthPx: img.width,
            heightPx: img.height,
          })),
          context,
          locale,
        });
        triggerHaptic('success');
        setDiseaseCheckNotice('Offline mode: Disease check queued and will run automatically once signal returns.');
        setIsDiagnosingDisease(false);
        return;
      }

      const { diagnosisPipeline } = await import('../../../functions/src/diagnose/pipeline');
      const res = await diagnosisPipeline.runPipeline({
        diagnosisId: `diag-${clientRequestId.slice(0, 8)}`,
        images: capturedImages.map((img) => ({
          part: img.part,
          base64: img.base64,
          mimeType: 'image/jpeg',
        })),
        context,
        locale,
        useAiMock: false,
      });

      setIsDiagnosingDisease(false);
      triggerHaptic('success');
      setCurrentDiagnosisResult(res);
      setCurrentPlantResult(null);
    } catch (err: unknown) {
      setIsDiagnosingDisease(false);
      setDiseaseCheckNotice(
        err instanceof Error ? err.message : 'Unable to analyze this photo right now. Try capturing a close-up leaf shot.'
      );
    }
  };

  const handleScanForDiseaseFromPlant = (_cropId: string, _plantName: string) => {
    setCurrentPlantResult(null);
    setCurrentDiagnosisResult(null);
    setCapturedImages([]);
    setDiseaseCheckNotice(null);
    setActiveMode('diagnose');
  };

  const hasResult = Boolean(currentDiagnosisResult || currentPlantResult);

  // Full-screen camera mode when no result is open yet
  if (!hasResult) {
    return (
      <div className="fixed inset-0 z-50 bg-[#06110A] animate-in fade-in duration-150">
        <CameraWizard
          locale={locale}
          isOnline={isOnline}
          initialMode={activeMode}
          onDiagnosisComplete={handleDiagnosisComplete}
          onPlantIdentified={handlePlantIdentified}
          onNavigateTab={onNavigateTab}
          onClose={onClose}
        />
      </div>
    );
  }

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-[#F6F8F5] sm:bg-black/65 sm:backdrop-blur-xs flex flex-col sm:items-center sm:justify-center sm:p-4 animate-in fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#F6F8F5] w-full max-w-xl h-full sm:h-[90vh] sm:rounded-3xl flex flex-col shadow-2xl overflow-hidden sm:border sm:border-[#E6EBE4]"
      >
        {/* Top Navigation Bar */}
        <div className="bg-white border-b border-[#E6EBE4] px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={handleReset}
              className="w-10 h-10 min-w-[44px] min-h-[44px] rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700"
              title="Back to camera"
              aria-label="Back to camera"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h3 className="font-extrabold text-sm text-[#19201D] leading-tight truncate">
                {currentPlantResult ? 'Plant Details & Growing Tips' : 'Disease Assessment'}
              </h3>
              <p className="text-[11px] text-[#5E6D65] truncate">
                {currentPlantResult
                  ? `${currentPlantResult.commonName} · Enter symptoms or follow care guide`
                  : 'Reviewed Organic-First Agronomy Plan'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] text-xs font-bold text-[#2D6A4F] bg-[#D8F3DC]/80 hover:bg-[#D8F3DC] px-3 py-1.5 rounded-full flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Camera</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 min-w-[44px] min-h-[44px] rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
              title="Close"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Result Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {currentPlantResult ? (
            <PlantIdentificationResultView
              result={currentPlantResult}
              thumbnailUrl={thumbnailUrl}
              hasCapturedPhoto={capturedImages.length > 0}
              isDiagnosingDisease={isDiagnosingDisease}
              diseaseCheckNotice={diseaseCheckNotice}
              onReset={handleReset}
              onDiagnoseWithCapturedPhoto={handleDiagnoseWithCapturedPhoto}
              onScanForDisease={handleScanForDiseaseFromPlant}
              onAskBotanist={
                onAskBotanist
                  ? (plantName, stage) =>
                      onAskBotanist(
                        `What are the best organic care practices and common disease watchouts for ${plantName} in its ${stage} growth stage?`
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
          ) : null}
        </div>
      </div>
    </div>
  );
}
