import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Feather,
  Flame,
  Heart,
  Leaf,
  Magnet,
  Megaphone,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  Shield,
  Sparkles,
  Sun,
  Sword,
  TreePine,
  Trophy,
  Volume2,
  VolumeX,
  Wand2,
  X,
  Zap,
} from 'lucide-react';
import { BossHealthBar } from './components/BossHealthBar';
import { PowerUpCodex } from './components/PowerUpCodex';
import { GameEngine } from './game/engine';
import { LEVELS, VIEW_HEIGHT, VIEW_WIDTH } from './game/levels';
import { loadStageRanks } from './game/storage';
import { HeroId, HudSnapshot, InputState, StageRank } from './game/types';

const INITIAL_HUD: HudSnapshot = {
  gameState: 'TITLE_MENU',
  score: 0,
  highScore: 0,
  coins: 0,
  lives: 3,
  stageIndex: 0,
  hero: 'HOBBIT',
  worldCode: LEVELS[0].code,
  worldName: LEVELS[0].name,
  worldSubtitle: LEVELS[0].subtitle,
  timeLeft: LEVELS[0].timeLimit,
  form: 'HALFLING',
  formTier: 1,
  sizeBonus: 0,
  hasRing: false,
  ringSeconds: 0,
  hasMagnet: false,
  magnetSeconds: 0,
  armorHits: 0,
  rocketReady: false,
  eagleFlaps: 0,
  giantSeconds: 0,
  giantStacks: 0,
  phialSeconds: 0,
  hornSeconds: 0,
  athelasWard: 0,
  muted: false,
  inSubArea: false,
  defeatedEnemies: 0,
  stageBonus: 0,
  comboCount: 0,
  comboProgress: 0,
  noDamageStage: true,
  bossSlain: false,
  stageScore: 0,
  stageRank: 'B',
  isNewStageRecord: false,
  activeBoss: null,
};

const FORM_LABEL: Record<HudSnapshot['form'], string> = {
  HALFLING: 'Halfling',
  LEMBAS: 'Elven Cloak',
  ISTARI: 'Hero Relic',
  SPRING: 'Spring Boots',
  ROCKET: 'Firework Rocket',
  MITHRIL: 'Mithril Mail',
  EAGLE: 'Gwaihir Wings',
  BLADE: 'Sting Blade',
  WIZARD_WHITE: 'White Staff',
};

const HERO_OPTIONS: Array<{ id: HeroId; name: string; perk: string }> = [
  { id: 'HOBBIT', name: 'Frodo · Hobbit', perk: 'Ring-Bearer · Sting' },
  { id: 'SAM', name: 'Samwise', perk: '+1 Life · Pan & Phial' },
  { id: 'LEGOLAS', name: 'Legolas', perk: 'Swift Elf · Elven Bow' },
  { id: 'GIMLI', name: 'Gimli', perk: 'Heavy Slam · Battleaxe' },
  { id: 'ARAGORN', name: 'Aragorn', perk: 'Healer Ward · Andúril' },
  { id: 'GANDALF', name: 'Gandalf', perk: 'Hover Glide · Wizard Staff' },
];

