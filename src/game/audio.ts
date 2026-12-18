import { BiomeType, StageRank } from './types';

type NoteStep = { freq: number; dur: number; bass?: number };

const SHIRE_MELODY: NoteStep[] = [
  { freq: 523.25, dur: 0.22, bass: 130.81 }, // C5
  { freq: 587.33, dur: 0.22 }, // D5
  { freq: 659.25, dur: 0.44, bass: 196.0 }, // E5
  { freq: 783.99, dur: 0.22 }, // G5
  { freq: 659.25, dur: 0.22, bass: 164.81 }, // E5
  { freq: 587.33, dur: 0.44 }, // D5
  { freq: 523.25, dur: 0.22, bass: 130.81 }, // C5
  { freq: 440.0, dur: 0.22 }, // A4
  { freq: 392.0, dur: 0.44, bass: 196.0 }, // G4
  { freq: 440.0, dur: 0.22 }, // A4
  { freq: 523.25, dur: 0.22, bass: 130.81 }, // C5
  { freq: 587.33, dur: 0.44, bass: 146.83 }, // D5
  { freq: 659.25, dur: 0.22, bass: 164.81 }, // E5
  { freq: 587.33, dur: 0.22 }, // D5
  { freq: 523.25, dur: 0.66, bass: 130.81 }, // C5
  { freq: 0, dur: 0.22 },
];

const MORIA_MELODY: NoteStep[] = [
  { freq: 293.66, dur: 0.28, bass: 73.42 }, // D4
  { freq: 0, dur: 0.14 },
  { freq: 349.23, dur: 0.28, bass: 87.31 }, // F4
  { freq: 440.0, dur: 0.28, bass: 110.0 }, // A4
  { freq: 415.3, dur: 0.42 }, // G#4
  { freq: 349.23, dur: 0.28, bass: 87.31 }, // F4
  { freq: 329.63, dur: 0.28, bass: 82.41 }, // E4
  { freq: 293.66, dur: 0.56, bass: 73.42 }, // D4
  { freq: 261.63, dur: 0.28, bass: 65.41 }, // C4
  { freq: 293.66, dur: 0.28, bass: 73.42 }, // D4
  { freq: 349.23, dur: 0.28 }, // F4
  { freq: 329.63, dur: 0.56, bass: 82.41 }, // E4
  { freq: 0, dur: 0.28 },
];

const MORDOR_MELODY: NoteStep[] = [
  { freq: 220.0, dur: 0.18, bass: 110.0 }, // A3
  { freq: 220.0, dur: 0.18 },
  { freq: 233.08, dur: 0.18, bass: 116.54 }, // Bb3
  { freq: 261.63, dur: 0.36, bass: 130.81 }, // C4
  { freq: 220.0, dur: 0.18, bass: 110.0 },
  { freq: 196.0, dur: 0.18, bass: 98.0 }, // G3
  { freq: 174.61, dur: 0.36, bass: 87.31 }, // F3
  { freq: 164.81, dur: 0.36, bass: 82.41 }, // E3
  { freq: 220.0, dur: 0.18, bass: 110.0 },
  { freq: 261.63, dur: 0.18, bass: 130.81 },
  { freq: 329.63, dur: 0.36, bass: 164.81 }, // E4
  { freq: 311.13, dur: 0.36, bass: 155.56 }, // Eb4
];

const MIRKWOOD_MELODY: NoteStep[] = [
  { freq: 392.0, dur: 0.26, bass: 98.0 }, // G4
  { freq: 466.16, dur: 0.26 }, // Bb4
  { freq: 523.25, dur: 0.38, bass: 130.81 }, // C5
  { freq: 493.88, dur: 0.24 }, // B4
  { freq: 392.0, dur: 0.36, bass: 98.0 }, // G4
  { freq: 349.23, dur: 0.26 }, // F4
  { freq: 311.13, dur: 0.42, bass: 77.78 }, // Eb4
  { freq: 349.23, dur: 0.26 }, // F4
  { freq: 392.0, dur: 0.52, bass: 98.0 }, // G4
  { freq: 0, dur: 0.22 },
];

const LAKETOWN_MELODY: NoteStep[] = [
  { freq: 440.0, dur: 0.2, bass: 110.0 }, // A4
  { freq: 523.25, dur: 0.2 }, // C5
  { freq: 587.33, dur: 0.2, bass: 146.83 }, // D5
  { freq: 659.25, dur: 0.3 }, // E5
  { freq: 587.33, dur: 0.2, bass: 146.83 }, // D5
  { freq: 523.25, dur: 0.2 }, // C5
  { freq: 493.88, dur: 0.3, bass: 123.47 }, // B4
  { freq: 440.0, dur: 0.2, bass: 110.0 }, // A4
  { freq: 392.0, dur: 0.2 }, // G4
  { freq: 440.0, dur: 0.35, bass: 110.0 }, // A4
  { freq: 329.63, dur: 0.25 }, // E4
  { freq: 440.0, dur: 0.4, bass: 110.0 }, // A4
];

