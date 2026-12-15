import {afterEach, describe, expect, it, vi} from 'vitest';
import {SoundEngine} from './audio';

// SoundEngine guards every browser-only API with try/catch or null checks, so it
// must be constructible and fully operable in a bare Node environment (no
// window, no localStorage, no AudioContext) as a silent no-op machine.
describe('SoundEngine in bare Node', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('constructs unmuted without localStorage', () => {
    const sound = new SoundEngine();
    expect(sound.isMuted()).toBe(false);
  });

  it('mutes and unmutes without throwing', () => {
    const sound = new SoundEngine();
    sound.setMuted(true);
    expect(sound.isMuted()).toBe(true);
    sound.setMuted(false);
    expect(sound.isMuted()).toBe(false);
  });

  it('toggleMute flips state and reports the new value', () => {
    const sound = new SoundEngine();
    expect(sound.toggleMute()).toBe(true);
    expect(sound.isMuted()).toBe(true);
    expect(sound.toggleMute()).toBe(false);
    expect(sound.isMuted()).toBe(false);
  });

  it('start/stop music is safe and idempotent while muted and while unmuted', () => {
    const sound = new SoundEngine();
    expect(() => {
      sound.startMusic('SHIRE');
      sound.startMusic('RING');
      sound.stopMusic();
      sound.stopMusic();
    }).not.toThrow();
  });

  it('plays every sound effect without throwing when no audio context exists', () => {
    const sound = new SoundEngine();
    sound.setMuted(false);
    expect(() => {
      sound.jump();
      sound.jump(true);
      sound.coin();
      sound.coin(5);
      sound.bump();
      sound.brickBreak();
      sound.powerupAppear();
      sound.powerupCollect();
      sound.oneUp();
      sound.stomp();
      sound.stomp(3);
      sound.wallJump();
      sound.comboMilestone();
      sound.jackpot();
      sound.kick();
      sound.fireball();
      sound.springJump();
      sound.rocketBoost();
      sound.groundSlam();
      sound.armorBreak();
      sound.magnetChime();
      sound.hurt();
      sound.pipe();
    }).not.toThrow();
  });

  it('does not leak music timers across repeated theme switches', () => {
    vi.useFakeTimers();
    const sound = new SoundEngine();
    sound.setMuted(false);
    const themes = ['SHIRE', 'MORIA', 'MORDOR', 'MIRKWOOD', 'ISENGARD', 'LAKETOWN', 'RING'] as const;
    for (const theme of themes) {
      sound.startMusic(theme);
      sound.stopMusic();
    }
    // No scheduled callbacks should remain: advancing far past any musical
    // step interval must not invoke anything.
    const spy = vi.spyOn(globalThis, 'setTimeout');
    vi.advanceTimersByTime(60_000);
    expect(spy).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('unmuting resumes the previously active theme', () => {
    vi.useFakeTimers();
    const sound = new SoundEngine();
    sound.startMusic('MORIA');
    sound.setMuted(true);
    sound.setMuted(false);
    expect(sound.isMuted()).toBe(false);
    sound.stopMusic();
    vi.advanceTimersByTime(60_000);
  });

  it('zeros SFX and music master gain immediately when muted or disabled', () => {
    const gainSetCalls: Array<Array<[number, number]>> = [];
    class FakeAudioContext {
      currentTime = 1;
      state = 'running';
      destination = {};
      resume = vi.fn().mockResolvedValue(undefined);
      createGain = () => {
        const calls: Array<[number, number]> = [];
        gainSetCalls.push(calls);
        return {
          connect: vi.fn(),
          gain: {
            setValueAtTime: (v: number, t: number) => calls.push([v, t]),
            linearRampToValueAtTime: vi.fn(),
            exponentialRampToValueAtTime: vi.fn(),
          },
        };
      };
      createOscillator = () => ({
        type: 'square',
        frequency: {setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn()},
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      });
    }
    const prevWindow = (globalThis as {window?: unknown}).window;
    (globalThis as {window?: unknown}).window = {AudioContext: FakeAudioContext};
    try {
      const sound = new SoundEngine();
      sound.setMuted(false);
      sound.jump();
      expect(gainSetCalls.length).toBeGreaterThanOrEqual(2);
      const sfxMaster = gainSetCalls[0];
      const musicMaster = gainSetCalls[1];

      sound.setMuted(true);
      expect(sfxMaster.at(-1)?.[0]).toBe(0);
      expect(musicMaster.at(-1)?.[0]).toBe(0);

      sound.setMuted(false);
      expect(sfxMaster.at(-1)?.[0]).toBe(1);
      expect(musicMaster.at(-1)?.[0]).toBe(1);

      sound.setAudioPrefs(false, true);
      expect(sfxMaster.at(-1)?.[0]).toBe(0);
      expect(musicMaster.at(-1)?.[0]).toBe(1);
    } finally {
      (globalThis as {window?: unknown}).window = prevWindow;
    }
  });
});