function HeroPortrait({ hero }: { hero: HeroId }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className="w-7 h-7 shrink-0 rounded-md bg-stone-950/60 border border-stone-700/70"
      aria-hidden="true"
    >
      {hero === 'GANDALF' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#64748b" />
          <polygon points="4,10 24,10 13,1" fill="#475569" />
          <rect x="2" y="9" width="24" height="2.5" rx="1" fill="#64748b" />
          <rect x="8" y="11" width="12" height="8" fill="#f3c69f" />
          <rect x="10" y="13" width="3" height="1.5" fill="#f8fafc" />
          <rect x="15" y="13" width="3" height="1.5" fill="#f8fafc" />
          <polygon points="8,17 20,17 17,27 11,27" fill="#f1f5f9" />
          <rect x="23" y="7" width="2" height="19" fill="#78350f" />
          <circle cx="24" cy="6" r="2.2" fill="#fde047" />
        </>
      )}
      {hero === 'LEGOLAS' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#047857" />
          <rect x="6" y="7" width="16" height="14" fill="#fde047" />
          <polygon points="8,12 4,10 8,15" fill="#fce7d6" />
          <rect x="9" y="9" width="11" height="10" fill="#fce7d6" />
          <rect x="8" y="6" width="13" height="3.5" fill="#fde047" />
          <rect x="8" y="9" width="13" height="1.5" fill="#e2e8f0" />
          <rect x="12" y="12" width="2.2" height="2.2" fill="#0284c7" />
          <rect x="16" y="12" width="2.2" height="2.2" fill="#0284c7" />
          <rect x="21" y="5" width="3" height="9" fill="#78350f" />
          <rect x="22" y="3" width="2" height="3" fill="#34d399" />
        </>
      )}
      {hero === 'GIMLI' && (
        <>
          <rect x="5" y="19" width="18" height="8" fill="#7f1d1d" />
          <rect x="8" y="9" width="12" height="10" fill="#f3c69f" />
          <rect x="7" y="4" width="14" height="6" fill="#64748b" />
          <rect x="7" y="8" width="14" height="2" fill="#d97706" />
          <rect x="13" y="8" width="2" height="5" fill="#d97706" />
          <rect x="5" y="2" width="2.5" height="6" fill="#e2e8f0" />
          <rect x="20.5" y="2" width="2.5" height="6" fill="#e2e8f0" />
          <rect x="7" y="15" width="14" height="10" fill="#c2410c" />
          <rect x="9" y="17" width="10" height="7" fill="#ea580c" />
          <rect x="9" y="23" width="3" height="2" fill="#fbbf24" />
          <rect x="16" y="23" width="3" height="2" fill="#fbbf24" />
          <rect x="10" y="11" width="2" height="2" fill="#1c1917" />
          <rect x="16" y="11" width="2" height="2" fill="#1c1917" />
        </>
      )}
      {hero === 'ARAGORN' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#292524" />
          <rect x="7" y="6" width="14" height="13" fill="#292524" />
          <rect x="9" y="9" width="10" height="10" fill="#f3c69f" />
          <rect x="9" y="15" width="10" height="5" fill="#44403c" />
          <rect x="11" y="11" width="2" height="2" fill="#334155" />
          <rect x="15" y="11" width="2" height="2" fill="#334155" />
          <rect x="10" y="21" width="2.5" height="2.5" fill="#34d399" />
          <rect x="22" y="5" width="2" height="12" fill="#cbd5e1" />
          <rect x="20.5" y="8" width="5" height="1.5" fill="#fbbf24" />
        </>
      )}
      {hero === 'SAM' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#166534" />
          <rect x="9" y="20" width="10" height="7" fill="#b45309" />
          <rect x="8" y="6" width="12" height="6" rx="2" fill="#a16207" />
          <rect x="8" y="9" width="12" height="10" fill="#f6cdb0" />
          <rect x="10" y="12" width="2" height="2" fill="#1c1917" />
          <rect x="16" y="12" width="2" height="2" fill="#1c1917" />
          <circle cx="10" cy="15.5" r="1.4" fill="#fb7185" opacity="0.55" />
          <circle cx="18" cy="15.5" r="1.4" fill="#fb7185" opacity="0.55" />
          <circle cx="22.5" cy="19" r="3" fill="#1c1917" />
        </>
      )}
      {hero === 'HOBBIT' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#15803d" />
          <rect x="9" y="20" width="10" height="7" fill="#991b1b" />
          <rect x="8" y="6" width="12" height="6" rx="2" fill="#451a03" />
          <rect x="8" y="9" width="12" height="10" fill="#f3c69f" />
          <rect x="10" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="16" y="12" width="2" height="2" fill="#0284c7" />
          <circle cx="14" cy="22" r="1.8" fill="#fbbf24" />
          <rect x="9" y="20" width="2.5" height="2.5" fill="#34d399" />
          <rect x="22" y="7" width="2" height="10" fill="#7dd3fc" />
          <rect x="20.5" y="15" width="5" height="1.5" fill="#fbbf24" />
        </>
      )}
    </svg>
  );
}

const REALM_CLEAR_META: Record<number, { banner: string; deed: string }> = {
  0: { banner: 'Brandywine Crossed', deed: 'Departed the Shire aboard the Bucklebury Ferry.' },
  1: { banner: 'Barrels Out of Bond', deed: 'Escaped Thranduil’s Halls down the Forest River.' },
  2: { banner: 'Smaug Struck Down', deed: 'Loosed the Black Arrow from Bard’s Wind-Lance.' },
  3: { banner: 'Out of Khazad-dûm', deed: 'Sounded the East-gate Horn into Dimrill Dale.' },
  4: { banner: 'Orthanc Reclaimed', deed: 'Claimed the Palantír as Fangorn awakens.' },
};

const CLEARED_STAGES_KEY = 'fellowship_bros_cleared_stages';