const ISENGARD_MELODY: NoteStep[] = [
  { freq: 196.0, dur: 0.18, bass: 98.0 }, // G3
  { freq: 196.0, dur: 0.18 },
  { freq: 233.08, dur: 0.18, bass: 116.54 }, // Bb3
  { freq: 261.63, dur: 0.26, bass: 130.81 }, // C4
  { freq: 233.08, dur: 0.18 }, // Bb3
  { freq: 196.0, dur: 0.24, bass: 98.0 }, // G3
  { freq: 174.61, dur: 0.18, bass: 87.31 }, // F3
  { freq: 196.0, dur: 0.24, bass: 98.0 }, // G3
  { freq: 293.66, dur: 0.26, bass: 146.83 }, // D4
  { freq: 261.63, dur: 0.34, bass: 130.81 }, // C4
];

const RING_MELODY: NoteStep[] = [
  { freq: 523.25, dur: 0.11, bass: 130.81 },
  { freq: 659.25, dur: 0.11 },
  { freq: 783.99, dur: 0.11, bass: 196.0 },
  { freq: 1046.5, dur: 0.11 },
  { freq: 987.77, dur: 0.11, bass: 146.83 },
  { freq: 783.99, dur: 0.11 },
  { freq: 659.25, dur: 0.11, bass: 164.81 },
  { freq: 587.33, dur: 0.11 },
];

const HELMS_DEEP_MELODY: NoteStep[] = [
  { freq: 293.66, dur: 0.24, bass: 73.42 }, // D4
  { freq: 329.63, dur: 0.18 }, // E4
  { freq: 349.23, dur: 0.3, bass: 87.31 }, // F4
  { freq: 440.0, dur: 0.32, bass: 110.0 }, // A4
  { freq: 392.0, dur: 0.22 }, // G4
  { freq: 349.23, dur: 0.24, bass: 87.31 }, // F4
  { freq: 329.63, dur: 0.34, bass: 82.41 }, // E4
  { freq: 293.66, dur: 0.44, bass: 73.42 }, // D4
];

const MINAS_TIRITH_MELODY: NoteStep[] = [
  { freq: 392.0, dur: 0.24, bass: 98.0 }, // G4
  { freq: 493.88, dur: 0.22 }, // B4
  { freq: 587.33, dur: 0.34, bass: 146.83 }, // D5
  { freq: 659.25, dur: 0.24, bass: 164.81 }, // E5
  { freq: 587.33, dur: 0.28 }, // D5
  { freq: 493.88, dur: 0.24, bass: 123.47 }, // B4
  { freq: 440.0, dur: 0.34, bass: 110.0 }, // A4
  { freq: 587.33, dur: 0.48, bass: 146.83 }, // D5
];

const RIVENDELL_MELODY: NoteStep[] = [
  { freq: 523.25, dur: 0.24, bass: 130.81 }, // C5
  { freq: 659.25, dur: 0.24 }, // E5
  { freq: 783.99, dur: 0.36, bass: 196.0 }, // G5
  { freq: 987.77, dur: 0.24 }, // B5
  { freq: 880.0, dur: 0.36, bass: 220.0 }, // A5
  { freq: 783.99, dur: 0.24 }, // G5
  { freq: 659.25, dur: 0.36, bass: 164.81 }, // E5
  { freq: 587.33, dur: 0.48, bass: 146.83 }, // D5
];

const FANGORN_MELODY: NoteStep[] = [
  { freq: 293.66, dur: 0.28, bass: 73.42 }, // D4
  { freq: 349.23, dur: 0.28 }, // F4
  { freq: 440.0, dur: 0.42, bass: 110.0 }, // A4
  { freq: 392.0, dur: 0.28 }, // G4
  { freq: 329.63, dur: 0.42, bass: 82.41 }, // E4
  { freq: 293.66, dur: 0.28, bass: 73.42 }, // D4
  { freq: 261.63, dur: 0.28 }, // C4
  { freq: 293.66, dur: 0.56, bass: 73.42 }, // D4
];

const ROHAN_MELODY: NoteStep[] = [
  { freq: 392.0, dur: 0.22, bass: 98.0 }, // G4
  { freq: 440.0, dur: 0.22 }, // A4
  { freq: 523.25, dur: 0.32, bass: 130.81 }, // C5
  { freq: 587.33, dur: 0.34, bass: 146.83 }, // D5
  { freq: 659.25, dur: 0.22 }, // E5
  { freq: 587.33, dur: 0.22, bass: 146.83 }, // D5
  { freq: 523.25, dur: 0.32 }, // C5
  { freq: 440.0, dur: 0.44, bass: 110.0 }, // A4
];

const CIRITH_UNGOL_MELODY: NoteStep[] = [
  { freq: 246.94, dur: 0.24, bass: 61.74 }, // B3
  { freq: 261.63, dur: 0.22 }, // C4
  { freq: 311.13, dur: 0.32, bass: 77.78 }, // Eb4
  { freq: 293.66, dur: 0.24 }, // D4
  { freq: 246.94, dur: 0.32, bass: 61.74 }, // B3
  { freq: 220.0, dur: 0.24, bass: 55.0 }, // A3
  { freq: 196.0, dur: 0.42, bass: 49.0 }, // G3
];

