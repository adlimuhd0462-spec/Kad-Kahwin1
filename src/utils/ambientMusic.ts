import { MusicTrackId } from '../types/wedding';

function isSafeAudioUrl(raw: string): boolean {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Multi-track romantic wedding music engine:
 * - 3 built-in Web Audio API romantic instrumental tracks (Piano Romance, Acoustic Guitar, Malay Gambus)
 * - Optional direct custom .mp3 URL playback via HTMLAudioElement (with automatic Web Audio fallback if blocked/offline)
 */
class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private step = 0;
  private trackId: MusicTrackId = 'piano-romance';
  private customUrl = '';

  // 1. Piano Romance (Dmaj9 -> Bm7add11 -> Gmaj7 -> A6)
  private readonly pianoChords: number[][] = [
    [293.66, 369.99, 440.0, 554.37, 659.25],
    [246.94, 369.99, 440.0, 587.33, 659.25],
    [196.0, 293.66, 369.99, 493.88, 587.33],
    [220.0, 329.63, 440.0, 554.37, 659.25],
  ];

  // 2. Acoustic Guitar Serenade (Gmaj7 -> Em7 -> Cmaj9 -> D6 waltz)
  private readonly guitarChords: number[][] = [
    [196.0, 246.94, 293.66, 369.99, 493.88],
    [164.81, 246.94, 293.66, 392.0, 493.88],
    [130.81, 246.94, 293.66, 329.63, 392.0],
    [146.83, 220.0, 293.66, 369.99, 440.0],
  ];

  // 3. Gentle Malay Gambus / Traditional Instrumental (D Hijaz / Melayu warm plucked phrases)
  private readonly gambusPhrases: number[][] = [
    [293.66, 311.13, 369.99, 440.0, 466.16, 554.37],
    [293.66, 369.99, 440.0, 466.16, 440.0, 369.99],
    [220.0, 293.66, 311.13, 369.99, 440.0, 369.99],
    [293.66, 369.99, 440.0, 587.33, 466.16, 440.0],
  ];

  public configure(trackId?: MusicTrackId, customUrl?: string): void {
    const nextTrack: MusicTrackId = trackId ?? 'piano-romance';
    const nextUrl = String(customUrl ?? '').trim();
    const changed = nextTrack !== this.trackId || nextUrl !== this.customUrl;
    this.trackId = nextTrack;
    this.customUrl = nextUrl;

    if (changed && this.isPlaying) {
      this.stop();
      this.start();
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private playSynthNote(
    freq: number,
    durationSec: number,
    gainLevel: number,
    mode: 'piano' | 'guitar' | 'gambus',
  ): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const osc2Gain = this.ctx.createGain();

    if (mode === 'guitar') {
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc2Gain.gain.setValueAtTime(0.18, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, now);
      filter.frequency.exponentialRampToValueAtTime(520, now + durationSec);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    } else if (mode === 'gambus') {
      // Double-course plucked oud/gambus shimmer
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 1.003, now);
      osc2Gain.gain.setValueAtTime(0.45, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now);
      filter.frequency.exponentialRampToValueAtTime(480, now + durationSec);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    } else {
      // Warm felt piano
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);
      osc2Gain.gain.setValueAtTime(0.12, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1100, now);
      filter.Q.setValueAtTime(0.6, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    }

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + durationSec + 0.05);
    osc2.stop(now + durationSec + 0.05);
  }

  private startWebAudioLoop(): boolean {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return false;

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(0.22, now + 1.0);

    const activeMode: 'piano' | 'guitar' | 'gambus' =
      this.trackId === 'acoustic-guitar'
        ? 'guitar'
        : this.trackId === 'malay-gambus'
          ? 'gambus'
          : 'piano';

    const intervalMs =
      activeMode === 'guitar' ? 580 : activeMode === 'gambus' ? 520 : 720;

    const tick = () => {
      if (!this.isPlaying) return;

      if (activeMode === 'gambus') {
        const phraseIdx = Math.floor(this.step / 6) % this.gambusPhrases.length;
        const noteIdx = this.step % 6;
        const phrase = this.gambusPhrases[phraseIdx];
        if (noteIdx === 0) {
          // Warm low drone on D3
          this.playSynthNote(146.83, 3.2, 0.14, 'gambus');
        }
        this.playSynthNote(phrase[noteIdx], 1.6, 0.13, 'gambus');
      } else if (activeMode === 'guitar') {
        const chordIdx = Math.floor(this.step / 6) % this.guitarChords.length;
        const noteIdx = this.step % 6;
        const chord = this.guitarChords[chordIdx];
        const waltzPattern = [0, 2, 3, 4, 3, 2];
        if (noteIdx === 0) {
          this.playSynthNote(chord[0], 3.4, 0.15, 'guitar');
        }
        this.playSynthNote(chord[waltzPattern[noteIdx]], 2.1, 0.13, 'guitar');
      } else {
        const chordIdx = Math.floor(this.step / 6) % this.pianoChords.length;
        const noteIdx = this.step % 6;
        const chord = this.pianoChords[chordIdx];
        const pattern = [0, 1, 2, 3, 4, 2];
        if (noteIdx === 0) {
          this.playSynthNote(chord[0] * 0.5, 4.2, 0.16, 'piano');
        }
        this.playSynthNote(chord[pattern[noteIdx]], 2.8, 0.13, 'piano');
      }

      this.step += 1;
    };

    tick();
    this.timerId = window.setInterval(tick, intervalMs);
    return true;
  }

  public start(): boolean {
    if (this.isPlaying) return true;
    this.isPlaying = true;

    if (this.trackId === 'custom-url' && isSafeAudioUrl(this.customUrl)) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio();
          this.audioEl.loop = true;
          this.audioEl.preload = 'auto';
        }
        if (this.audioEl.src !== this.customUrl) {
          this.audioEl.src = this.customUrl;
        }
        this.audioEl.volume = 0.55;
        const playPromise = this.audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            if (this.isPlaying && this.timerId === null) {
              this.startWebAudioLoop();
            }
          });
        }
        return true;
      } catch {
        // Fallback to synthesized piano if Audio fails
      }
    }

    return this.startWebAudioLoop();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.audioEl) {
      try {
        this.audioEl.pause();
      } catch {
        // Ignore pause error
      }
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.45);
    }
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }
}

export const ambientMusic = new AmbientMusicEngine();
