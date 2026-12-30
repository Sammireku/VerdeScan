// T-025: Hands-free Voice Dictation & Text-to-Speech Audio Playback for VerdeScan Field Agronomy
import { useState, useEffect, useCallback, useRef } from 'react';

const SPEECH_LOCALE_MAP: Record<string, string> = {
  en: 'en-US',
  nl: 'nl-NL',
  fr: 'fr-FR',
  es: 'es-ES',
  sw: 'sw-KE',
  ha: 'ha-NG',
  tw: 'ak-GH',
};

export function resolveSpeechLocale(appLocale?: string): string {
  if (!appLocale) return 'en-US';
  if (appLocale.includes('-')) return appLocale;
  return SPEECH_LOCALE_MAP[appLocale.toLowerCase()] ?? 'en-US';
}

export function formatSpeechError(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access denied. Enable mic permission in browser settings.';
    case 'audio-capture':
      return 'No microphone detected. Check your device microphone and try again.';
    case 'network':
      return 'Voice recognition needs an active connection on this browser.';
    case 'language-not-supported':
      return 'Voice dictation for this language is unavailable; try switching to English.';
    case 'aborted':
      return '';
    case 'no-speech':
      return '';
    default:
      return 'Could not capture speech. Please try again or type your question.';
  }
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export interface VoiceDictationOptions {
  /** BCP-47 tag or app locale code (e.g. 'en', 'nl', 'fr', 'en-US'). Defaults to 'en-US'. */
  lang?: string;
  /** Keep listening across pauses. Defaults to true. */
  continuous?: boolean;
  /** Emit live partial results while speaking. Defaults to true. */
  interimResults?: boolean;
  /** Auto-stop listening after this many milliseconds of silence once speech starts. */
  silenceTimeoutMs?: number;
  /** Callback fired with combined final + interim transcript. */
  onTranscript?: (text: string) => void;
  /** Callback fired with separate final and interim segments. */
  onSegments?: (finalText: string, interimText: string) => void;
  /** Callback fired when listening ends cleanly with the final captured transcript. */
  onSessionEnd?: (finalText: string, reason: 'stopped' | 'aborted' | 'auto') => void;
}