const DORIATH_MELODY: NoteStep[] = [
  { freq: 440.0, dur: 0.26, bass: 110.0 },
  { freq: 523.25, dur: 0.26 },
  { freq: 659.25, dur: 0.36, bass: 164.81 },
  { freq: 783.99, dur: 0.28 },
  { freq: 739.99, dur: 0.34, bass: 146.83 },
  { freq: 659.25, dur: 0.26 },
  { freq: 523.25, dur: 0.36, bass: 130.81 },
  { freq: 440.0, dur: 0.44, bass: 110.0 },
];

const GONDOLIN_MELODY: NoteStep[] = [
  { freq: 587.33, dur: 0.22, bass: 146.83 },
  { freq: 739.99, dur: 0.22 },
  { freq: 880.0, dur: 0.32, bass: 220.0 },
  { freq: 987.77, dur: 0.22 },
  { freq: 880.0, dur: 0.28, bass: 220.0 },
  { freq: 739.99, dur: 0.22 },
  { freq: 659.25, dur: 0.32, bass: 164.81 },
  { freq: 587.33, dur: 0.44, bass: 146.83 },
];

const BRAGOLLACH_MELODY: NoteStep[] = [
  { freq: 261.63, dur: 0.2, bass: 65.41 },
  { freq: 293.66, dur: 0.18 },
  { freq: 349.23, dur: 0.28, bass: 87.31 },
  { freq: 329.63, dur: 0.2 },
  { freq: 392.0, dur: 0.3, bass: 98.0 },
  { freq: 349.23, dur: 0.22 },
  { freq: 311.13, dur: 0.28, bass: 77.78 },
  { freq: 261.63, dur: 0.38, bass: 65.41 },
];

const THANGORODRIM_MELODY: NoteStep[] = [
  { freq: 196.0, dur: 0.2, bass: 98.0 },
  { freq: 196.0, dur: 0.18 },
  { freq: 233.08, dur: 0.22, bass: 116.54 },
  { freq: 261.63, dur: 0.32, bass: 130.81 },
  { freq: 246.94, dur: 0.22 },
  { freq: 220.0, dur: 0.24, bass: 110.0 },
  { freq: 185.0, dur: 0.28, bass: 92.5 },
  { freq: 196.0, dur: 0.42, bass: 98.0 },
];

const WEATHERTOP_MELODY: NoteStep[] = [
  { freq: 329.63, dur: 0.26, bass: 82.41 }, // E4
  { freq: 392.0, dur: 0.26 }, // G4
  { freq: 440.0, dur: 0.38, bass: 110.0 }, // A4
  { freq: 415.3, dur: 0.26 }, // G#4
  { freq: 329.63, dur: 0.36, bass: 82.41 }, // E4
  { freq: 293.66, dur: 0.26, bass: 73.42 }, // D4
  { freq: 329.63, dur: 0.48, bass: 82.41 }, // E4
];

const LOTHLORIEN_MELODY: NoteStep[] = [
  { freq: 587.33, dur: 0.24, bass: 146.83 }, // D5
  { freq: 659.25, dur: 0.24 }, // E5
  { freq: 880.0, dur: 0.38, bass: 220.0 }, // A5
  { freq: 783.99, dur: 0.26 }, // G5
  { freq: 659.25, dur: 0.36, bass: 164.81 }, // E5
  { freq: 587.33, dur: 0.24, bass: 146.83 }, // D5
  { freq: 523.25, dur: 0.46, bass: 130.81 }, // C5
];

const EREBOR_MELODY: NoteStep[] = [
  { freq: 293.66, dur: 0.24, bass: 73.42 }, // D4
  { freq: 349.23, dur: 0.22 }, // F4
  { freq: 440.0, dur: 0.34, bass: 110.0 }, // A4
  { freq: 523.25, dur: 0.28, bass: 130.81 }, // C5
  { freq: 493.88, dur: 0.24 }, // B4
  { freq: 440.0, dur: 0.34, bass: 110.0 }, // A4
  { freq: 392.0, dur: 0.24, bass: 98.0 }, // G4
  { freq: 440.0, dur: 0.46, bass: 110.0 }, // A4
];

const BLACK_GATE_MELODY: NoteStep[] = [
  { freq: 207.65, dur: 0.2, bass: 103.83 }, // G#3
  { freq: 220.0, dur: 0.18 }, // A3
  { freq: 261.63, dur: 0.3, bass: 130.81 }, // C4
  { freq: 246.94, dur: 0.2 }, // B3
  { freq: 207.65, dur: 0.28, bass: 103.83 }, // G#3
  { freq: 196.0, dur: 0.24, bass: 98.0 }, // G3
  { freq: 233.08, dur: 0.36, bass: 116.54 }, // Bb3
  { freq: 207.65, dur: 0.42, bass: 103.83 }, // G#3
];

