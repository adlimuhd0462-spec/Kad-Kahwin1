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
 * - Track 1: Romantic Piano (warm felt piano Dmaj9 wedding arpeggios)
 * - Track 2: Soft Acoustic Guitar & Harp (lush arpeggiated warm plucked strings + harp shimmer through soft stereo reverb)
 * - Track 3: Warm Cello & Music Box (slow sustained vibrato cello chords + delicate crystal music box notes)
 * - Optional direct custom .mp3 URL playback via HTMLAudioElement (with automatic Web Audio fallback if blocked/offline)
 */
class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private dryGain: GainNode | null = null;
  private reverbBus: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private isPlaying = false;
  private step = 0;
  private trackId: MusicTrackId = 'piano-romance';
  private customUrl = '';

  // Track 1: Romantic Piano (Dmaj9 -> Bm7add11 -> Gmaj7 -> A6)
  private readonly pianoChords: number[][] = [
    [293.66, 369.99, 440.0, 554.37, 659.25],
    [246.94, 369.99, 440.0, 587.33, 659.25],
    [196.0, 293.66, 369.99, 493.88, 587.33],
    [220.0, 329.63, 440.0, 554.37, 659.25],
  ];

  // Track 2: Soft Acoustic Guitar & Harp (Fmaj9 -> Dm9 -> Bbmaj7 -> C6sus4 warm lush progression)
  private readonly guitarHarpChords: number[][] = [
    [174.61, 261.63, 329.63, 392.0, 440.0, 523.25],
    [146.83, 220.0, 261.63, 329.63, 349.23, 440.0],
    [116.54, 174.61, 220.0, 293.66, 349.23, 440.0],
    [130.81, 196.0, 261.63, 349.23, 392.0, 523.25],
  ];

  // Track 3: Warm Cello & Music Box (Cmaj9 -> Am9 -> Fmaj7 -> G6 slow sustained strings + music box)
  private readonly celloBoxChords: Array<{
    celloBass: number;
    celloFifth: number;
    chimes: number[];
  }> = [
    { celloBass: 130.81, celloFifth: 196.0, chimes: [523.25, 659.25, 783.99, 587.33] },
    { celloBass: 110.0, celloFifth: 164.81, chimes: [440.0, 523.25, 659.25, 493.88] },
    { celloBass: 87.31, celloFifth: 130.81, chimes: [440.0, 523.25, 698.46, 659.25] },
    { celloBass: 98.0, celloFifth: 146.83, chimes: [392.0, 493.88, 587.33, 659.25] },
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

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.setValueAtTime(0.82, this.ctx.currentTime);
      this.dryGain.connect(this.masterGain);

      // Gentle warm algorithmic reverb send using damped feedback delay taps
      this.reverbBus = this.ctx.createGain();
      this.reverbBus.gain.setValueAtTime(0.32, this.ctx.currentTime);

      const delayL = this.ctx.createDelay(1.0);
      delayL.delayTime.setValueAtTime(0.19, this.ctx.currentTime);
      const delayR = this.ctx.createDelay(1.0);
      delayR.delayTime.setValueAtTime(0.29, this.ctx.currentTime);

      const dampFilter = this.ctx.createBiquadFilter();
      dampFilter.type = 'lowpass';
      dampFilter.frequency.setValueAtTime(1350, this.ctx.currentTime);

      const fbL = this.ctx.createGain();
      fbL.gain.setValueAtTime(0.38, this.ctx.currentTime);
      const fbR = this.ctx.createGain();
      fbR.gain.setValueAtTime(0.34, this.ctx.currentTime);

      this.reverbBus.connect(delayL);
      this.reverbBus.connect(delayR);

      delayL.connect(dampFilter);
      delayR.connect(dampFilter);
      dampFilter.connect(fbL);
      dampFilter.connect(fbR);
      fbL.connect(delayR);
      fbR.connect(delayL);

      delayL.connect(this.masterGain);
      delayR.connect(this.masterGain);
    }
    return this.ctx;
  }

  private playFeltPianoNote(freq: number, durationSec: number, gainLevel: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();
    const osc2Gain = this.ctx.createGain();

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

  private playGuitarHarpNote(
    freq: number,
    durationSec: number,
    gainLevel: number,
    isHarpLayer: boolean,
  ): void {
    if (!this.ctx || !this.dryGain || !this.reverbBus) return;
    const now = this.ctx.currentTime;

    const fundamental = this.ctx.createOscillator();
    const warmth = this.ctx.createOscillator();
    const warmthGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, now);

    // Subtle soft warm overtone (no harsh buzzy saw/triangle edge)
    warmth.type = 'sine';
    warmth.frequency.setValueAtTime(freq * (isHarpLayer ? 2 : 1.0015), now);
    warmthGain.gain.setValueAtTime(isHarpLayer ? 0.16 : 0.35, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isHarpLayer ? 1850 : 920, now);
    filter.frequency.exponentialRampToValueAtTime(360, now + durationSec * 0.9);
    filter.Q.setValueAtTime(0.5, now);

    const attack = isHarpLayer ? 0.045 : 0.06;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainLevel, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    fundamental.connect(filter);
    warmth.connect(warmthGain);
    warmthGain.connect(filter);
    filter.connect(env);

    env.connect(this.dryGain);
    env.connect(this.reverbBus);

    fundamental.start(now);
    warmth.start(now);
    fundamental.stop(now + durationSec + 0.08);
    warmth.stop(now + durationSec + 0.08);
  }

  private playWarmCelloNote(freq: number, durationSec: number, gainLevel: number): void {
    if (!this.ctx || !this.dryGain || !this.reverbBus) return;
    const now = this.ctx.currentTime;

    // Two softly detuned bowed voices + gentle vibrato LFO for human string expression
    const oscA = this.ctx.createOscillator();
    const oscB = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();

    oscA.type = 'sawtooth';
    oscA.frequency.setValueAtTime(freq * 0.9985, now);
    oscB.type = 'triangle';
    oscB.frequency.setValueAtTime(freq * 1.0018, now);
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, now);

    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(4.8, now);
    vibratoGain.gain.setValueAtTime(0.85, now);
    vibrato.connect(vibratoGain);
    vibratoGain.connect(oscA.frequency);
    vibratoGain.connect(oscB.frequency);

    const mixA = this.ctx.createGain();
    mixA.gain.setValueAtTime(0.18, now);
    const mixB = this.ctx.createGain();
    mixB.gain.setValueAtTime(0.32, now);
    const mixSub = this.ctx.createGain();
    mixSub.gain.setValueAtTime(0.55, now);

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(340, now);
    lowpass.frequency.linearRampToValueAtTime(520, now + durationSec * 0.45);
    lowpass.frequency.linearRampToValueAtTime(280, now + durationSec);
    lowpass.Q.setValueAtTime(0.7, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainLevel, now + 0.85);
    env.gain.setValueAtTime(gainLevel * 0.9, now + durationSec * 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    oscA.connect(mixA);
    oscB.connect(mixB);
    sub.connect(mixSub);
    mixA.connect(lowpass);
    mixB.connect(lowpass);
    mixSub.connect(lowpass);
    lowpass.connect(env);

    env.connect(this.dryGain);
    env.connect(this.reverbBus);

    vibrato.start(now);
    oscA.start(now);
    oscB.start(now);
    sub.start(now);
    vibrato.stop(now + durationSec + 0.1);
    oscA.stop(now + durationSec + 0.1);
    oscB.stop(now + durationSec + 0.1);
    sub.stop(now + durationSec + 0.1);
  }

  private playMusicBoxChime(freq: number, durationSec: number, gainLevel: number): void {
    if (!this.ctx || !this.dryGain || !this.reverbBus) return;
    const now = this.ctx.currentTime;

    const chime = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const overtoneGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    chime.type = 'sine';
    chime.frequency.setValueAtTime(freq, now);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 3.0, now);
    overtoneGain.gain.setValueAtTime(0.08, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    chime.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);

    env.connect(this.dryGain);
    env.connect(this.reverbBus);

    chime.start(now);
    overtone.start(now);
    chime.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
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
    // Smooth 1.4-second fade-in on cover tap
    this.masterGain.gain.linearRampToValueAtTime(0.24, now + 1.4);

    const activeMode: 'piano' | 'guitar-harp' | 'cello-box' =
      this.trackId === 'acoustic-guitar'
        ? 'guitar-harp'
        : this.trackId === 'warm-cello' || this.trackId === 'malay-gambus'
          ? 'cello-box'
          : 'piano';

    const intervalMs =
      activeMode === 'guitar-harp' ? 820 : activeMode === 'cello-box' ? 1150 : 720;

    const tick = () => {
      if (!this.isPlaying) return;

      if (activeMode === 'cello-box') {
        const chordIdx = Math.floor(this.step / 4) % this.celloBoxChords.length;
        const noteIdx = this.step % 4;
        const entry = this.celloBoxChords[chordIdx];

        if (noteIdx === 0) {
          this.playWarmCelloNote(entry.celloBass, 4.9, 0.2);
          this.playWarmCelloNote(entry.celloFifth, 4.7, 0.12);
        }
        this.playMusicBoxChime(entry.chimes[noteIdx], 2.9, 0.095);
      } else if (activeMode === 'guitar-harp') {
        const chordIdx = Math.floor(this.step / 6) % this.guitarHarpChords.length;
        const noteIdx = this.step % 6;
        const chord = this.guitarHarpChords[chordIdx];
        const arpOrder = [0, 1, 2, 3, 4, 2];

        if (noteIdx === 0) {
          // Warm sustained nylon bass root
          this.playGuitarHarpNote(chord[0], 4.4, 0.16, false);
        }
        // Gentle arpeggiated guitar/harp voicing
        this.playGuitarHarpNote(chord[arpOrder[noteIdx]], 3.6, 0.125, noteIdx >= 3);
        if (noteIdx === 3) {
          // Soft upper octave harp shimmer
          this.playGuitarHarpNote(chord[5], 3.9, 0.08, true);
        }
      } else {
        const chordIdx = Math.floor(this.step / 6) % this.pianoChords.length;
        const noteIdx = this.step % 6;
        const chord = this.pianoChords[chordIdx];
        const pattern = [0, 1, 2, 3, 4, 2];
        if (noteIdx === 0) {
          this.playFeltPianoNote(chord[0] * 0.5, 4.2, 0.16);
        }
        this.playFeltPianoNote(chord[pattern[noteIdx]], 2.8, 0.13);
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
        this.audioEl.volume = 0.05;
        const playPromise = this.audioEl.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise
            .then(() => {
              // Gentle volume fade-in for external MP3
              const fadeStep = window.setInterval(() => {
                if (!this.audioEl || !this.isPlaying) {
                  window.clearInterval(fadeStep);
                  return;
                }
                if (this.audioEl.volume < 0.55) {
                  this.audioEl.volume = Math.min(0.55, this.audioEl.volume + 0.05);
                } else {
                  window.clearInterval(fadeStep);
                }
              }, 90);
            })
            .catch(() => {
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
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.55);
    }
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }
}

export const ambientMusic = new AmbientMusicEngine();
