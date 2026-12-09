import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Camera,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  ArrowRight,
  Loader2,
  Volume2,
  VolumeX,
  Plus,
  ArrowLeft,
  FileText,
  MessageSquare,
  Check,
  RefreshCw,
  Mic,
  MicOff,
  Sprout,
  Stethoscope,
  Sparkles,
  ScanLine,
  ArrowUp,
  ArrowDown,
  ZoomIn,
  SunMedium,
  Focus,
} from 'lucide-react';
import { processImageFile, type DiagnosisCaptureImage } from '../../lib/image';
import { queueRunner } from '../../lib/queue';
import { useVoiceDictation } from '../../lib/speech';
import type { PlantPart, Locale, SubmitDiagnosisRes, PlantIdentificationResult } from '@verdescan/shared';
import {
  identifyPlantSpecies,
  getCloseMatchCandidates,
  applySelectedCandidate,
  type PlantCandidateOption,
} from '../../lib/plant-identification';
import {
  getAvailableInspectionCrops,
  saveCustomCrop,
  subscribeGarden,
  type AvailableCrop,
} from '../../lib/garden';
import { triggerHaptic } from '../../lib/haptics';
import { evaluateFramePixels, type CameraGuidanceResult } from '../../lib/camera-guidance';

export interface PlantIdentifyCompletePayload {
  result: PlantIdentificationResult;
  thumbnailUrl: string;
  capturedImages: DiagnosisCaptureImage[];
}

export interface CameraWizardProps {
  locale: Locale;
  isOnline: boolean;
  onDiagnosisComplete: (result: SubmitDiagnosisRes, thumbnail?: string) => void;
  onPlantIdentified?: (payload: PlantIdentifyCompletePayload) => void;
  onNavigateTab?: (tab: 'garden' | 'guides') => void;
  onClose?: () => void;
  initialMode?: 'identify' | 'diagnose';
}

function getSourceLabel(source?: string): string {
  switch (source) {
    case 'plantnet':
      return 'Pl@ntNet';
    case 'floraapi':
      return 'FloraAPI';
    case 'gemini':
      return 'Botanical AI';
    case 'in-app-db':
      return 'In-App DB';
    default:
      return 'VerdeScan';
  }
}