/** Every biome theme plus the Ring invincibility theme. */
const THEME_MELODIES: Record<BiomeType | 'RING', NoteStep[]> = {
  SHIRE: SHIRE_MELODY,
  MIRKWOOD: MIRKWOOD_MELODY,
  LAKETOWN: LAKETOWN_MELODY,
  MORIA: MORIA_MELODY,
  ISENGARD: ISENGARD_MELODY,
  RIVENDELL: RIVENDELL_MELODY,
  FANGORN: FANGORN_MELODY,
  ROHAN: ROHAN_MELODY,
  HELMS_DEEP: HELMS_DEEP_MELODY,
  MINAS_TIRITH: MINAS_TIRITH_MELODY,
  CIRITH_UNGOL: CIRITH_UNGOL_MELODY,
  MORDOR: MORDOR_MELODY,
  DORIATH: DORIATH_MELODY,
  GONDOLIN: GONDOLIN_MELODY,
  BRAGOLLACH: BRAGOLLACH_MELODY,
  THANGORODRIM: THANGORODRIM_MELODY,
  WEATHERTOP: WEATHERTOP_MELODY,
  LOTHLORIEN: LOTHLORIEN_MELODY,
  EREBOR: EREBOR_MELODY,
  BLACK_GATE: BLACK_GATE_MELODY,
  RING: RING_MELODY,
};

