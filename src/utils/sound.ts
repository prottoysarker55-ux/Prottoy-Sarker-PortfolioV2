/**
 * Tactile UI click & playful mascot laugh sounds synthesized via Web Audio API.
 * Zero external audio files required — instant playback on both phone and PC.
 */

const STORAGE_KEY = 'ps_sound_enabled';
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore autoplay resume restriction gracefully
    });
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === null ? true : saved === 'true';
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, String(enabled));
}

export function playClickSound(variant: 'tap' | 'nav' = 'tap'): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    const startFreq = variant === 'nav' ? 420 : 620;
    const endFreq = variant === 'nav' ? 140 : 190;
    const duration = variant === 'nav' ? 0.06 : 0.042;
    const peakGain = variant === 'nav' ? 0.08 : 0.065;

    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.01);
  } catch {
    // Fail silently on restricted devices
  }
}

/**
 * Cheerful cartoon giggle/laugh sound when tapping the cat mascot.
 * Synthesizes 5 bouncy melodic "he-he-ha-ha-hee!" syllables.
 */
export function playLaughSound(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const syllables = [
      { t: 0.0, f0: 540, f1: 780, d: 0.09, vol: 0.11 },
      { t: 0.11, f0: 620, f1: 880, d: 0.09, vol: 0.12 },
      { t: 0.22, f0: 590, f1: 930, d: 0.1, vol: 0.12 },
      { t: 0.34, f0: 690, f1: 1020, d: 0.09, vol: 0.11 },
      { t: 0.45, f0: 640, f1: 860, d: 0.13, vol: 0.09 },
    ];

    syllables.forEach(({ t, f0, f1, d, vol }) => {
      const start = now + t;
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      harmonic.type = 'sine';

      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(f1, start + d * 0.48);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.92, start + d);

      harmonic.frequency.setValueAtTime(f0 * 1.5, start);
      harmonic.frequency.exponentialRampToValueAtTime(f1 * 1.45, start + d * 0.5);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, start);
      filter.Q.setValueAtTime(1.1, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + d);

      const harmGain = ctx.createGain();
      harmGain.gain.setValueAtTime(0.35, start);

      osc.connect(filter);
      harmonic.connect(harmGain);
      harmGain.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(start);
      harmonic.start(start);
      osc.stop(start + d + 0.02);
      harmonic.stop(start + d + 0.02);
    });
  } catch {
    // Fail silently on restricted devices
  }
}