const RANK_COLOR: Record<StageRank, string> = {
  S: 'text-amber-300',
  A: 'text-emerald-400',
  B: 'text-sky-300',
  C: 'text-stone-300',
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [selectedStage, setSelectedStage] = useState<number>(0);
  const [selectedHero, setSelectedHero] = useState<HeroId>('HOBBIT');
  const [titleImgError, setTitleImgError] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [clearedStages, setClearedStages] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(CLEARED_STAGES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
    } catch {
      return [];
    }
  });
  const [stageRanks, setStageRanks] = useState<Record<number, StageRank>>(loadStageRanks);

  useEffect(() => {
    if (hud.gameState === 'STAGE_CLEAR' || hud.gameState === 'VICTORY') {
      setStageRanks(loadStageRanks());
      setClearedStages((prev) => {
        if (prev.includes(hud.stageIndex)) return prev;
        const next = [...prev, hud.stageIndex];
        try {
          localStorage.setItem(CLEARED_STAGES_KEY, JSON.stringify(next));
        } catch {
          // ignore storage failure
        }
        return next;
      });
    }
  }, [hud.gameState, hud.stageIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;
    engine.startLoop();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleStart = useCallback(
    (stageIdx = selectedStage, hero = selectedHero) => {
      engineRef.current?.startNewGame(stageIdx, hero);
    },
    [selectedStage, selectedHero]
  );

  const handleTogglePause = useCallback(() => {
    engineRef.current?.togglePause();
  }, []);

  const handleToggleMute = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleNextStage = useCallback(() => {
    engineRef.current?.nextStage();
  }, []);

  const handleRestartStage = useCallback(() => {
    engineRef.current?.restartCurrentStage();
  }, []);

  const handleReturnTitle = useCallback(() => {
    setGuideOpen(false);
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleGuide = useCallback(() => {
    setGuideOpen((prev) => {
      const next = !prev;
      if (next && engineRef.current?.getState() === 'PLAYING') {
        engineRef.current.togglePause();
      }
      return next;
    });
  }, []);

  // Keyboard bindings
  useEffect(() => {
    const mapKey = (code: string): keyof InputState | null => {
      switch (code) {
        case 'ArrowLeft':
        case 'KeyA':
          return 'left';
        case 'ArrowRight':
        case 'KeyD':
          return 'right';
        case 'ArrowDown':
        case 'KeyS':
          return 'down';
        case 'ArrowUp':
        case 'KeyW':
        case 'Space':
        case 'KeyZ':
          return 'jump';
        case 'ShiftLeft':
        case 'ShiftRight':
        case 'KeyX':
        case 'KeyJ':
        case 'KeyK':
          return 'run';
        default:
          return null;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        if (guideOpen) {
          setGuideOpen(false);
          return;
        }
        engine.togglePause();
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        engine.toggleMute();
        return;
      }

      if (e.code === 'KeyR' && engine.getState() === 'PLAYING') {
        e.preventDefault();
        engine.restartCurrentStage();
        return;
      }

      if (e.code === 'Enter') {
        const st = engine.getState();
        if (st === 'TITLE_MENU') {
          e.preventDefault();
          engine.startNewGame(selectedStage, selectedHero);
          return;
        }
        if (st === 'STAGE_CLEAR') {
          e.preventDefault();
          engine.nextStage();
          return;
        }
        if (st === 'GAME_OVER' || st === 'VICTORY') {
          e.preventDefault();
          engine.startNewGame(0, selectedHero);
          return;
        }
      }

      const mapped = mapKey(e.code);
      if (mapped) {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
          e.preventDefault();
        }
        engine.setInputKey(mapped, true);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const mapped = mapKey(e.code);
      if (mapped) {
        engineRef.current?.setInputKey(mapped, false);
      }
    };

    const onBlur = () => {
      const engine = engineRef.current;
      if (!engine) return;
      (['left', 'right', 'up', 'down', 'jump', 'run'] as const).forEach((k) =>
        engine.setInputKey(k, false)
      );
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [selectedStage, selectedHero, guideOpen]);

  const setTouchKey = (key: keyof InputState, pressed: boolean) => {
    engineRef.current?.setInputKey(key, pressed);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-3 sm:p-5 select-none">
      <div className="w-full max-w-[960px] flex flex-col gap-3">
        {/* Top Game HUD */}
        <header className="flex flex-wrap items-center justify-between gap-4 px-4 py-2.5 bg-stone-900 border border-stone-800 rounded-xl">
          <div className="flex items-center gap-6">
            <div>
              <div className="text-[11px] font-medium text-stone-400 tracking-wide">SCORE</div>
              <div className="font-mono-tabular text-base font-bold text-amber-300">
                {String(hud.score).padStart(6, '0')}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-stone-400 tracking-wide">MITHRIL</div>
              <div className="font-mono-tabular text-base font-bold text-sky-300">
                {String(hud.coins).padStart(2, '0')}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium text-stone-400 tracking-wide">REALM</div>
              <div className="text-sm font-semibold text-stone-100 whitespace-nowrap">
                {hud.worldCode} · {hud.inSubArea ? 'Secret Vault' : hud.worldName}
              </div>
            </div>

            <div className="hidden sm:block">
              <div className="text-[11px] font-medium text-stone-400 tracking-wide">TIME</div>
              <div
                className={`font-mono-tabular text-base font-bold ${
                  hud.timeLeft <= 60 ? 'text-red-400' : 'text-stone-100'
                }`}
              >
                {String(hud.timeLeft).padStart(3, '0')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-stone-200">
              <Heart className="w-4 h-4 text-red-400 fill-red-400" />
              <span className="font-mono-tabular">{hud.lives}</span>
            </div>

            <div className="hidden md:flex items-center gap-3 text-xs font-medium text-stone-300">
              <div className="flex items-center gap-1.5">
                {hud.form === 'ISTARI' ? (
                  hud.hero === 'HOBBIT' || hud.hero === 'ARAGORN' || hud.hero === 'GIMLI' ? (
                    <Sword className="w-4 h-4 text-sky-300" />
                  ) : hud.hero === 'GANDALF' ? (
                    <Wand2 className="w-4 h-4 text-amber-200" />
                  ) : hud.hero === 'LEGOLAS' ? (
                    <Feather className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <Flame className="w-4 h-4 text-amber-300" />
                  )
                ) : hud.form === 'WIZARD_WHITE' ? (
                  <Wand2 className="w-4 h-4 text-amber-100" />
                ) : hud.form === 'ROCKET' ? (
                  <Rocket className="w-4 h-4 text-red-400" />
                ) : hud.form === 'SPRING' ? (
                  <Zap className="w-4 h-4 text-emerald-400" />
                ) : hud.form === 'EAGLE' ? (
                  <Feather className="w-4 h-4 text-amber-200" />
                ) : hud.form === 'BLADE' ? (
                  <Sword className="w-4 h-4 text-sky-300" />
                ) : hud.form === 'MITHRIL' ? (
                  <Shield className="w-4 h-4 text-sky-400" />
                ) : (
                  <Shield className="w-4 h-4 text-emerald-400" />
                )}
                <span className="whitespace-nowrap">
                  {hud.form === 'ISTARI' && hud.hero === 'HOBBIT'
                    ? 'Sting Wave'
                    : hud.form === 'ISTARI' && hud.hero === 'LEGOLAS'
                      ? 'Elven Bow'
                      : hud.form === 'ISTARI' && hud.hero === 'GIMLI'
                        ? 'Dwarven Axe'
                        : hud.form === 'ISTARI' && hud.hero === 'ARAGORN'
                          ? 'Andúril Wave'
                          : hud.form === 'ISTARI' && hud.hero === 'GANDALF'
                            ? 'Wizard Bolt'
                            : hud.form === 'ISTARI' && hud.hero === 'SAM'
                              ? 'Shire Pan'
                              : FORM_LABEL[hud.form]}
                  {hud.form === 'ISTARI' || hud.form === 'BLADE' || hud.form === 'WIZARD_WHITE'
                    ? hud.formTier > 1
                      ? ` ${hud.formTier === 2 ? 'II' : 'III'}`
                      : ''
                    : hud.form === 'ROCKET'
                      ? hud.formTier > 1
                        ? ` Mk ${hud.formTier === 2 ? 'II' : 'III'}`
                        : ''
                      : hud.form === 'SPRING'
                        ? hud.formTier > 1
                          ? ` x${hud.formTier}`
                          : ''
                        : hud.form === 'LEMBAS' && hud.sizeBonus > 0
                          ? ` x${hud.sizeBonus + 1}`
                          : ''}
                  {hud.form !== 'HALFLING' && hud.form !== 'LEMBAS' && hud.sizeBonus > 0
                    ? ` · Size +${hud.sizeBonus}`
                    : ''}
                  {hud.form === 'ROCKET'
                    ? hud.rocketReady
                      ? ' · Ready'
                      : ' · Cooling'
                    : hud.form === 'EAGLE'
                      ? ` · ${hud.eagleFlaps} Flaps`
                      : hud.form === 'MITHRIL' && hud.armorHits > 0
                        ? ` · Ward +${hud.armorHits}`
                        : ''}
                </span>
              </div>

              {hud.athelasWard > 0 && (
                <div className="flex items-center gap-1 text-emerald-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Kingsfoil x{hud.athelasWard}</span>
                </div>
              )}

              {hud.hornSeconds > 0 && (
                <div className="flex items-center gap-1 text-amber-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Megaphone className="w-3.5 h-3.5 text-amber-400" />
                  <span>Horn {hud.hornSeconds}s</span>
                </div>
              )}

              {hud.giantSeconds > 0 && (
                <div className="flex items-center gap-1 text-lime-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <TreePine className="w-3.5 h-3.5 text-lime-400" />
                  <span>
                    Ent{hud.giantStacks > 1 ? ` x${hud.giantStacks}` : ''} {hud.giantSeconds}s
                  </span>
                </div>
              )}

              {hud.phialSeconds > 0 && (
                <div className="flex items-center gap-1 text-sky-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Sun className="w-3.5 h-3.5 text-sky-300" />
                  <span>Phial {hud.phialSeconds}s</span>
                </div>
              )}

              {hud.hasRing && (
                <div className="flex items-center gap-1 text-amber-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Star {hud.ringSeconds}s</span>
                </div>
              )}

              {hud.hasMagnet && (
                <div className="flex items-center gap-1 text-sky-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Magnet className="w-3.5 h-3.5 text-sky-400" />
                  <span>Magnet {hud.magnetSeconds}s</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleGuide}
                aria-label="Field Guide"
                title="Field Guide & Controls"
                className="px-2.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span className="hidden sm:inline">Guide</span>
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-pressed={!hud.muted}
                aria-label={hud.muted ? 'Turn sound on' : 'Turn sound off'}
                title={hud.muted ? 'Sound Off — Click or press M to turn on' : 'Sound On — Click or press M to turn off'}
                className={`px-2.5 py-2 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer ${
                  hud.muted
                    ? 'bg-stone-800 hover:bg-stone-700 text-stone-400'
                    : 'bg-stone-800 hover:bg-stone-700 text-emerald-300'
                }`}
              >
                {hud.muted ? (
                  <VolumeX className="w-4 h-4 text-stone-400" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                )}
                <span className="hidden sm:inline">{hud.muted ? 'Sound Off' : 'Sound On'}</span>
              </button>

              {(hud.gameState === 'PLAYING' || hud.gameState === 'PAUSED') && (
                <>
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    aria-label={hud.gameState === 'PAUSED' ? 'Resume game' : 'Pause game'}
                    title="Pause (P)"
                    className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
                  >
                    {hud.gameState === 'PAUSED' ? (
                      <Play className="w-4 h-4" />
                    ) : (
                      <Pause className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartStage}
                    aria-label="Restart stage"
                    title="Restart stage (R)"
                    className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Compact Active Power-Up Strip for Mobile / Tablet */}
        {hud.gameState === 'PLAYING' && (
          <div className="flex md:hidden flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-stone-900/90 border border-stone-800 rounded-lg text-xs text-stone-200">
            <span className="font-medium">
              {hud.form === 'ISTARI' && hud.hero === 'HOBBIT'
                ? 'Sting Wave'
                : hud.form === 'ISTARI' && hud.hero === 'LEGOLAS'
                  ? 'Elven Bow'
                  : hud.form === 'ISTARI' && hud.hero === 'GIMLI'
                    ? 'Dwarven Axe'
                    : hud.form === 'ISTARI' && hud.hero === 'ARAGORN'
                      ? 'Andúril Wave'
                      : hud.form === 'ISTARI' && hud.hero === 'GANDALF'
                        ? 'Wizard Bolt'
                        : hud.form === 'ISTARI' && hud.hero === 'SAM'
                          ? 'Shire Pan'
                          : FORM_LABEL[hud.form]}
              {hud.form === 'ISTARI' || hud.form === 'BLADE' || hud.form === 'WIZARD_WHITE'
                ? hud.formTier > 1
                  ? ` ${hud.formTier === 2 ? 'II' : 'III'}`
                  : ''
                : hud.form === 'ROCKET'
                  ? hud.formTier > 1
                    ? ` Mk ${hud.formTier === 2 ? 'II' : 'III'}`
                    : ''
                  : hud.form === 'SPRING'
                    ? hud.formTier > 1
                      ? ` x${hud.formTier}`
                      : ''
                    : hud.form === 'LEMBAS' && hud.sizeBonus > 0
                      ? ` x${hud.sizeBonus + 1}`
                      : ''}
              {hud.form !== 'HALFLING' && hud.form !== 'LEMBAS' && hud.sizeBonus > 0
                ? ` · Size +${hud.sizeBonus}`
                : ''}
              {hud.form === 'ROCKET'
                ? hud.rocketReady
                  ? ' · Ready'
                  : ' · Cooling'
                : hud.form === 'EAGLE'
                  ? ` · ${hud.eagleFlaps} Flaps`
                  : hud.form === 'MITHRIL' && hud.armorHits > 0
                    ? ` · Ward +${hud.armorHits}`
                    : ''}
            </span>
            <div className="flex items-center gap-3 font-mono-tabular font-semibold">
              {hud.athelasWard > 0 && (
                <span className="text-emerald-300">Kingsfoil x{hud.athelasWard}</span>
              )}
              {hud.hornSeconds > 0 && <span className="text-amber-200">Horn {hud.hornSeconds}s</span>}
              {hud.giantSeconds > 0 && (
                <span className="text-lime-300">
                  Ent{hud.giantStacks > 1 ? ` x${hud.giantStacks}` : ''} {hud.giantSeconds}s
                </span>
              )}
              {hud.phialSeconds > 0 && <span className="text-sky-200">Phial {hud.phialSeconds}s</span>}
              {hud.hasRing && <span className="text-amber-300">Star {hud.ringSeconds}s</span>}
              {hud.hasMagnet && <span className="text-sky-300">Magnet {hud.magnetSeconds}s</span>}
              <span className="text-stone-400">T:{String(hud.timeLeft).padStart(3, '0')}</span>
            </div>
          </div>
        )}

        {/* Main Arcade Viewport */}
        <div className="relative w-full aspect-[5/3] bg-stone-900 rounded-xl overflow-hidden border border-stone-800 shadow-2xl">
          <canvas
            ref={canvasRef}
            width={VIEW_WIDTH}
            height={VIEW_HEIGHT}
            role="img"
            aria-label="Game viewport"
            className="w-full h-full block pixel-canvas"
          />

          {hud.gameState === 'PLAYING' && hud.activeBoss && !guideOpen && (
            <BossHealthBar boss={hud.activeBoss} />
          )}

          {hud.gameState === 'PLAYING' && hud.comboCount >= 2 && !guideOpen && (
            <div className="pointer-events-none absolute top-3 left-3 z-10 bg-stone-950/80 border border-stone-700/80 rounded-lg px-3 py-1.5 min-w-[118px]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono-tabular text-sm font-extrabold text-amber-300">
                  {hud.comboCount}x
                </span>
                <span className="text-[11px] font-semibold tracking-wide text-sky-300 uppercase">
                  {hud.comboCount >= 6
                    ? 'Fellowship'
                    : hud.comboCount >= 4
                      ? 'Rampage'
                      : 'Chain'}
                </span>
              </div>
              <div className="mt-1 h-1 w-full bg-stone-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-400 to-amber-300 transition-[width] duration-75"
                  style={{ width: `${Math.round(hud.comboProgress * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* TITLE MENU OVERLAY */}
          {hud.gameState === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
              {!titleImgError ? (
                <img
                  src="/src/assets/images/title_shire_quest_1796018713911.jpg"
                  alt="Middle-earth landscape from The Shire to Mount Doom"
                  referrerPolicy="no-referrer"
                  onError={() => setTitleImgError(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-stone-900 to-orange-950" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/95 via-stone-950/65 to-stone-950/45" />

              <div className="relative z-10 flex items-center justify-between text-xs font-medium text-stone-300">
                <span>Six Realms · Six Heroes · Classic Platformer</span>
                <span className="font-mono-tabular">
                  High Score: {String(hud.highScore).padStart(6, '0')}
                </span>
              </div>

              <div className="relative z-10 max-w-3xl my-auto py-2">
                <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-amber-300 drop-shadow-md text-balance">
                  One Jump to Rule Them All
                </h1>
                <p className="mt-1 text-xs sm:text-sm text-stone-200 leading-snug max-w-2xl">
                  Battle across six realms from Bag End to Sammath Naur. Confront Lobelia, the Giant
                  Spider, the Master of Lake-town, the Balrog, Saruman, and Sauron himself.
                </p>

                {/* Hero Selector */}
                <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-1.5 sm:gap-2">
                  {HERO_OPTIONS.map((heroOpt) => {
                    const active = selectedHero === heroOpt.id;
                    return (
                      <button
                        key={heroOpt.id}
                        type="button"
                        onClick={() => setSelectedHero(heroOpt.id)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-400 cursor-pointer ${
                          active
                            ? 'bg-emerald-500 text-stone-950 font-semibold shadow-sm'
                            : 'bg-stone-900/85 text-stone-200 border border-stone-700 hover:bg-stone-800'
                        }`}
                      >
                        <HeroPortrait hero={heroOpt.id} />
                        <div className="min-w-0">
                          <div className="text-xs font-bold leading-tight truncate">
                            {heroOpt.name}
                          </div>
                          <div
                            className={`text-[10px] leading-tight truncate ${
                              active ? 'text-stone-900' : 'text-stone-400'
                            }`}
                          >
                            {heroOpt.perk}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Realm Selector */}
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {LEVELS.map((lvl, idx) => {
                    const active = selectedStage === idx;
                    const cleared = clearedStages.includes(idx);
                    const bestRank = stageRanks[idx];
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setSelectedStage(idx)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer ${
                          active
                            ? 'bg-amber-500 text-stone-950 font-semibold shadow-sm'
                            : 'bg-stone-900/85 text-stone-200 border border-stone-700 hover:bg-stone-800'
                        }`}
                      >
                        <span>
                          {lvl.code} · {lvl.name}
                        </span>
                        {bestRank ? (
                          <span
                            className={`font-mono-tabular font-extrabold ${
                              active ? 'text-stone-950' : RANK_COLOR[bestRank]
                            }`}
                          >
                            {bestRank}
                          </span>
                        ) : cleared ? (
                          <Check
                            className={`w-3.5 h-3.5 ${active ? 'text-stone-950' : 'text-emerald-400'}`}
                            aria-label="Cleared"
                          />
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStart(selectedStage, selectedHero)}
                    className="px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white cursor-pointer"
                  >
                    Start Quest
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleGuide}
                    className="px-4 py-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
                  >
                    Field Guide
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-pressed={!hud.muted}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
                  >
                    {hud.muted ? (
                      <VolumeX className="w-4 h-4 text-stone-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>{hud.muted ? 'Sound: Off' : 'Sound: On'}</span>
                  </button>
                  <span className="text-xs text-stone-300">
                    Press Enter to begin · Look for ▼ pipes to enter vaults
                  </span>
                </div>
              </div>

              <PowerUpCodex />

              <div className="relative z-10 mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-stone-300 border-t border-stone-700/70 pt-2">
                <span>Move: A / D or Arrows</span>
                <span aria-hidden="true">·</span>
                <span>Jump / Glide / Flap: Space / W / Z</span>
                <span aria-hidden="true">·</span>
                <span>Slash / Shoot / Rocket: Shift / X / J</span>
                <span aria-hidden="true">·</span>
                <span>Slam / Secret Pipe: Down / S</span>
              </div>
            </div>
          )}

          {/* PAUSE OVERLAY */}
          {hud.gameState === 'PAUSED' && (
            <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-6">
              <div className="w-full max-w-sm bg-stone-900 border border-stone-700 rounded-xl p-6 text-center shadow-xl">
                <h2 className="font-display text-2xl font-bold text-amber-300">Game Paused</h2>
                <p className="mt-1 text-sm text-stone-400">
                  {hud.worldCode} · {hud.worldName}
                </p>
                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleTogglePause}
                    className="w-full py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Resume
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-pressed={!hud.muted}
                    className="w-full py-2.5 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {hud.muted ? (
                      <VolumeX className="w-4 h-4 text-stone-400" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>{hud.muted ? 'Sound: Off (M)' : 'Sound: On (M)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartStage}
                    className="w-full py-2.5 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-sm transition-colors cursor-pointer"
                  >
                    Restart Realm
                  </button>
                  <button
                    type="button"
                    onClick={handleReturnTitle}
                    className="w-full py-2.5 px-4 rounded-lg bg-stone-950 hover:bg-stone-800 text-stone-300 font-medium text-sm border border-stone-800 transition-colors cursor-pointer"
                  >
                    Title Menu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE CLEAR OVERLAY */}
          {hud.gameState === 'STAGE_CLEAR' && (
            <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-6">
              <div className="w-full max-w-md bg-stone-900 border border-amber-500/40 rounded-xl p-6 text-center shadow-xl">
                <div className="flex items-center justify-center gap-2 text-xs font-medium tracking-wide">
                  <span className="text-amber-400">
                    {REALM_CLEAR_META[hud.stageIndex]?.banner ?? 'Realm Cleared'}
                  </span>
                  {hud.isNewStageRecord && (
                    <>
                      <span aria-hidden="true" className="text-stone-600">·</span>
                      <span className="text-emerald-400 font-semibold">New Realm Record</span>
                    </>
                  )}
                </div>
                <div className="mt-1 flex items-center justify-center gap-3">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-100">
                    {hud.worldName} Cleared
                  </h2>
                  <span
                    className={`font-display text-2xl sm:text-3xl font-extrabold font-mono-tabular ${RANK_COLOR[hud.stageRank]}`}
                    title={`Stage Rank ${hud.stageRank}`}
                  >
                    {hud.stageRank}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-stone-300">
                  {REALM_CLEAR_META[hud.stageIndex]?.deed}
                </p>
                {(hud.bossSlain || hud.noDamageStage) && (
                  <div className="mt-2.5 flex items-center justify-center gap-2 text-xs font-medium text-emerald-300">
                    {hud.bossSlain && <span>Boss Vanquished +1000</span>}
                    {hud.bossSlain && hud.noDamageStage && (
                      <span aria-hidden="true" className="text-stone-600">·</span>
                    )}
                    {hud.noDamageStage && <span>Unscathed +1500</span>}
                  </div>
                )}
                <div className="mt-4 grid grid-cols-3 gap-3 py-3 border-y border-stone-800 text-sm">
                  <div>
                    <div className="text-xs text-stone-400">Realm Bonus</div>
                    <div className="font-mono-tabular font-bold text-amber-300 mt-0.5">
                      +{hud.stageBonus}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-400">Foes Bested</div>
                    <div className="font-mono-tabular font-bold text-stone-100 mt-0.5">
                      {hud.defeatedEnemies}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-400">Total Score</div>
                    <div className="font-mono-tabular font-bold text-emerald-400 mt-0.5">
                      {hud.score}
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleNextStage}
                    className="px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={handleRestartStage}
                    className="px-4 py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-300 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Replay Realm
                  </button>
                  <button
                    type="button"
                    onClick={handleReturnTitle}
                    className="px-4 py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Title Menu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* GAME OVER OVERLAY */}
          {hud.gameState === 'GAME_OVER' && (
            <div className="absolute inset-0 bg-stone-950/88 backdrop-blur-xs flex items-center justify-center p-6">
              <div className="w-full max-w-md bg-stone-900 border border-red-900/60 rounded-xl p-6 text-center shadow-xl">
                <h2 className="font-display text-3xl font-bold text-red-400">Journey Ended</h2>
                <p className="mt-2 text-sm text-stone-300">
                  Shadow overtook the Fellowship in {hud.worldName}.
                </p>
                <div className="mt-5 flex justify-center gap-8 py-3 border-y border-stone-800 text-sm">
                  <div>
                    <div className="text-xs text-stone-400">Final Score</div>
                    <div className="font-mono-tabular font-bold text-amber-300 mt-0.5">
                      {hud.score}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-400">High Score</div>
                    <div className="font-mono-tabular font-bold text-stone-100 mt-0.5">
                      {hud.highScore}
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleStart(hud.stageIndex)}
                    className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-sm transition-colors cursor-pointer"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={handleReturnTitle}
                    className="px-4 py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-sm transition-colors cursor-pointer"
                  >
                    Title Menu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* VICTORY OVERLAY */}
          {hud.gameState === 'VICTORY' && (
            <div className="absolute inset-0 bg-stone-950/88 backdrop-blur-xs flex items-center justify-center p-6">
              <div className="w-full max-w-md bg-stone-900 border border-amber-500/50 rounded-xl p-6 text-center shadow-xl">
                <div className="mx-auto w-11 h-11 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-300">
                  <Trophy className="w-6 h-6" />
                </div>
                <h2 className="mt-3 font-display text-3xl font-bold text-amber-300">
                  Middle-earth Saved
                </h2>
                <p className="mt-2 text-sm text-stone-300">
                  Every realm boss fell before the Fellowship and the One Ring is unmade at Mount Doom.
                </p>
                <div className="mt-2.5 flex items-center justify-center gap-2 text-xs font-medium">
                  <span className={`font-bold font-mono-tabular ${RANK_COLOR[hud.stageRank]}`}>
                    Mount Doom Rank {hud.stageRank}
                  </span>
                  {hud.noDamageStage && (
                    <>
                      <span aria-hidden="true" className="text-stone-600">·</span>
                      <span className="text-emerald-300">Unscathed +1500</span>
                    </>
                  )}
                  {hud.isNewStageRecord && (
                    <>
                      <span aria-hidden="true" className="text-stone-600">·</span>
                      <span className="text-amber-300">New Record</span>
                    </>
                  )}
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3 py-3 border-y border-stone-800 text-sm">
                  <div>
                    <div className="text-xs text-stone-400">Final Score</div>
                    <div className="font-mono-tabular font-bold text-amber-300 mt-0.5">
                      {hud.score}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-400">High Score</div>
                    <div className="font-mono-tabular font-bold text-emerald-400 mt-0.5">
                      {hud.highScore}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-stone-400">Foes Bested</div>
                    <div className="font-mono-tabular font-bold text-stone-100 mt-0.5">
                      {hud.defeatedEnemies}
                    </div>
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleStart(0)}
                    className="px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-sm transition-colors cursor-pointer"
                  >
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={handleReturnTitle}
                    className="px-4 py-2.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-sm transition-colors cursor-pointer"
                  >
                    Title Menu
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* FIELD GUIDE MODAL OVERLAY */}
          {guideOpen && (
            <div className="absolute inset-0 z-20 bg-stone-950/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
              <div className="w-full max-w-2xl max-h-full overflow-y-auto bg-stone-900 border border-amber-500/40 rounded-xl p-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-amber-300">
                      Fellowship Field Guide
                    </h2>
                    <p className="text-xs text-stone-400">
                      Relics, secret pipes, and realm bosses across Middle-earth
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGuideOpen(false)}
                    aria-label="Close Field Guide"
                    className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-300">
                  <div className="space-y-2 bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                    <div className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                      Relics &amp; Power-Ups
                    </div>
                    <p><strong className="text-stone-100">Staff of the White:</strong> Fires piercing lightning bolts that shatter rocks and unlocks slow-fall hover while holding Jump.</p>
                    <p><strong className="text-stone-100">Horn of Gondor:</strong> Unleashes a sonic blast clearing projectiles, stunning foes, and granting +18% rally speed &amp; jump.</p>
                    <p><strong className="text-stone-100">Kingsfoil (Athelas):</strong> Grants up to 4 protective ward shields that absorb hits before losing your current form.</p>
                    <p><strong className="text-stone-100">Feather of Gwaihir:</strong> Hold Jump to glide and press mid-air for 3–7 wing flaps.</p>
                    <p><strong className="text-stone-100">Sting Blade:</strong> Glows blue near enemies; slash &amp; parry bolts, gaining sword waves on repeat pickups.</p>
                    <p><strong className="text-stone-100">Lembas &amp; Ent-draught:</strong> Stack to grow larger, break bricks on jump or dash, and tank extra hits.</p>
                    <p><strong className="text-stone-100">Istari / Rocket / Spring / Mithril:</strong> Stack multi-shot volleys, extra air dashes/jumps, and ward hits.</p>
                    <p><strong className="text-stone-100">Phial, Magnet &amp; Star:</strong> Extend starlight invincibility, widen coin pull, and slow nearby dangers.</p>
                  </div>

                  <div className="space-y-2 bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                    <div className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                      Fellowship Heroes &amp; 6 Realms
                    </div>
                    <p><strong className="text-stone-100">Frodo · Samwise:</strong> Frodo wields Sting &amp; extends One Ring stealth (+2.5s); Sam starts with 4 lives, Shire Pan &amp; 40% longer buffs.</p>
                    <p><strong className="text-stone-100">Legolas · Gimli:</strong> Legolas leaps highest with Elven bows; Gimli hits hardest with throwing axes &amp; wide clears.</p>
                    <p><strong className="text-stone-100">Aragorn · Gandalf:</strong> Aragorn begins every realm with a Kingsfoil Ward &amp; long sword reach; Gandalf hovers gently in mid-air.</p>
                    <p><strong className="text-emerald-300">Rock Smash &amp; Pipes (▼):</strong> Jump beneath bricks or stone steps in any form to shatter them; press Down / S on ▼ pipes to enter vaults.</p>
                    <p><strong className="text-amber-200">New Foes:</strong> Warg Riders pounce fast; Bomber Orcs detonate on defeat (shattering bricks &amp; foes); Cave Trolls take 3 hits and hurl boulders.</p>
                    <p><strong className="text-stone-100">Realms 1-1 to 1-6:</strong> Shire (Lobelia) → Mirkwood (Giant Spider) → Lake-town (Master) → Moria (Balrog) → Isengard (Saruman) → Mount Doom (Sauron).</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls Bar (Compact Desktop Hint + Touch Controls on Mobile/Tablet) */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2">
          <div className="hidden md:flex items-center gap-3 text-xs text-stone-400">
            <span>{hud.worldSubtitle}</span>
            <span aria-hidden="true">·</span>
            <span>Space / Z: Jump &amp; Wall-Kick</span>
            <span aria-hidden="true">·</span>
            <span>Shift / X: Action</span>
            <span aria-hidden="true">·</span>
            <span>M: Sound</span>
          </div>

          {/* Touch / Click Arcade Pad for Mobile & Tablet */}
          <div
            className="flex md:hidden w-full items-center justify-between gap-4 pt-1"
            onContextMenu={(e) => e.preventDefault()}
          >
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Move Left"
                onPointerDown={() => setTouchKey('left', true)}
                onPointerUp={() => setTouchKey('left', false)}
                onPointerLeave={() => setTouchKey('left', false)}
                onPointerCancel={() => setTouchKey('left', false)}
                className="touch-none w-12 h-12 rounded-xl bg-stone-800 active:bg-stone-700 border border-stone-700 flex items-center justify-center text-stone-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Crouch or Enter Pipe"
                onPointerDown={() => setTouchKey('down', true)}
                onPointerUp={() => setTouchKey('down', false)}
                onPointerLeave={() => setTouchKey('down', false)}
                onPointerCancel={() => setTouchKey('down', false)}
                className="touch-none w-12 h-12 rounded-xl bg-stone-800 active:bg-stone-700 border border-stone-700 flex items-center justify-center text-stone-100"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Move Right"
                onPointerDown={() => setTouchKey('right', true)}
                onPointerUp={() => setTouchKey('right', false)}
                onPointerLeave={() => setTouchKey('right', false)}
                onPointerCancel={() => setTouchKey('right', false)}
                className="touch-none w-12 h-12 rounded-xl bg-stone-800 active:bg-stone-700 border border-stone-700 flex items-center justify-center text-stone-100"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onPointerDown={() => setTouchKey('run', true)}
                onPointerUp={() => setTouchKey('run', false)}
                onPointerLeave={() => setTouchKey('run', false)}
                onPointerCancel={() => setTouchKey('run', false)}
                className="touch-none h-12 px-4 rounded-xl bg-orange-600 active:bg-orange-500 text-white font-bold text-sm"
              >
                {hud.form === 'ROCKET'
                  ? 'Rocket'
                  : hud.form === 'BLADE'
                    ? 'Slash'
                    : hud.form === 'WIZARD_WHITE'
                      ? 'Staff'
                      : hud.form === 'ISTARI'
                        ? hud.hero === 'LEGOLAS'
                          ? 'Bow'
                          : hud.hero === 'GIMLI'
                            ? 'Axe'
                            : hud.hero === 'ARAGORN'
                              ? 'Blade'
                              : hud.hero === 'GANDALF'
                                ? 'Staff'
                                : hud.hero === 'SAM'
                                  ? 'Pan'
                                  : 'Sting'
                        : 'Action'}
              </button>
              <button
                type="button"
                onPointerDown={() => setTouchKey('jump', true)}
                onPointerUp={() => setTouchKey('jump', false)}
                onPointerLeave={() => setTouchKey('jump', false)}
                onPointerCancel={() => setTouchKey('jump', false)}
                className="touch-none h-12 px-5 rounded-xl bg-emerald-500 active:bg-emerald-400 text-stone-950 font-bold text-sm"
              >
                Jump
              </button>
            </div>
          </div>

          <div className="hidden md:block text-xs font-mono-tabular text-stone-500">
            Best: {String(hud.highScore).padStart(6, '0')}
          </div>
        </div>
      </div>
    </div>
  );
}