const SOUND_MUTED_KEY = 'fellowship_bros_muted';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxMasterGain: GainNode | null = null;
  private musicMasterGain: GainNode | null = null;
  private muted = false;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private currentTheme: BiomeType | 'RING' | null = null;

  constructor() {
    try {
      this.muted = localStorage.getItem(SOUND_MUTED_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  public isMuted(): boolean {
    return this.muted || (!this.sfxEnabled && !this.musicEnabled);
  }

  private syncMasterGains(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    if (this.sfxMasterGain) {
      this.sfxMasterGain.gain.setValueAtTime(this.muted || !this.sfxEnabled ? 0 : 1, t);
    }
    if (this.musicMasterGain) {
      this.musicMasterGain.gain.setValueAtTime(this.muted || !this.musicEnabled ? 0 : 1, t);
    }
  }

  public setAudioPrefs(sfxEnabled: boolean, musicEnabled: boolean, resumeMusic = true): void {
    this.sfxEnabled = sfxEnabled;
    this.musicEnabled = musicEnabled;
    this.syncMasterGains();
    if (!musicEnabled) {
      this.stopMusic();
    } else if (resumeMusic && !this.muted && this.currentTheme) {
      const theme = this.currentTheme;
      this.currentTheme = null;
      this.startMusic(theme);
    }
  }

  public setMuted(muted: boolean, resumeMusic = true): void {
    this.muted = muted;
    this.syncMasterGains();
    try {
      localStorage.setItem(SOUND_MUTED_KEY, muted ? '1' : '0');
    } catch {
      // ignore storage failure
    }
    if (muted) {
      this.stopMusic();
    } else {
      if (this.sfxEnabled) {
        this.playTone(659.25, 0.07, 'triangle', 0.06);
        this.playTone(880, 0.12, 'triangle', 0.06, undefined, 0.06);
      }
      if (resumeMusic && this.musicEnabled && this.currentTheme) {
        const theme = this.currentTheme;
        this.currentTheme = null;
        this.startMusic(theme);
      }
    }
  }

  public toggleMute(resumeMusic = true): boolean {
    this.setMuted(!this.muted, resumeMusic);
    return this.isMuted();
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      if (typeof window === 'undefined') return null;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.sfxMasterGain && typeof this.ctx.createGain === 'function') {
      this.sfxMasterGain = this.ctx.createGain();
      this.sfxMasterGain.connect(this.ctx.destination);
    }
    if (!this.musicMasterGain && typeof this.ctx.createGain === 'function') {
      this.musicMasterGain = this.ctx.createGain();
      this.musicMasterGain.connect(this.ctx.destination);
    }
    this.syncMasterGains();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    endFreq?: number,
    delay = 0,
    isMusic = false
  ): void {
    if (isMusic ? !this.musicEnabled : !this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || freq <= 0) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect((isMusic ? this.musicMasterGain : this.sfxMasterGain) ?? ctx.destination);

    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume = 0.08): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxMasterGain ?? ctx.destination);

    noise.start();
  }

  public startMusic(theme: BiomeType | 'RING'): void {
    if (this.currentTheme === theme && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTheme = theme;
    this.stepIndex = 0;
    if (this.muted || !this.musicEnabled) return;

    const scheduleNext = () => {
      if (this.muted || !this.musicEnabled || !this.currentTheme) return;
      const melody = THEME_MELODIES[this.currentTheme];

      const step = melody[this.stepIndex % melody.length];
      this.stepIndex++;

      if (step.freq > 0) {
        const leadType: OscillatorType =
          this.currentTheme === 'SHIRE' ||
          this.currentTheme === 'MIRKWOOD' ||
          this.currentTheme === 'RIVENDELL' ||
          this.currentTheme === 'DORIATH' ||
          this.currentTheme === 'GONDOLIN' ||
          this.currentTheme === 'LOTHLORIEN'
            ? 'triangle'
            : this.currentTheme === 'ISENGARD' ||
                this.currentTheme === 'CIRITH_UNGOL' ||
                this.currentTheme === 'THANGORODRIM' ||
                this.currentTheme === 'BLACK_GATE'
              ? 'sawtooth'
              : 'square';
        const leadVol =
          this.currentTheme === 'SHIRE' ||
          this.currentTheme === 'MIRKWOOD' ||
          this.currentTheme === 'RIVENDELL' ||
          this.currentTheme === 'DORIATH' ||
          this.currentTheme === 'LOTHLORIEN'
            ? 0.045
            : 0.032;
        this.playTone(step.freq, step.dur * 0.85, leadType, leadVol, undefined, 0, true);
      }
      if (step.bass && step.bass > 0) {
        this.playTone(step.bass, step.dur * 1.4, 'triangle', 0.04, undefined, 0, true);
      }

      this.musicTimer = setTimeout(scheduleNext, step.dur * 1000) as unknown as number;
    };

    scheduleNext();
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public jump(big = false): void {
    this.playTone(big ? 190 : 260, 0.16, 'square', 0.075, big ? 480 : 620);
  }

  public coin(streak = 1): void {
    const semitones = [0, 0, 2, 4, 7, 9, 12, 14, 16, 19];
    const step = semitones[Math.min(semitones.length - 1, Math.max(0, streak - 1))];
    const mult = Math.pow(2, step / 12);
    this.playTone(987.77 * mult, 0.065, 'square', 0.065);
    this.playTone(1318.51 * mult, 0.2, 'square', 0.065, undefined, 0.065);
  }

  public bump(): void {
    this.playTone(150, 0.08, 'triangle', 0.09, 95);
  }

  public brickBreak(): void {
    this.playNoise(0.14, 0.12);
    this.playTone(180, 0.1, 'square', 0.06, 70);
  }

  public powerupAppear(): void {
    const notes = [330, 392, 494, 587, 659];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.07, 'triangle', 0.07, undefined, idx * 0.055);
    });
  }

  public powerupCollect(): void {
    const notes = [392, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.1, 'square', 0.07, undefined, idx * 0.065);
    });
  }

  public oneUp(): void {
    const notes = [329.63, 392, 659.25, 523.25, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.09, 'square', 0.075, undefined, idx * 0.07);
    });
  }

  public stomp(combo = 1): void {
    const mult = Math.pow(2, Math.min(7, Math.max(0, combo - 1)) * 0.14);
    this.playTone(260 * mult, 0.09, 'square', 0.08, 120 * mult);
    this.playTone(420 * mult, 0.07, 'triangle', 0.07, 540 * mult, 0.04);
  }

  public wallJump(): void {
    this.playTone(290, 0.08, 'triangle', 0.075, 590);
    this.playTone(460, 0.09, 'square', 0.045, 760, 0.025);
  }

  public comboMilestone(): void {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.085, 'triangle', 0.07, undefined, idx * 0.045);
    });
  }

  public jackpot(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, idx === 5 ? 0.28 : 0.08, 'square', 0.065, undefined, idx * 0.045);
    });
  }

  public kick(): void {
    this.playTone(180, 0.1, 'square', 0.09, 320);
  }

  public fireball(): void {
    this.playTone(580, 0.09, 'sawtooth', 0.055, 210);
  }

  public springJump(): void {
    this.playTone(320, 0.14, 'triangle', 0.09, 780);
    this.playTone(520, 0.12, 'square', 0.05, 980, 0.04);
  }

  public rocketBoost(): void {
    this.playNoise(0.24, 0.11);
    this.playTone(180, 0.22, 'sawtooth', 0.075, 520);
  }

  public groundSlam(): void {
    this.playNoise(0.18, 0.13);
    this.playTone(130, 0.18, 'triangle', 0.11, 52);
  }

  public armorBreak(): void {
    this.playTone(620, 0.08, 'square', 0.08, 280);
    this.playTone(440, 0.12, 'triangle', 0.07, 190, 0.06);
  }

  public magnetChime(): void {
    this.playTone(880, 0.07, 'triangle', 0.05, 1320);
  }

  public hurt(): void {
    this.playTone(340, 0.12, 'sawtooth', 0.08, 180);
    this.playTone(220, 0.18, 'sawtooth', 0.08, 110, 0.12);
  }

  public pipe(): void {
    this.playTone(320, 0.09, 'square', 0.06, 120);
    this.playTone(260, 0.09, 'square', 0.06, 95, 0.1);
    this.playTone(200, 0.12, 'square', 0.06, 75, 0.2);
  }

  public checkpoint(): void {
    this.playTone(523.25, 0.1, 'triangle', 0.08);
    this.playTone(659.25, 0.1, 'triangle', 0.08, undefined, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.08, undefined, 0.18);
  }

  public flagpole(): void {
    const notes = [783.99, 659.25, 587.33, 523.25, 659.25, 783.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.12, 'square', 0.07, undefined, i * 0.09);
    });
  }

  public realmGoal(biome: BiomeType): void {
    this.stopMusic();
    if (biome === 'SHIRE') {
      // Cozy Shire ferry bell & flute chime
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, 0.18, 'triangle', 0.085, undefined, i * 0.11);
      });
    } else if (biome === 'MIRKWOOD') {
      // Barrel river splash & Wood-elf harp arpeggio
      this.playNoise(0.28, 0.12);
      const notes = [392.0, 493.88, 587.33, 783.99];
      notes.forEach((n, i) => {
        this.playTone(n, 0.14, 'triangle', 0.08, undefined, i * 0.085);
      });
    } else if (biome === 'LAKETOWN') {
      // Wind-Lance heavy bowstring twang & rising Black Arrow whistle
      this.playNoise(0.14, 0.11);
      this.playTone(140, 0.16, 'sawtooth', 0.085, 85);
      this.playTone(540, 0.48, 'triangle', 0.07, 1380, 0.08);
    } else if (biome === 'MORIA') {
      // Deep resonant Horn of Khazad-dum / Gondor fifths
      this.playTone(146.83, 0.34, 'sawtooth', 0.075);
      this.playTone(220.0, 0.36, 'triangle', 0.08, undefined, 0.18);
      this.playTone(293.66, 0.55, 'sawtooth', 0.07, undefined, 0.36);
    } else if (biome === 'ISENGARD') {
      // Shimmering Palantir crystal chime & Ent-bloom chord
      const notes = [659.25, 880.0, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.24, 'triangle', 0.075, undefined, i * 0.09);
      });
    } else if (biome === 'RIVENDELL') {
      // Silvery Elven harp & waterfall chime
      const notes = [523.25, 659.25, 783.99, 987.77, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, 'triangle', 0.075, undefined, i * 0.09);
      });
    } else if (biome === 'FANGORN') {
      // Deep Ent-horn & rustling forest resonance
      this.playTone(130.81, 0.34, 'triangle', 0.09);
      this.playTone(196.0, 0.36, 'triangle', 0.08, undefined, 0.16);
      this.playTone(261.63, 0.52, 'sawtooth', 0.065, undefined, 0.32);
    } else if (biome === 'ROHAN') {
      // Golden Rohirrim horn & fiddle fifths
      this.playTone(220.0, 0.24, 'sawtooth', 0.08);
      this.playTone(329.63, 0.28, 'triangle', 0.085, undefined, 0.11);
      this.playTone(440.0, 0.45, 'triangle', 0.085, undefined, 0.22);
    } else if (biome === 'HELMS_DEEP') {
      // Great Horn of Helm Hammerhand echoing across the Hornburg
      this.playTone(196.0, 0.32, 'sawtooth', 0.085);
      this.playTone(293.66, 0.36, 'triangle', 0.09, undefined, 0.14);
      this.playTone(392.0, 0.56, 'sawtooth', 0.08, undefined, 0.28);
    } else if (biome === 'MINAS_TIRITH') {
      // Bright White City brass fanfare over Pelennor
      const notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, 0.24, 'triangle', 0.08, undefined, i * 0.1);
      });
    } else if (biome === 'CIRITH_UNGOL') {
      // Shattering Morgul darkness into starlit victory
      this.playNoise(0.26, 0.13);
      const notes = [293.66, 392.0, 587.33, 880.0];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, 'triangle', 0.08, undefined, i * 0.11);
      });
    } else if (biome === 'DORIATH') {
      const notes = [440.0, 523.25, 659.25, 880.0, 1046.5];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, 'triangle', 0.075, undefined, i * 0.095);
      });
    } else if (biome === 'GONDOLIN') {
      const notes = [587.33, 739.99, 880.0, 1174.66];
      notes.forEach((n, i) => {
        this.playTone(n, 0.24, 'triangle', 0.08, undefined, i * 0.095);
      });
    } else if (biome === 'BRAGOLLACH') {
      this.playNoise(0.24, 0.13);
      const notes = [293.66, 392.0, 523.25, 783.99];
      notes.forEach((n, i) => {
        this.playTone(n, 0.24, 'sawtooth', 0.075, undefined, i * 0.1);
      });
    } else if (biome === 'THANGORODRIM') {
      this.playNoise(0.45, 0.15);
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.28, 'triangle', 0.085, undefined, i * 0.11);
      });
    } else if (biome === 'WEATHERTOP') {
      const notes = [329.63, 440.0, 523.25, 659.25];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, 'triangle', 0.08, undefined, i * 0.1);
      });
    } else if (biome === 'LOTHLORIEN') {
      const notes = [587.33, 739.99, 880.0, 1174.66, 1318.51];
      notes.forEach((n, i) => {
        this.playTone(n, 0.22, 'sine', 0.075, undefined, i * 0.09);
      });
    } else if (biome === 'EREBOR') {
      this.playTone(196.0, 0.3, 'sawtooth', 0.08);
      this.playTone(293.66, 0.35, 'triangle', 0.08, undefined, 0.14);
      this.playTone(440.0, 0.5, 'triangle', 0.085, undefined, 0.28);
    } else if (biome === 'BLACK_GATE') {
      this.playNoise(0.28, 0.14);
      const notes = [293.66, 440.0, 587.33, 880.0];
      notes.forEach((n, i) => {
        this.playTone(n, 0.24, 'sawtooth', 0.075, undefined, i * 0.1);
      });
    } else {
      // Ring rising over Mount Doom
      const notes = [392.0, 440.0, 523.25, 659.25, 783.99];
      notes.forEach((n, i) => {
        this.playTone(n, 0.2, 'triangle', 0.075, undefined, i * 0.14);
      });
    }
  }

  public blackArrowStrike(): void {
    this.playNoise(0.45, 0.16);
    this.playTone(220, 0.38, 'sawtooth', 0.1, 58);
    this.playTone(880, 0.25, 'square', 0.07, 260, 0.04);
  }

  public ringUnmade(): void {
    this.playNoise(0.55, 0.17);
    this.playTone(160, 0.55, 'sawtooth', 0.1, 48);
    this.playTone(523.25, 0.25, 'triangle', 0.08, undefined, 0.12);
    this.playTone(783.99, 0.35, 'triangle', 0.08, undefined, 0.26);
    this.playTone(1046.5, 0.55, 'square', 0.07, undefined, 0.4);
  }

  public stageClear(rank: StageRank = 'B'): void {
    this.stopMusic();
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const delays = [0, 0.12, 0.24, 0.36, 0.56, 0.72];
    notes.forEach((n, i) => {
      this.playTone(n, i === 5 ? 0.45 : 0.14, 'square', 0.08, undefined, delays[i]);
    });
    if (rank === 'S') {
      this.playTone(1318.51, 0.22, 'triangle', 0.075, undefined, 0.92);
      this.playTone(1567.98, 0.48, 'triangle', 0.085, undefined, 1.06);
    } else if (rank === 'A') {
      this.playTone(1318.51, 0.35, 'triangle', 0.07, undefined, 0.92);
    }
  }

  public bossRoar(): void {
    this.playNoise(0.32, 0.14);
    this.playTone(110, 0.35, 'sawtooth', 0.1, 55);
  }

  public bridgeCollapse(): void {
    this.playNoise(0.45, 0.15);
    this.playTone(140, 0.4, 'sawtooth', 0.09, 45);
  }

  public floodWave(): void {
    this.playNoise(0.65, 0.16);
    this.playTone(190, 0.45, 'triangle', 0.1, 80);
  }

  public arrowShot(): void {
    this.playTone(920, 0.06, 'triangle', 0.06, 420);
  }

  public axeThrow(): void {
    this.playTone(260, 0.08, 'square', 0.07, 130);
  }

  public eagleFlap(): void {
    this.playNoise(0.11, 0.07);
    this.playTone(360, 0.12, 'triangle', 0.06, 620);
  }

  public swordSlash(): void {
    this.playNoise(0.08, 0.09);
    this.playTone(980, 0.09, 'sawtooth', 0.055, 340);
  }

  public giantGrow(): void {
    const notes = [196, 246.94, 293.66, 392, 523.25];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'square', 0.075, undefined, idx * 0.055);
    });
  }

  public phialSpark(): void {
    this.playTone(1046.5, 0.09, 'triangle', 0.06, 1567.98);
    this.playTone(1318.5, 0.12, 'triangle', 0.05, 1975.5, 0.05);
  }

  public deflect(): void {
    this.playNoise(0.05, 0.06);
    this.playTone(1174.66, 0.08, 'triangle', 0.08, 1760);
    this.playTone(1567.98, 0.1, 'square', 0.045, 2093, 0.03);
  }

  public rocketReady(): void {
    this.playTone(587.33, 0.06, 'triangle', 0.05);
    this.playTone(880, 0.09, 'triangle', 0.05, undefined, 0.05);
  }

  public firework(): void {
    this.playNoise(0.14, 0.08);
    this.playTone(660, 0.12, 'triangle', 0.055, 1320);
  }

  public explosion(big = false): void {
    this.playNoise(big ? 0.58 : 0.36, big ? 0.22 : 0.16);
    this.playTone(big ? 115 : 145, big ? 0.45 : 0.28, 'sawtooth', big ? 0.12 : 0.095, 34);
    this.playTone(big ? 78 : 96, big ? 0.52 : 0.32, 'triangle', big ? 0.11 : 0.08, 28, 0.03);
    if (big) {
      this.playNoise(0.35, 0.14);
      this.playTone(210, 0.18, 'square', 0.06, 52, 0.06);
    }
  }

  public hornBlast(): void {
    this.playTone(220.0, 0.18, 'sawtooth', 0.085);
    this.playTone(329.63, 0.24, 'sawtooth', 0.08, undefined, 0.09);
    this.playTone(440.0, 0.42, 'triangle', 0.095, undefined, 0.18);
    this.playTone(659.25, 0.48, 'triangle', 0.07, undefined, 0.22);
  }

  public lightningCast(): void {
    this.playNoise(0.06, 0.07);
    this.playTone(980, 0.07, 'square', 0.06, 1760);
    this.playTone(1320, 0.1, 'triangle', 0.055, 620, 0.04);
  }

  public athelasHeal(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'triangle', 0.07, undefined, idx * 0.05);
    });
  }

  public trollSlam(): void {
    this.playNoise(0.16, 0.11);
    this.playTone(95, 0.18, 'triangle', 0.1, 42);
  }

  public hammerThrow(): void {
    this.playNoise(0.08, 0.08);
    this.playTone(210, 0.11, 'square', 0.075, 95);
  }

  public shadowfaxGallop(): void {
    const notes = [587.33, 783.99, 987.77, 1174.66];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.09, 'triangle', 0.065, undefined, idx * 0.045);
    });
  }

  public mallornBloom(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.14, 'triangle', 0.075, undefined, idx * 0.05);
    });
  }

  public cloakDash(): void {
    this.playNoise(0.09, 0.07);
    this.playTone(480, 0.11, 'triangle', 0.06, 920);
  }

  public spearThrow(): void {
    this.playNoise(0.06, 0.06);
    this.playTone(1040, 0.09, 'triangle', 0.065, 520);
  }

  public narsilWave(): void {
    this.playNoise(0.09, 0.08);
    this.playTone(740, 0.11, 'sawtooth', 0.06, 1380);
    this.playTone(1110, 0.13, 'triangle', 0.055, 440, 0.03);
  }

  public palantirPulse(): void {
    this.playTone(620, 0.1, 'triangle', 0.055, 1240);
    this.playTone(930, 0.12, 'square', 0.035, 1560, 0.04);
  }

  public rohanCharge(): void {
    const notes = [392.0, 493.88, 587.33, 783.99, 987.77];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.11, 'triangle', 0.07, undefined, idx * 0.045);
    });
  }

  public silmarilRay(): void {
    this.playTone(1046.5, 0.08, 'triangle', 0.065, 1975.5);
    this.playTone(1318.51, 0.11, 'sine', 0.055, 2093.0, 0.03);
  }

  public ringilSlash(): void {
    this.playNoise(0.06, 0.07);
    this.playTone(1180, 0.09, 'sawtooth', 0.055, 480);
    this.playTone(1480, 0.11, 'triangle', 0.05, 880, 0.02);
  }

  public vingilotFlight(): void {
    this.playNoise(0.09, 0.06);
    this.playTone(440, 0.12, 'triangle', 0.065, 880);
    this.playTone(659.25, 0.1, 'triangle', 0.05, 1318.5, 0.04);
  }

  public nauglamirChime(): void {
    const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.12, 'triangle', 0.07, undefined, idx * 0.045);
    });
  }

  public luthienSong(): void {
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.14, 'sine', 0.065, undefined, idx * 0.055);
    });
  }

  public boomerangThrow(): void {
    this.playNoise(0.05, 0.05);
    this.playTone(540, 0.09, 'triangle', 0.06, 860);
    this.playTone(720, 0.09, 'triangle', 0.05, 420, 0.04);
  }

  public frostCast(): void {
    this.playTone(960, 0.08, 'sine', 0.06, 1520);
    this.playTone(1240, 0.1, 'triangle', 0.045, 760, 0.03);
  }

  public iceFreeze(): void {
    this.playTone(1174.66, 0.07, 'triangle', 0.07, 1760);
    this.playTone(1567.98, 0.11, 'sine', 0.06, 2093, 0.04);
  }

  public beornRoar(): void {
    this.playNoise(0.24, 0.14);
    this.playTone(125, 0.25, 'sawtooth', 0.11, 58);
    this.playTone(185, 0.2, 'square', 0.065, 92, 0.05);
  }

  public radagastChirp(): void {
    this.playTone(1318.51, 0.06, 'sine', 0.055, 1760);
    this.playTone(1567.98, 0.08, 'sine', 0.055, 1174.66, 0.05);
  }

  public mirrorChime(): void {
    const notes = [783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.13, 'sine', 0.06, undefined, idx * 0.045);
    });
  }

  public bombadilTune(): void {
    const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.1, 'triangle', 0.07, undefined, idx * 0.05);
    });
  }

  public manweGale(): void {
    this.playNoise(0.16, 0.09);
    this.playTone(420, 0.15, 'triangle', 0.06, 1120);
  }

  public feverStart(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.1, 'square', 0.065, undefined, idx * 0.04);
    });
  }

  public morgothRoar(): void {
    this.playNoise(0.45, 0.18);
    this.playTone(82, 0.42, 'sawtooth', 0.12, 38);
    this.playTone(124, 0.36, 'square', 0.08, 48, 0.04);
  }

  public necromancerCast(): void {
    this.playNoise(0.14, 0.09);
    this.playTone(280, 0.18, 'sawtooth', 0.08, 120);
    this.playTone(420, 0.16, 'triangle', 0.06, 180, 0.05);
  }

  public wightChill(): void {
    this.playTone(620, 0.16, 'sine', 0.06, 310);
    this.playTone(490, 0.18, 'triangle', 0.04, 240, 0.05);
  }

  public death(delay = 0): void {
    this.stopMusic();
    const notes = [493.88, 523.25, 493.88, 440.0, 392.0, 349.23, 329.63];
    notes.forEach((n, i) => {
      this.playTone(n, 0.14, 'square', 0.08, undefined, delay + i * 0.11);
    });
  }

  public victory(): void {
    this.stopMusic();
    const notes = [523.25, 587.33, 659.25, 783.99, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, i === 6 ? 0.6 : 0.14, 'square', 0.08, undefined, i * 0.12);
    });
  }
}
