// Synthesized offline Web Audio API sound effects for VerdeScan Potting Bench & Garden Game
export type GardenSound = 'tap' | 'water' | 'soil' | 'snip' | 'complete' | 'badge' | 'harvest';

const STORAGE_KEY = 'verdescan_sound_enabled_v1';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage failures
  }
}

function playNoiseBurst(
  ctx: AudioContext,
  durationSec: number,
  filterFreq: number,
  filterType: BiquadFilterType,
  gainPeak: number
): void {
  const sampleCount = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime);
  filter.Q.setValueAtTime(1.4, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
  source.stop(ctx.currentTime + durationSec + 0.02);
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0
): void {
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

export function playGardenSound(sound: GardenSound): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (sound) {
      case 'tap':
        // Warm terracotta wood tap
        playTone(ctx, 290, 170, 0.06, 'triangle', 0.07);
        break;
      case 'soil':
        // Soft granular potting-mix rustle
        playNoiseBurst(ctx, 0.22, 680, 'bandpass', 0.055);
        playTone(ctx, 130, 95, 0.09, 'sine', 0.035);
        break;
      case 'water':
        // Gentle splash + droplet plip
        playNoiseBurst(ctx, 0.28, 1250, 'bandpass', 0.04);
        playTone(ctx, 520, 880, 0.09, 'sine', 0.045, 0.04);
        playTone(ctx, 640, 1020, 0.08, 'sine', 0.035, 0.12);
        break;
      case 'snip':
        // Crisp pruning shear snip
        playNoiseBurst(ctx, 0.06, 2600, 'highpass', 0.06);
        playTone(ctx, 1100, 420, 0.05, 'square', 0.02);
        break;
      case 'complete':
        // Warm botanical triad chime
        playTone(ctx, 523.25, 523.25, 0.26, 'sine', 0.065, 0);
        playTone(ctx, 659.25, 659.25, 0.28, 'sine', 0.065, 0.09);
        playTone(ctx, 783.99, 783.99, 0.42, 'sine', 0.075, 0.18);
        break;
      case 'badge':
        // Sparkly trophy unlock arpeggio
        playTone(ctx, 587.33, 587.33, 0.22, 'triangle', 0.06, 0);
        playTone(ctx, 783.99, 783.99, 0.24, 'triangle', 0.065, 0.08);
        playTone(ctx, 1046.5, 1046.5, 0.45, 'sine', 0.075, 0.16);
        break;
      case 'harvest':
        // Cheerful pop + chord
        playTone(ctx, 380, 620, 0.09, 'sine', 0.06, 0);
        playTone(ctx, 783.99, 783.99, 0.3, 'triangle', 0.06, 0.07);
        playTone(ctx, 987.77, 987.77, 0.34, 'sine', 0.06, 0.14);
        break;
    }
  } catch {
    // ignore Web Audio playback errors on restricted devices
  }
}