// Speech-to-Text (Voice Dictation)
export function useVoiceDictation(
  onTranscriptOrOptions?: ((text: string) => void) | VoiceDictationOptions
) {
  const options: VoiceDictationOptions =
    typeof onTranscriptOrOptions === 'function'
      ? { onTranscript: onTranscriptOrOptions }
      : (onTranscriptOrOptions ?? {});

  const resolvedLang = resolveSpeechLocale(options.lang);
  const continuous = options.continuous ?? true;
  const interimResults = options.interimResults ?? true;
  const silenceTimeoutMs = options.silenceTimeoutMs ?? 0;

  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSupported, setIsSupported] = useState<boolean>(() => Boolean(getSpeechRecognitionCtor()));
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onTranscriptRef = useRef(options.onTranscript);
  const onSegmentsRef = useRef(options.onSegments);
  const onSessionEndRef = useRef(options.onSessionEnd);
  const latestFinalRef = useRef('');
  const latestCombinedRef = useRef('');
  const endReasonRef = useRef<'stopped' | 'aborted' | 'auto'>('auto');
  const silenceTimerRef = useRef<number | null>(null);
  const isListeningRef = useRef(false);

  onTranscriptRef.current = options.onTranscript;
  onSegmentsRef.current = options.onSegments;
  onSessionEndRef.current = options.onSessionEnd;

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const SpeechRecognitionCtor = getSpeechRecognitionCtor();
    if (!SpeechRecognitionCtor) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    let recognition: SpeechRecognitionInstance;
    try {
      recognition = new SpeechRecognitionCtor();
    } catch {
      setIsSupported(false);
      return;
    }

    recognition.continuous = continuous;
    recognition.interimResults = interimResults;
    recognition.lang = resolvedLang;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = 0; i < event.results.length; i++) {
        const result = event.results[i];
        const piece = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalChunk += piece;
        } else {
          interimChunk += piece;
        }
      }

      const trimmedFinal = finalChunk.trim();
      const trimmedInterim = interimChunk.trim();
      const combined = [trimmedFinal, trimmedInterim].filter(Boolean).join(' ').trim();

      latestFinalRef.current = trimmedFinal;
      latestCombinedRef.current = combined;

      setFinalTranscript(trimmedFinal);
      setInterimTranscript(trimmedInterim);
      setTranscript(combined);

      if (onSegmentsRef.current) {
        onSegmentsRef.current(trimmedFinal, trimmedInterim);
      }
      if (onTranscriptRef.current) {
        onTranscriptRef.current(combined);
      }

      if (silenceTimeoutMs > 0 && combined.length > 0) {
        clearSilenceTimer();
        silenceTimerRef.current = window.setTimeout(() => {
          endReasonRef.current = 'auto';
          try {
            recognition.stop();
          } catch {
            // Ignore stop errors if already ended
          }
        }, silenceTimeoutMs);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      clearSilenceTimer();
      const formatted = formatSpeechError(event.error);
      if (formatted) {
        setError(formatted);
      }
      if (event.error === 'aborted') {
        endReasonRef.current = 'aborted';
      }
      isListeningRef.current = false;
      setIsListening(false);
    };

    recognition.onend = () => {
      clearSilenceTimer();
      const wasActive = isListeningRef.current;
      isListeningRef.current = false;
      setIsListening(false);
      setInterimTranscript('');

      if (wasActive && onSessionEndRef.current) {
        const captured = latestCombinedRef.current || latestFinalRef.current;
        onSessionEndRef.current(captured, endReasonRef.current);
      }
      endReasonRef.current = 'auto';
    };

    recognitionRef.current = recognition;

    return () => {
      clearSilenceTimer();
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // Ignore teardown errors
      }
      recognitionRef.current = null;
      isListeningRef.current = false;
    };
  }, [clearSilenceTimer, continuous, interimResults, resolvedLang, silenceTimeoutMs]);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return false;
    clearSilenceTimer();
    setError(null);
    latestFinalRef.current = '';
    latestCombinedRef.current = '';
    setTranscript('');
    setFinalTranscript('');
    setInterimTranscript('');
    endReasonRef.current = 'auto';
    try {
      recognition.lang = resolvedLang;
      recognition.start();
      isListeningRef.current = true;
      setIsListening(true);
      return true;
    } catch {
      isListeningRef.current = true;
      setIsListening(true);
      return true;
    }
  }, [clearSilenceTimer, resolvedLang]);

  const stopListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;
    clearSilenceTimer();
    endReasonRef.current = 'stopped';
    try {
      recognition.stop();
    } catch {
      isListeningRef.current = false;
      setIsListening(false);
    }
  }, [clearSilenceTimer]);

  const abortListening = useCallback(() => {
    const recognition = recognitionRef.current;
    clearSilenceTimer();
    endReasonRef.current = 'aborted';
    latestFinalRef.current = '';
    latestCombinedRef.current = '';
    setTranscript('');
    setFinalTranscript('');
    setInterimTranscript('');
    isListeningRef.current = false;
    setIsListening(false);
    if (!recognition) return;
    try {
      recognition.abort();
    } catch {
      // Ignore abort errors
    }
  }, [clearSilenceTimer]);

  const resetTranscript = useCallback(() => {
    latestFinalRef.current = '';
    latestCombinedRef.current = '';
    setTranscript('');
    setFinalTranscript('');
    setInterimTranscript('');
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    isListening,
    transcript,
    finalTranscript,
    interimTranscript,
    isSupported,
    error,
    speechLocale: resolvedLang,
    startListening,
    stopListening,
    abortListening,
    resetTranscript,
    clearError,
  };
}

// Text-to-Speech (Audio Playback)
export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true);
    }
  }, []);

  const speak = useCallback((text: string, lang = 'en-US', onEnd?: () => void) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop prior audio

    const cleanText = text.replace(/[*#_`]/g, '').trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEnd?.();
    };
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    speak,
    stop,
    isSpeaking,
    isSupported,
  };
}
