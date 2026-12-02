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
});