export function CameraWizard({
  locale,
  isOnline,
  onDiagnosisComplete,
  onPlantIdentified,
  onClose,
  initialMode = 'identify',
}: CameraWizardProps) {
  const [activeMode, setActiveMode] = useState<'identify' | 'diagnose'>(initialMode);
  const [images, setImages] = useState<DiagnosisCaptureImage[]>([]);
  const [isCapturingLive, setIsCapturingLive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Crops available for inspection in Disease Diagnose mode
  const [availableCrops, setAvailableCrops] = useState<AvailableCrop[]>([]);
  const [selectedCrop, setSelectedCrop] = useState<string>('monstera');
  const [showAddCustomCrop, setShowAddCustomCrop] = useState(false);
  const [newCropInput, setNewCropInput] = useState('');

  // Floating Observations Drawer for Diagnose Disease mode
  const [showObservationsDropdown, setShowObservationsDropdown] = useState(false);
  const [quickNotes, setQuickNotes] = useState('');

  // Floating Candidate Selection Card in Identify Plant mode (>= 60% close matches)
  const [identifyResult, setIdentifyResult] = useState<PlantIdentificationResult | null>(null);
  const [closeCandidates, setCloseCandidates] = useState<PlantCandidateOption[]>([]);
  const [brokenCandidateThumbs, setBrokenCandidateThumbs] = useState<Record<string, boolean>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [queuedNotification, setQueuedNotification] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState(false);

  // Live Zoom & Optical Framing Guidance State
  const [zoomLevel, setZoomLevel] = useState<1 | 1.5 | 2>(1);
  const [guidance, setGuidance] = useState<CameraGuidanceResult | null>(null);
  const [uploadQualityTip, setUploadQualityTip] = useState<string | null>(null);

  const imagesRef = useRef<DiagnosisCaptureImage[]>([]);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analysisCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hardwareZoomSupportedRef = useRef<boolean>(false);
  const lastGuidanceCodeRef = useRef<string | null>(null);
  const pendingGuidanceCountRef = useRef<number>(0);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  // Sync mode if parent changes initialMode
  useEffect(() => {
    setActiveMode(initialMode);
    setIdentifyResult(null);
    setCloseCandidates([]);
    setActionError(null);
    setQueuedNotification(null);
  }, [initialMode]);

  // Hands-free Voice Dictation for Field Notes
  const {
    isListening: isNotesDictating,
    startListening: startNotesDictation,
    stopListening: stopNotesDictation,
    isSupported: isDictationSupported,
  } = useVoiceDictation((txt) => {
    setQuickNotes((prev) => {
      const combined = prev ? `${prev} ${txt}` : txt;
      return combined.slice(0, 300);
    });
  });

  // Load and subscribe to crops from garden / custom store
  const refreshCrops = useCallback(async () => {
    const list = await getAvailableInspectionCrops();
    const hasMonstera = list.some((c) => c.id === 'monstera');
    if (!hasMonstera) {
      list.unshift({
        id: 'monstera',
        name: 'Monstera',
        icon: '🪴',
        isCustom: true,
      });
    }
    setAvailableCrops(list);
  }, []);

  useEffect(() => {
    refreshCrops();
    const unsubscribe = subscribeGarden(() => {
      refreshCrops();
    });
    return unsubscribe;
  }, [refreshCrops]);

  // Audio instructions helper
  const playVoiceInstructions = () => {
    if (!('speechSynthesis' in window)) return;
    if (isReadingAloud) {
      window.speechSynthesis.cancel();
      setIsReadingAloud(false);
      return;
    }

    const text =
      activeMode === 'identify'
        ? locale === 'nl'
          ? 'VerdeScan Plantenherkenning. Houd het blad of de hele plant in het kader en maak een foto.'
          : 'VerdeScan Plant Identification. Frame the leaves, flower, or whole plant inside the viewfinder and tap capture.'
        : locale === 'nl'
        ? 'VerdeScan Diagnose. Maak duidelijke foto’s van de symptomen en voeg notities toe met de plusknop.'
        : 'VerdeScan Plant Disease Diagnosis. Capture clear close-up photos of spots or pests and add observations with the plus button.';

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.onend = () => setIsReadingAloud(false);
    utterance.onerror = () => setIsReadingAloud(false);
    window.speechSynthesis.speak(utterance);
    setIsReadingAloud(true);
  };

  // Start live camera stream
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Live camera unavailable in this browser. Use gallery upload below.');
        setIsCapturingLive(false);
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      hardwareZoomSupportedRef.current = false;

      // Detect hardware zoom capability on active track
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack && typeof videoTrack.getCapabilities === 'function') {
        const caps = videoTrack.getCapabilities() as MediaTrackCapabilities & { zoom?: { min: number; max: number } };
        if (caps.zoom && caps.zoom.max >= 1.5) {
          hardwareZoomSupportedRef.current = true;
        }
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCapturingLive(true);
    } catch {
      setCameraError('Camera permission denied or unavailable. You can still upload a plant photo below.');
      setIsCapturingLive(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    hardwareZoomSupportedRef.current = false;
    setIsCapturingLive(false);
  }, []);

  // Apply Zoom (hardware constraint if supported, plus digital transform/crop fallback)
  const applyCameraZoom = useCallback(async (targetZoom: 1 | 1.5 | 2) => {
    triggerHaptic('tap');
    setZoomLevel(targetZoom);
    const track = streamRef.current?.getVideoTracks()[0];
    if (track && hardwareZoomSupportedRef.current && typeof track.applyConstraints === 'function') {
      try {
        const caps = track.getCapabilities() as MediaTrackCapabilities & { zoom?: { min: number; max: number } };
        const clamped = caps.zoom
          ? Math.min(caps.zoom.max, Math.max(caps.zoom.min, targetZoom))
          : targetZoom;
        await track.applyConstraints({
          advanced: [{ zoom: clamped } as MediaTrackConstraintSet & { zoom: number }],
        });
      } catch {
        hardwareZoomSupportedRef.current = false;
      }
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [startCamera, stopCamera]);

  // Real-Time Botanical Framing & Lighting Analyzer (~450ms loop when viewfinder is live)
  useEffect(() => {
    if (!isCapturingLive || isSubmitting || Boolean(identifyResult)) {
      return;
    }

    if (!analysisCanvasRef.current) {
      analysisCanvasRef.current = document.createElement('canvas');
      analysisCanvasRef.current.width = 72;
      analysisCanvasRef.current.height = 54;
    }

    const analyzeLiveFrame = () => {
      const video = videoRef.current;
      const canvas = analysisCanvasRef.current;
      if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const vw = video.videoWidth;
      const vh = video.videoHeight;
      const effectiveScale = hardwareZoomSupportedRef.current ? 1 : zoomLevel;
      const cropW = vw / effectiveScale;
      const cropH = vh / effectiveScale;
      const sx = (vw - cropW) / 2;
      const sy = (vh - cropH) / 2;

      ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const next = evaluateFramePixels(imageData.data, canvas.width, canvas.height, {
        zoomLevel,
        mode: activeMode,
      });

      // Gentle 2-sample hysteresis to avoid erratic banner flipping
      if (lastGuidanceCodeRef.current === next.code || next.status === 'warn') {
        pendingGuidanceCountRef.current = 0;
        setGuidance(next);
      } else {
        pendingGuidanceCountRef.current += 1;
        if (pendingGuidanceCountRef.current >= 2 || lastGuidanceCodeRef.current === null) {
          lastGuidanceCodeRef.current = next.code;
          pendingGuidanceCountRef.current = 0;
          setGuidance(next);
        }
      }
    };

    analyzeLiveFrame();
    const timer = window.setInterval(analyzeLiveFrame, 450);
    return () => window.clearInterval(timer);
  }, [isCapturingLive, isSubmitting, identifyResult, zoomLevel, activeMode]);

  // Execute plant identification on captured images and populate >= 60% close match card
  const runPlantIdentification = useCallback(
    async (targetImages: DiagnosisCaptureImage[]) => {
      if (targetImages.length === 0) return;

      setIsSubmitting(true);
      setActionError(null);
      setIdentifyResult(null);
      setCloseCandidates([]);

      try {
        const result = await identifyPlantSpecies({
          base64: targetImages[0].base64,
          images: targetImages.map((img) => ({
            base64: img.base64,
            mimeType: 'image/jpeg',
            part: img.part,
          })),
          mimeType: 'image/jpeg',
          plantPart: targetImages[0].part,
          notes: quickNotes.trim(),
          stageHint: 'auto',
          location: 'Garden & Agricultural Plot',
        });

        const candidates = getCloseMatchCandidates(result, 0.58);
        setIdentifyResult(result);
        setCloseCandidates(candidates);
        setIsSubmitting(false);
        triggerHaptic('success');
      } catch (err: unknown) {
        setIsSubmitting(false);
        triggerHaptic('warning');
        setActionError(
          err instanceof Error ? err.message : 'Plant identification failed. Please snap another clear leaf photo.'
        );
      }
    },
    [quickNotes]
  );

  // Process any File or Blob through EXIF stripper and quality analyzer
  const processAndAppendImage = useCallback(
    async (blob: Blob | File, defaultPart: PlantPart = 'leaf'): Promise<DiagnosisCaptureImage | null> => {
      if (imagesRef.current.length >= 4) {
        triggerHaptic('warning');
        setActionError('Maximum of 4 photos reached.');
        return null;
      }
      try {
        const processed = await processImageFile(blob);
        const previewUrl = URL.createObjectURL(processed.blob);

        const newImage: DiagnosisCaptureImage = {
          id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          blob: processed.blob,
          previewUrl,
          base64: processed.base64,
          part: defaultPart,
          width: processed.width,
          height: processed.height,
          quality: processed.quality,
        };

        const updated = [...imagesRef.current, newImage];
        imagesRef.current = updated;
        setImages(updated);
        triggerHaptic('tap');
        setActionError(null);
        return newImage;
      } catch {
        setActionError('Could not process photo. Please choose another image.');
        return null;
      }
    },
    []
  );

  // Capture frame from live video (applying crop when digital zoom is active)
  const captureFrame = async () => {
    if (!videoRef.current) return;
    if (isSubmitting) return;

    triggerHaptic('shutter');
    const video = videoRef.current;
    const vw = video.videoWidth || 720;
    const vh = video.videoHeight || 960;
    const effectiveScale = hardwareZoomSupportedRef.current ? 1 : zoomLevel;
    const cropW = vw / effectiveScale;
    const cropH = vh / effectiveScale;
    const sx = (vw - cropW) / 2;
    const sy = (vh - cropH) / 2;

    const canvas = document.createElement('canvas');
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        // In Identify mode, replace previous specimen shot unless user explicitly adds extra angle
        if (activeMode === 'identify' && identifyResult === null && imagesRef.current.length > 0 && !isSubmitting) {
          imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
          imagesRef.current = [];
          setImages([]);
        }
        const captured = await processAndAppendImage(blob, imagesRef.current.length === 0 ? 'leaf' : 'whole');
        if (captured) {
          if (captured.quality?.isBlurry) {
            setUploadQualityTip('Photo looks slightly soft — hold steady for sharper leaf veins.');
          } else if (captured.quality?.isDark) {
            setUploadQualityTip('Photo is dimly lit — brighter daylight improves species confidence.');
          } else {
            setUploadQualityTip(null);
          }
          if (activeMode === 'identify') {
            await runPlantIdentification(imagesRef.current);
          }
        }
      },
      'image/jpeg',
      0.86
    );
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    // Reset previous single scan when starting a fresh identification upload
    if (activeMode === 'identify' && imagesRef.current.length > 0 && !identifyResult) {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
      imagesRef.current = [];
      setImages([]);
    }

    const remainingSlots = 4 - imagesRef.current.length;
    const toProcess = Array.from(files).slice(0, remainingSlots);

    let lastQuality: DiagnosisCaptureImage['quality'] | undefined;
    for (let idx = 0; idx < toProcess.length; idx++) {
      const processed = await processAndAppendImage(
        toProcess[idx],
        idx === 0 && imagesRef.current.length === 0 ? 'leaf' : 'whole'
      );
      if (processed) lastQuality = processed.quality;
    }

    if (lastQuality?.isBlurry) {
      setUploadQualityTip('Uploaded image looks slightly blurry — crop close to a single crisp leaf if matches seem unsure.');
    } else if (lastQuality?.isDark) {
      setUploadQualityTip('Uploaded image is dark — brighter lighting boosts accuracy.');
    } else {
      setUploadQualityTip(null);
    }

    e.target.value = '';

    if (activeMode === 'identify' && imagesRef.current.length > 0) {
      await runPlantIdentification(imagesRef.current);
    }
  };

  const handleRetake = () => {
    triggerHaptic('tap');
    imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    imagesRef.current = [];
    setImages([]);
    setIdentifyResult(null);
    setCloseCandidates([]);
    setActionError(null);
    setUploadQualityTip(null);
  };

  const removeImage = (id: string) => {
    triggerHaptic('tap');
    const item = imagesRef.current.find((img) => img.id === id);
    if (item) URL.revokeObjectURL(item.previewUrl);
    const updated = imagesRef.current.filter((img) => img.id !== id);
    imagesRef.current = updated;
    setImages(updated);
  };

  const handleAddCustomCrop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCropInput.trim()) return;
    const created = saveCustomCrop(newCropInput.trim());
    setSelectedCrop(created.id);
    setNewCropInput('');
    setShowAddCustomCrop(false);
  };

  const handleSelectCandidate = (candidate: PlantCandidateOption) => {
    if (!identifyResult) return;
    triggerHaptic('success');
    const enriched = applySelectedCandidate(identifyResult, candidate);
    const primaryPreview = imagesRef.current[0]?.previewUrl || '';
    onPlantIdentified?.({
      result: enriched,
      thumbnailUrl: primaryPreview,
      capturedImages: imagesRef.current,
    });
  };

  // Submit disease diagnosis request in Diagnose mode
  const handleDiagnoseSubmit = async () => {
    if (imagesRef.current.length === 0) {
      setActionError('Take or upload at least one leaf photo to diagnose disease.');
      return;
    }

    setIsSubmitting(true);
    setQueuedNotification(null);
    setActionError(null);

    const clientRequestId = crypto.randomUUID();
    const combinedSymptoms = quickNotes.trim() || 'Visual foliar diagnosis inspection';

    const context = {
      cropId: selectedCrop,
      symptomsText: combinedSymptoms,
      daysSinceSymptoms: 3,
      recentWeather: 'wet' as const,
      wateringFrequency: 'daily' as const,
    };

    try {
      if (!isOnline) {
        await queueRunner.enqueue({
          id: clientRequestId,
          images: imagesRef.current.map((img) => ({
            part: img.part,
            blob: img.blob,
            widthPx: img.width,
            heightPx: img.height,
          })),
          context,
          locale: 'en',
        });
        triggerHaptic('success');
        setQueuedNotification('Diagnosis saved offline in queue. It will process automatically when signal returns.');
        setIsSubmitting(false);
      } else {
        const pipelinePayload = imagesRef.current.map((img) => ({
          part: img.part,
          base64: img.base64,
          mimeType: 'image/jpeg',
        }));

        const { diagnosisPipeline } = await import('../../../functions/src/diagnose/pipeline');
        const res = await diagnosisPipeline.runPipeline({
          diagnosisId: `diag-${clientRequestId.slice(0, 8)}`,
          images: pipelinePayload,
          context,
          locale: 'en',
          useAiMock: false,
        });

        setIsSubmitting(false);
        triggerHaptic('success');
        onDiagnosisComplete(res, imagesRef.current[0]?.previewUrl);
      }
    } catch (err: unknown) {
      setIsSubmitting(false);
      setActionError(err instanceof Error ? err.message : 'Diagnosis submission failed. Try again.');
    }
  };

  const selectedCropObj = availableCrops.find((c) => c.id === selectedCrop);
  const showingFrozenIdentifyFrame =
    activeMode === 'identify' && images.length > 0 && (isSubmitting || Boolean(identifyResult));
  const hasHighConfidenceAlternatives =
    closeCandidates.filter((c) => c.confidence >= 0.58).length > 1;
  const showLiveGuidance =
    isCapturingLive &&
    !isSubmitting &&
    !identifyResult &&
    Boolean(guidance && guidance.status !== 'good' && guidance.code !== 'optimal');

  const renderGuidanceIcon = () => {
    switch (guidance?.code) {
      case 'move_left':
        return <ArrowLeft className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />;
      case 'move_right':
        return <ArrowRight className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />;
      case 'move_up':
        return <ArrowUp className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />;
      case 'move_down':
        return <ArrowDown className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />;
      case 'move_closer':
      case 'zoom_in':
        return <ZoomIn className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />;
      case 'too_dark':
      case 'too_bright':
        return <SunMedium className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      case 'blurry':
        return <Focus className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
      default:
        return <ScanLine className="w-3.5 h-3.5 text-[#78C441] shrink-0" />;
    }
  };

  return (
    <div className="relative w-full h-full min-h-[100dvh] bg-[#06110A] text-white overflow-hidden select-none flex flex-col justify-between">
      {/* FULL-SCREEN VIEWFINDER / CAPTURED SPECIMEN CANVAS */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          style={
            !hardwareZoomSupportedRef.current && zoomLevel > 1
              ? { transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }
              : undefined
          }
          className={`w-full h-full object-cover transition-all duration-300 ${
            isCapturingLive ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />

        {/* Frozen Captured Image Preview while Scanning or Selecting Close Matches */}
        {showingFrozenIdentifyFrame && images[0]?.previewUrl && (
          <img
            src={images[0].previewUrl}
            alt="Captured plant specimen"
            className="absolute inset-0 w-full h-full object-cover z-10 animate-in fade-in duration-200"
          />
        )}

        {/* Full-Screen Continuous Scanning Beam Effect (Edge-to-Edge) */}
        {!identifyResult && (isCapturingLive || isSubmitting) && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-15 pointer-events-none overflow-hidden"
          >
            <div className="verdescan-scan-beam absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#78C441] to-transparent shadow-[0_0_24px_rgba(120,196,65,0.95)]">
              <div className="h-16 -mt-8 bg-gradient-to-b from-transparent via-[#78C441]/25 to-transparent" />
            </div>
          </div>
        )}

        {/* Fallback Ambient Viewfinder if Hardware Camera Isn't Active */}
        {!isCapturingLive && !showingFrozenIdentifyFrame && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#091A10] via-[#0E2919] to-[#06110A] px-6 text-center space-y-4">
            <div className="w-24 h-24 rounded-full border-2 border-dashed border-[#78C441]/70 flex items-center justify-center bg-black/30">
              <Camera className="w-9 h-9 text-[#78C441]" />
            </div>
            <div className="space-y-1.5 max-w-xs">
              <h3 className="text-base font-extrabold text-white">Camera Ready</h3>
              <p className="text-xs text-[#A3D995] leading-relaxed">
                {cameraError || 'Allow camera permission or upload a crisp plant photo from your gallery.'}
              </p>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={startCamera}
                className="touch-target bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-4 py-2.5 rounded-full border border-white/20 flex items-center gap-1.5 min-h-[44px]"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Start Camera</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="touch-target bg-[#78C441] hover:bg-[#6BB536] text-[#081C11] text-xs font-extrabold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-1.5 min-h-[44px]"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Photo</span>
              </button>
            </div>
          </div>
        )}

        {/* Subtle Dark Scrims for Legibility in Daylight */}
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none z-10" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/85 via-black/45 to-transparent pointer-events-none z-10" />
      </div>

      {/* TOP CONTROLS: BACK BUTTON + TWO OPTIONS (IDENTIFY PLANT | DIAGNOSE DISEASE) + AUDIO GUIDE */}
      <header className="relative z-30 pt-4 px-4 flex items-center justify-between gap-2 max-w-2xl w-full mx-auto">
        <button
          type="button"
          onClick={() => {
            stopCamera();
            onClose?.();
          }}
          className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/15 text-white flex items-center justify-center shadow-lg active:scale-95 transition-all"
          title="Close Camera"
          aria-label="Close Camera"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Two Options on Top: Identify Plant | Diagnose Disease */}
        <div
          role="tablist"
          aria-label="Camera scan mode"
          className="bg-black/60 backdrop-blur-xl p-1 rounded-full border border-white/20 flex items-center gap-1 shadow-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'identify'}
            onClick={() => {
              triggerHaptic('tap');
              setActiveMode('identify');
              setIdentifyResult(null);
              setCloseCandidates([]);
              setActionError(null);
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeMode === 'identify'
                ? 'bg-[#78C441] text-[#081C11] shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" />
            <span>Identify Plant</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeMode === 'diagnose'}
            onClick={() => {
              triggerHaptic('tap');
              setActiveMode('diagnose');
              setIdentifyResult(null);
              setCloseCandidates([]);
              setActionError(null);
            }}
            className={`px-3.5 py-2 min-h-[40px] rounded-full text-xs font-extrabold transition-all flex items-center gap-1.5 ${
              activeMode === 'diagnose'
                ? 'bg-[#78C441] text-[#081C11] shadow-sm'
                : 'text-white/80 hover:text-white'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5" />
            <span>Diagnose Disease</span>
          </button>
        </div>

        <button
          type="button"
          onClick={playVoiceInstructions}
          className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-full backdrop-blur-md border border-white/15 flex items-center justify-center text-white shadow-lg transition-all ${
            isReadingAloud ? 'bg-[#E09F3E] animate-pulse' : 'bg-black/50 hover:bg-black/70'
          }`}
          title="Audio guidance"
          aria-label="Audio guidance"
        >
          {isReadingAloud ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </header>

      {/* UNOBSTRUCTED FULL-SCREEN VIEWPORT OVERLAY (CONDITIONAL GUIDANCE + SCAN STATUS + ZOOM) */}
      {!identifyResult && (
        <div className="relative z-20 flex-1 flex flex-col items-center justify-between px-4 py-3 pointer-events-none">
          {/* Conditional Guidance Pill — rendered ONLY when camera framing/light/focus needs adjustment */}
          <div className="flex flex-col items-center gap-1.5 pt-1">
            {showLiveGuidance && guidance && (
              <div
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border shadow-lg backdrop-blur-md flex items-center gap-2 transition-all animate-in fade-in duration-150 pointer-events-auto ${
                  guidance.status === 'warn'
                    ? 'bg-[#3B1E08]/90 border-amber-400 text-amber-100'
                    : 'bg-black/70 border-white/25 text-white'
                }`}
              >
                {renderGuidanceIcon()}
                <span>{guidance.instruction}</span>
                {guidance.suggestZoom && (
                  <button
                    type="button"
                    onClick={() => applyCameraZoom(zoomLevel < 1.5 ? 1.5 : 2)}
                    className="ml-1 bg-[#78C441] hover:bg-[#6BB536] text-[#081C11] text-[10px] font-black px-2.5 py-0.5 rounded-full min-h-[26px] transition-colors"
                  >
                    Zoom {zoomLevel < 1.5 ? '1.5x' : '2x'}
                  </button>
                )}
              </div>
            )}

            {uploadQualityTip && (
              <div className="bg-[#3B1E08]/90 border border-amber-400/50 text-amber-100 text-[11px] font-semibold px-3 py-1.5 rounded-full shadow backdrop-blur-md pointer-events-auto">
                {uploadQualityTip}
              </div>
            )}
          </div>

          {/* Center Processing Indicator Only While Analyzing */}
          {isSubmitting && (
            <div className="bg-black/65 backdrop-blur-md border border-[#78C441]/50 rounded-3xl px-5 py-4 flex flex-col items-center justify-center gap-2 text-center shadow-2xl">
              <div className="w-11 h-11 rounded-full bg-[#78C441]/20 border border-[#78C441] flex items-center justify-center">
                <Loader2 className="w-5 h-5 text-[#86EFAC] animate-spin" />
              </div>
              <span className="text-xs font-extrabold text-white tracking-wide">
                {activeMode === 'identify' ? 'Scanning Leaves & Flora...' : 'Analyzing Symptoms...'}
              </span>
              <span className="text-[11px] text-[#A3D995]">
                {activeMode === 'identify'
                  ? 'Matching Pl@ntNet, FloraAPI & Botanical Keys'
                  : 'Running Agronomic Pathology Checks'}
              </span>
            </div>
          )}

          {/* Interactive Optical / Digital Zoom Selector (1x, 1.5x, 2x) */}
          {isCapturingLive && !isSubmitting && (
            <div className="mt-auto flex items-center gap-1 bg-black/55 backdrop-blur-md border border-white/20 rounded-full p-1 shadow-lg pointer-events-auto">
              {([1, 1.5, 2] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => applyCameraZoom(z)}
                  className={`px-3 py-1 min-h-[34px] rounded-full text-[11px] font-extrabold transition-all ${
                    zoomLevel === z
                      ? 'bg-[#78C441] text-[#081C11] shadow-xs'
                      : 'text-white/80 hover:text-white'
                  }`}
                  aria-label={`Set camera zoom to ${z}x`}
                >
                  {z}x
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* FLOATING CANDIDATE SELECTION CARD (>= 60% CLOSE MATCHES) IN IDENTIFY PLANT MODE */}
      {activeMode === 'identify' && identifyResult && (
        <div className="relative z-40 mt-auto mx-4 mb-5 sm:mx-auto sm:max-w-lg w-auto animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-[#0B1D13]/92 backdrop-blur-xl border border-white/25 rounded-3xl p-4 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#86EFAC]" />
                  <h3 className="text-sm font-black text-white">
                    {hasHighConfidenceAlternatives
                      ? 'Possible Plant Matches (60%+)'
                      : 'Plant Match Found'}
                  </h3>
                </div>
                <p className="text-[11px] text-white/75 leading-snug">
                  {hasHighConfidenceAlternatives
                    ? 'Leaves resemble multiple species — select the exact plant for growing tips & disease check.'
                    : 'Tap the identified plant to open growing tips & enter disease symptoms.'}
                </p>
              </div>

              <button
                type="button"
                onClick={handleRetake}
                className="shrink-0 bg-white/15 hover:bg-white/25 text-white text-xs font-bold px-3 py-2 rounded-full border border-white/15 flex items-center gap-1 min-h-[40px] active:scale-95 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>
            </div>

            <div className="max-h-[42dvh] overflow-y-auto space-y-2 pr-0.5">
              {closeCandidates.map((candidate, index) => {
                const candidateKey = `${candidate.scientificName}-${index}`;
                const thumbSrc =
                  (!brokenCandidateThumbs[candidateKey] && candidate.referenceImageUrl) ||
                  images[0]?.previewUrl ||
                  '';
                const pct = Math.round(candidate.confidence * 100);

                return (
                  <button
                    key={candidateKey}
                    type="button"
                    onClick={() => handleSelectCandidate(candidate)}
                    className="w-full min-h-[64px] flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/10 hover:bg-[#78C441]/25 border border-white/15 hover:border-[#78C441] text-left transition-all active:scale-[0.99] group"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-[#1A3B29] to-[#2D6A4F] border border-white/20 shrink-0 flex items-center justify-center relative">
                        <Sprout className="w-5 h-5 text-[#86EFAC]/70" />
                        {thumbSrc && (
                          <img
                            src={thumbSrc}
                            alt={candidate.commonName}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenCandidateThumbs((prev) => ({ ...prev, [candidateKey]: true }))
                            }
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-sm font-extrabold text-white truncate">
                          {candidate.commonName}
                        </p>
                        <p className="text-[11px] text-white/80 truncate">
                          <span className="font-extrabold text-[#86EFAC]">{pct}% match</span>
                          <span className="mx-1.5 text-white/40">&middot;</span>
                          <span className="italic">{candidate.scientificName}</span>
                        </p>
                        <p className="text-[10px] text-white/60 truncate">
                          {candidate.family || 'Botanical Taxon'} &middot; {getSourceLabel(candidate.source || identifyResult.source)}
                        </p>
                      </div>
                    </div>

                    <div className="w-9 h-9 rounded-full bg-white/15 group-hover:bg-[#78C441] text-white group-hover:text-[#081C11] flex items-center justify-center shrink-0 transition-colors">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* OBSERVATIONS DROPDOWN SHEET IN DIAGNOSE MODE */}
      {activeMode === 'diagnose' && showObservationsDropdown && (
        <div className="relative z-40 mx-4 mb-2 sm:mx-auto sm:max-w-lg w-auto bg-[#0D1E14]/95 backdrop-blur-xl border border-white/25 rounded-3xl p-4 text-white shadow-2xl space-y-3 animate-in fade-in slide-in-from-bottom-3 max-h-[54dvh] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-white/15 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#4DB6AC] text-white flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-white">Disease Notes & Observations</h4>
                <p className="text-[10px] text-white/70">Describe spots, pests, watering, or recent fertilizer</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {isDictationSupported && (
                <button
                  type="button"
                  onClick={isNotesDictating ? stopNotesDictation : startNotesDictation}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    isNotesDictating
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-white/20 hover:bg-white/30 text-white'
                  }`}
                  title={isNotesDictating ? 'Stop Recording' : 'Voice Dictate'}
                >
                  {isNotesDictating ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowObservationsDropdown(false)}
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center text-xs font-bold"
              >
                ✕
              </button>
            </div>
          </div>

          <textarea
            value={quickNotes}
            onChange={(e) => setQuickNotes(e.target.value.slice(0, 300))}
            rows={3}
            placeholder="e.g. Brown rings on lower leaves, white dust on undersides, saw small aphids near stem..."
            className="w-full text-xs font-medium bg-white/10 text-white placeholder-white/50 border border-white/20 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#78C441]"
          />

          <div className="flex flex-wrap gap-1.5">
            {[
              'Pests near base',
              'Brown spots with yellow halos',
              'White powdery dust',
              'Curled leaf edges',
              'Midday wilting',
            ].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setQuickNotes((prev) => (prev ? `${prev}, ${tag}` : tag))}
                className="text-[11px] font-semibold text-white bg-white/15 hover:bg-white/25 px-2.5 py-1.5 rounded-full border border-white/10 min-h-[36px]"
              >
                + {tag}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowObservationsDropdown(false)}
            className="touch-target w-full bg-[#78C441] hover:bg-[#6BB536] text-[#081C11] font-extrabold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 min-h-[44px]"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Save Observations</span>
          </button>
        </div>
      )}

      {/* INLINE CROP SWITCHER DRAWER IN DIAGNOSE MODE */}
      {activeMode === 'diagnose' && showAddCustomCrop && (
        <div className="relative z-40 mx-4 mb-2 sm:mx-auto sm:max-w-lg w-auto bg-[#0D1E14]/95 backdrop-blur-xl border border-white/25 rounded-3xl p-4 text-white shadow-2xl space-y-3 animate-in fade-in slide-in-from-bottom-2">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-extrabold text-white">Select or Add Plant for Diagnosis</h4>
            <button
              type="button"
              onClick={() => setShowAddCustomCrop(false)}
              className="w-8 h-8 rounded-full bg-white/15 text-white text-xs font-bold flex items-center justify-center"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleAddCustomCrop} className="flex gap-2">
            <input
              type="text"
              value={newCropInput}
              onChange={(e) => setNewCropInput(e.target.value)}
              placeholder="e.g. Tomato, Cassava, Monstera..."
              className="flex-1 text-xs font-bold bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-xl px-3 py-2 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#78C441]"
            />
            <button
              type="submit"
              disabled={!newCropInput.trim()}
              className="bg-[#78C441] hover:bg-[#6BB536] disabled:bg-white/20 text-[#081C11] font-extrabold text-xs px-4 py-2 rounded-xl min-h-[44px]"
            >
              Add
            </button>
          </form>
          <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
            {availableCrops.slice(0, 10).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCrop(c.id);
                  setShowAddCustomCrop(false);
                }}
                className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all flex items-center gap-1 min-h-[36px] ${
                  selectedCrop === c.id
                    ? 'bg-[#78C441] text-[#081C11]'
                    : 'bg-white/10 text-white/85 border border-white/15'
                }`}
              >
                <span>{c.icon}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* BOTTOM DOCK: STATUS ERRORS + DIAGNOSE TOOLS + SHUTTER CONTROLS */}
      {!identifyResult && (
        <footer className="relative z-30 px-4 pb-6 pt-2 space-y-3 max-w-lg w-full mx-auto">
          {actionError && (
            <div className="p-3 bg-[#7F1D1D]/90 backdrop-blur-md border border-red-400/40 rounded-2xl text-xs text-white flex items-center justify-between gap-2 shadow-lg">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-red-300 shrink-0" />
                <span className="truncate">{actionError}</span>
              </div>
              {activeMode === 'identify' && images.length > 0 && (
                <button
                  type="button"
                  onClick={() => runPlantIdentification(images)}
                  className="shrink-0 bg-white/20 hover:bg-white/30 px-2.5 py-1 rounded-full text-[11px] font-bold"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {queuedNotification && (
            <div className="p-3 bg-[#78350F]/90 backdrop-blur-md border border-amber-400/40 rounded-2xl text-xs text-white flex items-center gap-2 shadow-lg">
              <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <span>{queuedNotification}</span>
            </div>
          )}

          {/* Diagnose Mode Multi-Photo & Crop Context Frosted Bar */}
          {activeMode === 'diagnose' && (
            <div className="space-y-2.5">
              {images.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                  {images.map((img, i) => (
                    <div
                      key={img.id}
                      className="relative w-14 h-14 rounded-xl overflow-hidden border-2 border-white/30 shrink-0 bg-black/50"
                    >
                      <img src={img.previewUrl} alt={`Shot ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        className="absolute top-0.5 right-0.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center"
                        aria-label="Remove photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleDiagnoseSubmit}
                    disabled={isSubmitting}
                    className="ml-auto shrink-0 bg-[#78C441] hover:bg-[#6BB536] text-[#081C11] font-extrabold text-xs px-4 py-3 rounded-2xl shadow-lg flex items-center gap-1.5 min-h-[48px] active:scale-95 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Analyzing...</span>
                      </>
                    ) : (
                      <>
                        <span>Diagnose ({images.length})</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}

              <div className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-2xl p-2.5 flex items-center justify-between gap-2 shadow-xl">
                <button
                  type="button"
                  onClick={() => setShowAddCustomCrop((prev) => !prev)}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left min-h-[44px]"
                >
                  <div className="w-10 h-10 rounded-xl bg-black/35 border border-white/20 flex items-center justify-center text-lg shrink-0">
                    {selectedCropObj?.icon || '🌿'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-bold text-[#A3D995] uppercase tracking-wider">
                      Inspecting Plant &middot; Tap to change
                    </p>
                    <p className="text-xs font-extrabold text-white truncate">
                      {selectedCropObj?.name || 'Monstera'}
                    </p>
                    {quickNotes && (
                      <p className="text-[10px] text-white/80 truncate flex items-center gap-1">
                        <MessageSquare className="w-3 h-3 text-[#4DB6AC] shrink-0" />
                        <span>{quickNotes}</span>
                      </p>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setShowObservationsDropdown((prev) => !prev)}
                  className={`w-11 h-11 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center shadow-md active:scale-95 transition-all shrink-0 ${
                    showObservationsDropdown
                      ? 'bg-white text-[#1A3B29] rotate-45'
                      : 'bg-[#4DB6AC] hover:bg-[#399d94] text-white'
                  }`}
                  title="Add disease notes & symptoms"
                  aria-label="Add disease notes"
                >
                  <Plus className="w-5 h-5 stroke-[2.5]" />
                </button>
              </div>
            </div>
          )}

          {/* Shutter Action Row */}
          <div className="flex items-center justify-center gap-8 pt-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSubmitting}
              className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-md text-white flex items-center justify-center border border-white/25 active:scale-95 transition-all shadow-lg"
              title="Upload photo from gallery"
              aria-label="Upload photo from gallery"
            >
              <Upload className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={isCapturingLive ? captureFrame : () => fileInputRef.current?.click()}
              disabled={isSubmitting || (activeMode === 'diagnose' && images.length >= 4)}
              className="w-20 h-20 rounded-full bg-white/25 backdrop-blur-xs p-1.5 flex items-center justify-center border-4 border-white shadow-2xl active:scale-90 transition-all disabled:opacity-60"
              title={activeMode === 'identify' ? 'Capture & Identify Plant' : 'Capture Symptom Photo'}
              aria-label={activeMode === 'identify' ? 'Capture & Identify Plant' : 'Capture Symptom Photo'}
            >
              <div className="w-full h-full rounded-full bg-white hover:bg-[#D8F3DC] transition-colors flex items-center justify-center text-[#081C11]">
                {isSubmitting ? (
                  <Loader2 className="w-7 h-7 animate-spin text-[#2D6A4F]" />
                ) : (
                  <Camera className="w-7 h-7" />
                )}
              </div>
            </button>

            <div className="w-12 h-12 min-w-[44px] min-h-[44px] rounded-full bg-black/55 backdrop-blur-md text-white flex flex-col items-center justify-center border border-white/25 shadow-lg">
              {activeMode === 'identify' ? (
                <>
                  <Sprout className="w-4 h-4 text-[#86EFAC]" />
                  <span className="text-[9px] font-bold text-white/80">Auto</span>
                </>
              ) : (
                <>
                  <span className="text-xs font-extrabold text-[#86EFAC]">{images.length}/4</span>
                  <span className="text-[8px] uppercase text-white/70">Photos</span>
                </>
              )}
            </div>
          </div>
        </footer>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/webp,image/png"
        multiple={activeMode === 'diagnose'}
        onChange={handleFileUpload}
        className="hidden"
      />
    </div>
  );
}
