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

/** Every biome theme plus the Ring invincibility theme. */
const THEME_MELODIES: Record<BiomeType | 'RING', NoteStep[]> = {
  SHIRE: SHIRE_MELODY,
  MIRKWOOD: MIRKWOOD_MELODY,
  LAKETOWN: LAKETOWN_MELODY,
  MORIA: MORIA_MELODY,
  ISENGARD: ISENGARD_MELODY,
  MORDOR: MORDOR_MELODY,
  RING: RING_MELODY,
};

const SOUND_MUTED_KEY = 'fellowship_bros_muted';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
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
    return this.muted;
  }

  public setMuted(muted: boolean, resumeMusic = true): void {
    this.muted = muted;
    try {
      localStorage.setItem(SOUND_MUTED_KEY, muted ? '1' : '0');
    } catch {
      // ignore storage failure
    }
    if (muted) {
      this.stopMusic();
    } else {
      this.playTone(659.25, 0.07, 'triangle', 0.06);
      this.playTone(880, 0.12, 'triangle', 0.06, undefined, 0.06);
      if (resumeMusic && this.currentTheme) {
        const theme = this.currentTheme;
        this.currentTheme = null;
        this.startMusic(theme);
      }
    }
  }

  public toggleMute(resumeMusic = true): boolean {
    this.setMuted(!this.muted, resumeMusic);
    return this.muted;
  }

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      if (typeof window === 'undefined') return null;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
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
    delay = 0
  ): void {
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
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(duration: number, volume = 0.08): void {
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
    gain.connect(ctx.destination);

    noise.start();
  }

  public startMusic(theme: BiomeType | 'RING'): void {
    if (this.currentTheme === theme && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTheme = theme;
    this.stepIndex = 0;
    if (this.muted) return;

    const scheduleNext = () => {
      if (this.muted || !this.currentTheme) return;
      const melody = THEME_MELODIES[this.currentTheme];

      const step = melody[this.stepIndex % melody.length];
      this.stepIndex++;

      if (step.freq > 0) {
        const leadType: OscillatorType =
          this.currentTheme === 'SHIRE' || this.currentTheme === 'MIRKWOOD'
            ? 'triangle'
            : this.currentTheme === 'ISENGARD'
              ? 'sawtooth'
              : 'square';
        const leadVol =
          this.currentTheme === 'SHIRE' || this.currentTheme === 'MIRKWOOD' ? 0.045 : 0.032;
        this.playTone(step.freq, step.dur * 0.85, leadType, leadVol);
      }
      if (step.bass && step.bass > 0) {
        this.playTone(step.bass, step.dur * 1.4, 'triangle', 0.04);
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
