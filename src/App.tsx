import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Crown,
  Eye,
  Feather,
  Flag,
  Flame,
  Gem,
  Heart,
  Leaf,
  MapPin,
  Megaphone,
  Moon,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Sun,
  Sword,
  Trash2,
  TreePine,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Wand2,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { BossHealthBar } from './components/BossHealthBar';
import { PowerUpCodex } from './components/PowerUpCodex';
import { GameEngine } from './game/engine';
import { LEVELS, VIEW_HEIGHT, VIEW_WIDTH } from './game/levels';
import {
  DEFAULT_GAME_SETTINGS,
  loadGameSettings,
  loadStageRanks,
  saveGameSettings,
} from './game/storage';
import { GameSettings, HeroId, HudSnapshot, InputState, StageRank } from './game/types';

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
  starEarendilSeconds: 0,
  armorHits: 0,
  mithrilMastery: 0,
  showRunePreview: false,
  rocketReady: false,
  eagleFlaps: 0,
  giantSeconds: 0,
  giantStacks: 0,
  phialSeconds: 0,
  hornSeconds: 0,
  shadowfaxSeconds: 0,
  athelasWard: 0,
  shieldCharges: 0,
  meleeGuard: 0,
  cloakSeconds: 0,
  palantirSeconds: 0,
  rohanSeconds: 0,
  nauglamirSeconds: 0,
  luthienSeconds: 0,
  mirrorSeconds: 0,
  beornSeconds: 0,
  radagastSeconds: 0,
  elendilSeconds: 0,
  bombadilSeconds: 0,
  ereborSeconds: 0,
  manweSeconds: 0,
  feverSeconds: 0,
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
  weather: 'CLEAR',
  weatherSeconds: 45,
};

const FORM_LABEL: Record<HudSnapshot['form'], string> = {
  HALFLING: 'Halfling',
  LEMBAS: 'Elven Cloak',
  ISTARI: 'Hero Relic',
  ROCKET: 'Firework Rocket',
  MITHRIL: 'Mithril Mail',
  EAGLE: 'Gwaihir Wings',
  BLADE: 'Sting Blade',
  WIZARD_WHITE: 'White Staff',
  BOW: 'Galadhrim Bow',
  HAMMER: 'Durin Hammer',
  SPEAR: 'Aeglos Spear',
  NARSIL: 'Narsil Flame',
  SILMARIL: 'Silmaril Jewel',
  RINGIL: 'Ringil Blade',
  BOOMERANG: 'Dwarven Hatchet',
  FROST_ORB: 'Mithrim Frost Orb',
  GROND: 'Grond Siege Mace',
};

const ISTARI_WEAPON_LABEL: Record<HeroId, string> = {
  HOBBIT: 'Sting Wave',
  SAM: 'Shire Pan',
  LEGOLAS: 'Elven Bow',
  GIMLI: 'Dwarven Axe',
  ARAGORN: 'Andúril Wave',
  GANDALF: 'Wizard Bolt',
  BOROMIR: 'Gondor Blade',
  EOWYN: 'Shieldmaiden Slash',
  MERRY: 'Barrow Blade',
  PIPPIN: 'Barrow Blade',
  GALADRIEL: 'Nenya Starlight',
  FEANOR: 'Silmaril Rays',
  FINGOLFIN: 'Ringil Cleave',
  LUTHIEN: 'Starlight Ray',
  TURIN: 'Gurthang Wave',
  EARENDIL: 'Starlight Ray',
  THORIN: 'Orcrist Hammer',
  ELROND: 'Vilya Starlight',
  GLORFINDEL: 'Asfaloth Blade',
  FARAMIR: 'Ranger Bow',
  BARD: 'Black Arrow',
  BOMBADIL: 'Golden Song',
};

const HERO_OPTIONS: Array<{ id: HeroId; name: string; perk: string }> = [
  { id: 'HOBBIT', name: 'Frodo · Hobbit', perk: '+Stealth · +Ring · -Weak Blows' },
  { id: 'SAM', name: 'Samwise', perk: '+Stealth · +4 Lives · -Slow' },
  { id: 'LEGOLAS', name: 'Legolas', perk: '+Fastest · +High Jump · -Light' },
  { id: 'GIMLI', name: 'Gimli', perk: '+Tremor Throw · +Mithril Crush · -Heavy' },
  { id: 'ARAGORN', name: 'Aragorn', perk: '+2x Strong · +Reach · -Seen Far' },
  { id: 'GANDALF', name: 'Gandalf', perk: '+Long Air Glide · -Slow Stride' },
  { id: 'BOROMIR', name: 'Boromir', perk: '+5x Missile Shield · -Armored' },
  { id: 'EOWYN', name: 'Éowyn', perk: '+Stealthy · +Strong · -0 Wards' },
  { id: 'MERRY', name: 'Merry', perk: '+Stealth · +Air-Hop · -Weak Blows' },
  { id: 'PIPPIN', name: 'Pippin', perk: '+Stealth · +Coin Luck · -Weak Blows' },
  { id: 'GALADRIEL', name: 'Galadriel', perk: '+Foes Flee* · -Giant Immune' },
  { id: 'FEANOR', name: 'Fëanor', perk: '+Sword · +2 Melee Guard · -Missiles' },
  { id: 'FINGOLFIN', name: 'Fingolfin', perk: '+Sword · +3 Melee Guard · -Missiles' },
  { id: 'LUTHIEN', name: 'Lúthien', perk: '+Shadow Veil · +Sleep & Walk' },
  { id: 'TURIN', name: 'Túrin', perk: '+6 Lives · +Action Shock · -Hordes' },
  { id: 'EARENDIL', name: 'Eärendil', perk: '+Dazzle · +Star-Hop · -Beacon' },
  { id: 'THORIN', name: 'Thorin Oakenshield', perk: '+Hammers · +2x Armor · -Heavy' },
  { id: 'ELROND', name: 'Lord Elrond', perk: '+Phial · +Kingsfoil Ward · -Slow' },
  { id: 'GLORFINDEL', name: 'Glorfindel', perk: '+Agile · +Wraithbane · -Seen Far' },
  { id: 'FARAMIR', name: 'Faramir', perk: '+Stealthy · +Ranger Bow · -Light' },
  { id: 'BARD', name: 'Bard the Bowman', perk: '+Fast Arrows · +Dragonbane · -Armored' },
  { id: 'BOMBADIL', name: 'Tom Bombadil', perk: '+Trap-Proof · +Dazzle · -Weak Blows' },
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
      {hero === 'BOROMIR' && (
        <>
          <rect x="5" y="19" width="18" height="8" fill="#7f1d1d" />
          <rect x="8" y="19" width="12" height="8" fill="#1e293b" />
          <rect x="8" y="6" width="12" height="13" fill="#78350f" />
          <rect x="9" y="9" width="10" height="10" fill="#f3c69f" />
          <rect x="8" y="8" width="12" height="2" fill="#94a3b8" />
          <rect x="11" y="11" width="2" height="2" fill="#334155" />
          <rect x="15" y="11" width="2" height="2" fill="#334155" />
          <circle cx="22" cy="18" r="4.5" fill="#94a3b8" />
          <circle cx="22" cy="18" r="2" fill="#fbbf24" />
        </>
      )}
      {hero === 'EOWYN' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#15803d" />
          <rect x="8" y="19" width="12" height="8" fill="#d97706" />
          <rect x="7" y="7" width="14" height="13" fill="#fde047" />
          <rect x="9" y="9" width="10" height="10" fill="#fce7d6" />
          <rect x="8" y="5" width="12" height="4" fill="#94a3b8" />
          <rect x="11" y="3" width="6" height="3" fill="#fbbf24" />
          <rect x="11" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="15" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="22" y="6" width="2" height="12" fill="#e2e8f0" />
        </>
      )}
      {hero === 'MERRY' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#15803d" />
          <rect x="9" y="20" width="10" height="7" fill="#d97706" />
          <rect x="8" y="6" width="12" height="6" rx="2" fill="#b45309" />
          <rect x="8" y="9" width="12" height="10" fill="#f3c69f" />
          <rect x="10" y="12" width="2" height="2" fill="#1c1917" />
          <rect x="16" y="12" width="2" height="2" fill="#1c1917" />
          <rect x="12" y="21" width="4" height="2" fill="#fbbf24" />
        </>
      )}
      {hero === 'PIPPIN' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#1c1917" />
          <rect x="9" y="20" width="10" height="7" fill="#b91c1c" />
          <rect x="8" y="6" width="12" height="6" rx="2" fill="#7c2d12" />
          <rect x="8" y="9" width="12" height="10" fill="#f6cdb0" />
          <rect x="10" y="12" width="2" height="2" fill="#1c1917" />
          <rect x="16" y="12" width="2" height="2" fill="#1c1917" />
          <polygon points="14,21 16,24 12,24" fill="#e2e8f0" />
        </>
      )}
      {hero === 'GALADRIEL' && (
        <>
          <rect x="5" y="18" width="18" height="9" fill="#f8fafc" />
          <rect x="6" y="6" width="16" height="15" fill="#fef08a" />
          <rect x="9" y="9" width="10" height="10" fill="#fef2e8" />
          <rect x="8" y="5" width="12" height="2.5" fill="#e2e8f0" />
          <rect x="13" y="3" width="2.5" height="2.5" fill="#38bdf8" />
          <rect x="11" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="15" y="12" width="2" height="2" fill="#0284c7" />
          <circle cx="23" cy="12" r="2.2" fill="#bae6fd" />
        </>
      )}
      {hero === 'FEANOR' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#991b1b" />
          <rect x="7" y="6" width="14" height="13" fill="#09090b" />
          <rect x="9" y="9" width="10" height="10" fill="#fce7d6" />
          <rect x="8" y="6" width="12" height="2" fill="#fbbf24" />
          <rect x="7" y="2" width="3" height="4" fill="#ef4444" />
          <rect x="11" y="12" width="2" height="2" fill="#ea580c" />
          <rect x="15" y="12" width="2" height="2" fill="#ea580c" />
          <polygon points="23,9 26,13 23,17 20,13" fill="#e0f2fe" />
        </>
      )}
      {hero === 'FINGOLFIN' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#1d4ed8" />
          <rect x="8" y="6" width="12" height="13" fill="#1e293b" />
          <rect x="9" y="9" width="10" height="10" fill="#fce7d6" />
          <rect x="7" y="4" width="14" height="5" fill="#cbd5e1" />
          <rect x="7" y="7" width="14" height="1.5" fill="#2563eb" />
          <rect x="6" y="1" width="3" height="4" fill="#e0f2fe" />
          <rect x="19" y="1" width="3" height="4" fill="#e0f2fe" />
          <rect x="11" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="15" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="22" y="7" width="2" height="12" fill="#93c5fd" />
        </>
      )}
      {hero === 'LUTHIEN' && (
        <>
          <rect x="5" y="19" width="18" height="8" fill="#4338ca" />
          <rect x="6" y="6" width="16" height="15" fill="#0f172a" />
          <rect x="9" y="9" width="10" height="10" fill="#fef2e8" />
          <rect x="8" y="5" width="12" height="2" fill="#c084fc" />
          <rect x="13" y="3" width="2.5" height="2.5" fill="#e0f2fe" />
          <rect x="11" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="15" y="12" width="2" height="2" fill="#0284c7" />
          <circle cx="23" cy="14" r="2.2" fill="#c084fc" />
        </>
      )}
      {hero === 'TURIN' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#18181b" />
          <rect x="9" y="9" width="10" height="10" fill="#f3c69f" />
          <rect x="7" y="5" width="14" height="6" fill="#27272a" />
          <rect x="10" y="2" width="8" height="3" fill="#fbbf24" />
          <rect x="11" y="12" width="2" height="2" fill="#334155" />
          <rect x="15" y="12" width="2" height="2" fill="#334155" />
          <rect x="22" y="6" width="2.5" height="12" fill="#18181b" />
          <rect x="20.5" y="14" width="5" height="1.5" fill="#71717a" />
        </>
      )}
      {hero === 'EARENDIL' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#e2e8f0" />
          <rect x="7" y="6" width="14" height="14" fill="#fef08a" />
          <rect x="9" y="9" width="10" height="10" fill="#fce7d6" />
          <rect x="8" y="4.5" width="12" height="2.5" fill="#e2e8f0" />
          <rect x="13" y="2" width="2.8" height="2.8" fill="#ffffff" />
          <rect x="11" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="15" y="12" width="2" height="2" fill="#0284c7" />
          <ellipse cx="23" cy="13" rx="2.5" ry="5" fill="#f8fafc" />
        </>
      )}
      {hero === 'THORIN' && (
        <>
          <rect x="5" y="19" width="18" height="8" fill="#1e293b" />
          <rect x="7" y="19" width="14" height="8" fill="#1d4ed8" />
          <rect x="8" y="6" width="12" height="13" fill="#09090b" />
          <rect x="9" y="9" width="10" height="9" fill="#f3c69f" />
          <rect x="8" y="4" width="12" height="3.5" fill="#fbbf24" />
          <rect x="13" y="3" width="2.5" height="2" fill="#e0f2fe" />
          <rect x="7" y="15" width="14" height="11" fill="#334155" />
          <rect x="10" y="16" width="8" height="7" fill="#64748b" />
          <rect x="10.5" y="11" width="2" height="2" fill="#1c1917" />
          <rect x="15.5" y="11" width="2" height="2" fill="#1c1917" />
          <rect x="22" y="6" width="2" height="12" fill="#7dd3fc" />
        </>
      )}
      {hero === 'ELROND' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#4338ca" />
          <rect x="7" y="6" width="14" height="14" fill="#334155" />
          <rect x="9" y="9" width="10" height="10" fill="#fce7d6" />
          <rect x="8" y="5" width="12" height="2.5" fill="#cbd5e1" />
          <rect x="13" y="3" width="2.5" height="2.5" fill="#38bdf8" />
          <rect x="11" y="12" width="2" height="2" fill="#38bdf8" />
          <rect x="15" y="12" width="2" height="2" fill="#38bdf8" />
          <circle cx="23" cy="14" r="2.2" fill="#38bdf8" />
        </>
      )}
      {hero === 'GLORFINDEL' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#cbd5e1" />
          <rect x="8" y="20" width="12" height="7" fill="#f59e0b" />
          <rect x="6" y="6" width="16" height="15" fill="#fde047" />
          <rect x="9" y="9" width="10" height="10" fill="#fce7d6" />
          <rect x="8" y="5" width="12" height="2.5" fill="#fbbf24" />
          <rect x="11" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="15" y="12" width="2" height="2" fill="#0284c7" />
          <rect x="22" y="5" width="2" height="13" fill="#fef08a" />
        </>
      )}
      {hero === 'FARAMIR' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#14532d" />
          <rect x="8" y="20" width="12" height="7" fill="#3f6212" />
          <rect x="7" y="6" width="14" height="13" fill="#3f2e21" />
          <rect x="9" y="9" width="10" height="10" fill="#f3c69f" />
          <rect x="10" y="15" width="8" height="3" fill="#57534e" />
          <rect x="11" y="11.5" width="2" height="2" fill="#334155" />
          <rect x="15" y="11.5" width="2" height="2" fill="#334155" />
          <rect x="22" y="5" width="2.5" height="12" fill="#78350f" />
        </>
      )}
      {hero === 'BARD' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#0f172a" />
          <rect x="8" y="20" width="12" height="7" fill="#1e3a8a" />
          <rect x="7" y="6" width="14" height="13" fill="#1e293b" />
          <rect x="9" y="9" width="10" height="10" fill="#f3c69f" />
          <rect x="11" y="12" width="2" height="2" fill="#334155" />
          <rect x="15" y="12" width="2" height="2" fill="#334155" />
          <rect x="22" y="4" width="2" height="14" fill="#09090b" />
          <polygon points="21,5 23,1 25,5" fill="#38bdf8" />
        </>
      )}
      {hero === 'BOMBADIL' && (
        <>
          <rect x="6" y="19" width="16" height="8" fill="#2563eb" />
          <ellipse cx="14" cy="10" rx="10" ry="2.5" fill="#ca8a04" />
          <polygon points="8,9 20,9 17,3 11,3" fill="#a16207" />
          <rect x="18" y="2" width="3" height="6" fill="#38bdf8" />
          <rect x="9" y="11" width="10" height="8" fill="#f6cdb0" />
          <rect x="8" y="16" width="12" height="10" fill="#78350f" />
          <rect x="11" y="12.5" width="2" height="2" fill="#0284c7" />
          <rect x="15" y="12.5" width="2" height="2" fill="#0284c7" />
        </>
      )}
    </svg>
  );
}

const REALM_CLEAR_META: Record<number, { banner: string; deed: string }> = {
  0: { banner: 'Brandywine Crossed', deed: 'Departed the Shire aboard the Bucklebury Ferry.' },
  1: { banner: 'Necromancer Banished', deed: 'Cast down the Sorcerer of Dol Guldur and escaped down the Forest River.' },
  2: { banner: 'Smaug Struck Down', deed: 'Loosed the Black Arrow from Bard’s Wind-Lance.' },
  3: { banner: 'Out of Khazad-dûm', deed: 'Sounded the East-gate Horn into Dimrill Dale.' },
  4: { banner: 'Orthanc Reclaimed', deed: 'Claimed the Palantír as Fangorn awakens.' },
  5: { banner: 'Shards Reforged', deed: 'Renewed the Flame of the West in the Hall of Fire.' },
  6: { banner: 'Ents Awash', deed: 'Rallied Treebeard and the Shepherd host at Derndingle.' },
  7: { banner: 'Beacons Lit', deed: 'Fired the Golden Beacon above the Plains of Rohan.' },
  8: { banner: 'Hornburg Held', deed: 'Sounded the Great Horn of Helm Hammerhand at dawn.' },
  9: { banner: 'White City Saved', deed: 'Reclaimed the Court of the Fountain and the White Tree.' },
  10: { banner: 'Watchtower Broken', deed: 'Smote the Witch-king above the abyss of Cirith Ungol.' },
  11: { banner: 'Ring Unmade', deed: 'Cast the One Ring into the Cracks of Mount Doom — great realms await.' },
  12: { banner: 'Watchtower of Amon Sûl', deed: 'Kindled the beacon fire atop Weathertop against the Wights.' },
  13: { banner: 'Mirror of Galadriel', deed: 'Walked beneath the golden mallorn canopy of Lothlórien.' },
  14: { banner: 'Heart of the Mountain', deed: 'Reclaimed the Arkenstone atop the Lonely Mountain throne.' },
  15: { banner: 'Before the Black Gate', deed: 'Rallied the host of the West at the Morannon against Mordor’s Olog-hai.' },
  16: { banner: 'Girdle of Melian', deed: 'Entered the starlit Thousand Caves of Menegroth unharmed.' },
  17: { banner: 'Square of the Fountain', deed: 'Vanquished Gothmog, Lord of Balrogs, at the Fall of Gondolin.' },
  18: { banner: 'Field of Sudden Flame', deed: 'Outdueled Glaurung the Golden across burning Ard-galen.' },
  19: { banner: 'Silmarils Hallowed', deed: 'Struck down Morgoth Bauglir beneath Thangorodrim and reclaimed the Crown.' },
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
  const [selectedStage, setSelectedStage] = useState<number | null>(null);
  const [selectedHero, setSelectedHero] = useState<HeroId | null>(null);
  const [titleImgError, setTitleImgError] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmResetRecords, setConfirmResetRecords] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'hero' | 'realm' | null>(null);
  const dropdownContainerRef = useRef<HTMLDivElement | null>(null);
  const pausedByModalRef = useRef(false);
  const [settings, setSettings] = useState<GameSettings>(loadGameSettings);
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
    setSettings(engine.getSettings());
    engine.startLoop();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!openDropdown) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [openDropdown]);

  const handleStart = useCallback(
    (stageIdx: number | null = selectedStage, hero: HeroId | null = selectedHero) => {
      if (hero === null) {
        setOpenDropdown('hero');
        return;
      }
      if (stageIdx === null) {
        setOpenDropdown('realm');
        return;
      }
      setOpenDropdown(null);
      setSettingsOpen(false);
      setGuideOpen(false);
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
    setOpenDropdown(null);
    setGuideOpen(false);
    setSettingsOpen(false);
    pausedByModalRef.current = false;
    engineRef.current?.returnToTitle();
  }, []);

  const resumeIfPausedByModal = useCallback(() => {
    if (pausedByModalRef.current && engineRef.current?.getState() === 'PAUSED') {
      pausedByModalRef.current = false;
      engineRef.current.togglePause();
    } else {
      pausedByModalRef.current = false;
    }
  }, []);

  const handleCloseGuide = useCallback(() => {
    setGuideOpen(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleCloseSettings = useCallback(() => {
    setSettingsOpen(false);
    setConfirmResetRecords(false);
    resumeIfPausedByModal();
  }, [resumeIfPausedByModal]);

  const handleToggleGuide = useCallback(() => {
    setOpenDropdown(null);
    setSettingsOpen(false);
    setGuideOpen((prev) => {
      const next = !prev;
      if (next && engineRef.current?.getState() === 'PLAYING') {
        pausedByModalRef.current = true;
        engineRef.current.togglePause();
      } else if (!next) {
        resumeIfPausedByModal();
      }
      return next;
    });
  }, [resumeIfPausedByModal]);

  const handleToggleSettings = useCallback(() => {
    setOpenDropdown(null);
    setGuideOpen(false);
    setConfirmResetRecords(false);
    setSettingsOpen((prev) => {
      const next = !prev;
      if (next && engineRef.current?.getState() === 'PLAYING') {
        pausedByModalRef.current = true;
        engineRef.current.togglePause();
      } else if (!next) {
        resumeIfPausedByModal();
      }
      return next;
    });
  }, [resumeIfPausedByModal]);

  const handleUpdateSetting = useCallback((partial: Partial<GameSettings>) => {
    if (engineRef.current) {
      const next = engineRef.current.updateSettings(partial);
      setSettings(next);
    } else {
      setSettings((prev) => {
        const next = { ...DEFAULT_GAME_SETTINGS, ...prev, ...partial };
        saveGameSettings(next);
        return next;
      });
    }
  }, []);

  const handleResetStageRecords = useCallback(() => {
    engineRef.current?.resetStageRecords();
    setStageRanks({});
    setClearedStages([]);
    try {
      localStorage.removeItem(CLEARED_STAGES_KEY);
    } catch {
      // ignore storage failure
    }
    setConfirmResetRecords(false);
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
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const engine = engineRef.current;
      if (!engine) return;

      if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        if (openDropdown) {
          setOpenDropdown(null);
          return;
        }
        if (settingsOpen) {
          handleCloseSettings();
          return;
        }
        if (guideOpen) {
          handleCloseGuide();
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

      if (e.code === 'KeyR') {
        const st = engine.getState();
        if (st === 'PLAYING' || st === 'PAUSED') {
          e.preventDefault();
          handleCloseSettings();
          handleCloseGuide();
          engine.restartCurrentStage();
          return;
        }
        if (st === 'GAME_OVER' || st === 'VICTORY') {
          e.preventDefault();
          engine.startNewGame(st === 'VICTORY' ? 0 : hud.stageIndex, selectedHero ?? hud.hero);
          return;
        }
      }

      if (e.code === 'Enter') {
        if (settingsOpen || guideOpen || openDropdown) return;
        const st = engine.getState();
        if (st === 'TITLE_MENU') {
          if (selectedHero === null) {
            e.preventDefault();
            setOpenDropdown('hero');
            return;
          }
          if (selectedStage === null) {
            e.preventDefault();
            setOpenDropdown('realm');
            return;
          }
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
          engine.startNewGame(0, selectedHero ?? hud.hero);
          return;
        }
      }

      if (openDropdown) return;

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
  }, [
    selectedStage,
    selectedHero,
    hud.hero,
    hud.stageIndex,
    guideOpen,
    settingsOpen,
    openDropdown,
    handleCloseGuide,
    handleCloseSettings,
  ]);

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

            <div className="hidden sm:flex items-center gap-2 bg-stone-950/60 px-3 py-1.5 rounded-lg border border-stone-800">
              <span className="text-sm">
                {hud.weather === 'SNOW' ? '❄️' : hud.weather === 'RAIN' ? '🌧️' : hud.weather === 'ASH_STORM' ? '🌋' : hud.weather === 'MIST' ? '🌫️' : '☀️'}
              </span>
              <div className="text-[11px]">
                <div className="font-semibold text-stone-200 capitalize">{hud.weather.toLowerCase().replace('_', ' ')}</div>
                <div className="text-stone-400 font-mono">Shift {hud.weatherSeconds}s</div>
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
                  hud.hero === 'HOBBIT' ||
                  hud.hero === 'ARAGORN' ||
                  hud.hero === 'GIMLI' ||
                  hud.hero === 'BOROMIR' ||
                  hud.hero === 'EOWYN' ||
                  hud.hero === 'MERRY' ||
                  hud.hero === 'PIPPIN' ||
                  hud.hero === 'FINGOLFIN' ||
                  hud.hero === 'TURIN' ||
                  hud.hero === 'THORIN' ||
                  hud.hero === 'GLORFINDEL' ? (
                    <Sword className="w-4 h-4 text-sky-300" />
                  ) : hud.hero === 'GANDALF' ||
                    hud.hero === 'GALADRIEL' ||
                    hud.hero === 'FEANOR' ||
                    hud.hero === 'LUTHIEN' ||
                    hud.hero === 'EARENDIL' ||
                    hud.hero === 'ELROND' ||
                    hud.hero === 'BOMBADIL' ? (
                    <Wand2 className="w-4 h-4 text-amber-200" />
                  ) : hud.hero === 'LEGOLAS' ||
                    hud.hero === 'FARAMIR' ||
                    hud.hero === 'BARD' ? (
                    <Feather className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <Flame className="w-4 h-4 text-amber-300" />
                  )
                ) : hud.form === 'WIZARD_WHITE' ? (
                  <Wand2 className="w-4 h-4 text-amber-100" />
                ) : hud.form === 'SILMARIL' ? (
                  <Gem className="w-4 h-4 text-sky-200" />
                ) : hud.form === 'RINGIL' ? (
                  <Sword className="w-4 h-4 text-sky-300" />
                ) : hud.form === 'ROCKET' ? (
                  <Rocket className="w-4 h-4 text-red-400" />
                ) : hud.form === 'BOOMERANG' ? (
                  <Sword className="w-4 h-4 text-amber-300" />
                ) : hud.form === 'FROST_ORB' ? (
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                ) : hud.form === 'GROND' ? (
                  <Flame className="w-4 h-4 text-orange-400" />
                ) : hud.form === 'EAGLE' ? (
                  <Feather className="w-4 h-4 text-amber-200" />
                ) : hud.form === 'BLADE' || hud.form === 'NARSIL' ? (
                  <Sword className="w-4 h-4 text-amber-200" />
                ) : hud.form === 'SPEAR' ? (
                  <Sparkles className="w-4 h-4 text-sky-300" />
                ) : hud.form === 'BOW' ? (
                  <Feather className="w-4 h-4 text-amber-300" />
                ) : hud.form === 'HAMMER' ? (
                  <Shield className="w-4 h-4 text-amber-400" />
                ) : hud.form === 'MITHRIL' ? (
                  <Shield className="w-4 h-4 text-sky-400" />
                ) : (
                  <Shield className="w-4 h-4 text-emerald-400" />
                )}
                <span className="whitespace-nowrap">
                  {hud.form === 'ISTARI' ? ISTARI_WEAPON_LABEL[hud.hero] : FORM_LABEL[hud.form]}
                  {hud.form === 'ISTARI' ||
                  hud.form === 'BLADE' ||
                  hud.form === 'WIZARD_WHITE' ||
                  hud.form === 'BOW' ||
                  hud.form === 'HAMMER' ||
                  hud.form === 'SPEAR' ||
                  hud.form === 'NARSIL' ||
                  hud.form === 'SILMARIL' ||
                  hud.form === 'RINGIL' ||
                  hud.form === 'BOOMERANG' ||
                  hud.form === 'FROST_ORB' ||
                  hud.form === 'GROND'
                    ? hud.formTier > 1
                      ? ` ${hud.formTier === 2 ? 'II' : hud.formTier === 3 ? 'III' : 'IV'}`
                      : ''
                    : hud.form === 'ROCKET'
                      ? hud.formTier > 1
                        ? ` Mk ${hud.formTier === 2 ? 'II' : 'III'}`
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
                      : hud.form === 'MITHRIL' && (hud.armorHits > 0 || hud.mithrilMastery > 0)
                        ? ` · Ward +${hud.armorHits}${hud.mithrilMastery > 0 ? ` · Forge +${hud.mithrilMastery}` : ''}`
                        : ''}
                </span>
              </div>

              {hud.feverSeconds > 0 && (
                <div className="flex items-center gap-1 text-amber-300 font-bold whitespace-nowrap font-mono-tabular">
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                  <span>Fever 2x {hud.feverSeconds}s</span>
                </div>
              )}

              {hud.mirrorSeconds > 0 && (
                <div className="flex items-center gap-1 text-sky-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Shield className="w-3.5 h-3.5 text-sky-300" />
                  <span>Mirror {hud.mirrorSeconds}s</span>
                </div>
              )}

              {hud.beornSeconds > 0 && (
                <div className="flex items-center gap-1 text-amber-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Zap className="w-3.5 h-3.5 text-orange-400" />
                  <span>Beorn {hud.beornSeconds}s</span>
                </div>
              )}

              {hud.radagastSeconds > 0 && (
                <div className="flex items-center gap-1 text-sky-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Feather className="w-3.5 h-3.5 text-sky-300" />
                  <span>Flock {hud.radagastSeconds}s</span>
                </div>
              )}

              {hud.elendilSeconds > 0 && (
                <div className="flex items-center gap-1 text-sky-100 font-semibold whitespace-nowrap font-mono-tabular">
                  <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                  <span>Elendil {hud.elendilSeconds}s</span>
                </div>
              )}

              {hud.bombadilSeconds > 0 && (
                <div className="flex items-center gap-1 text-yellow-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Sun className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Song {hud.bombadilSeconds}s</span>
                </div>
              )}

              {hud.ereborSeconds > 0 && (
                <div className="flex items-center gap-1 text-amber-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  <span>Erebor 2x {hud.ereborSeconds}s</span>
                </div>
              )}

              {hud.manweSeconds > 0 && (
                <div className="flex items-center gap-1 text-cyan-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Wind className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Gale {hud.manweSeconds}s</span>
                </div>
              )}

              {hud.nauglamirSeconds > 0 && (
                <div className="flex items-center gap-1 text-amber-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Crown className="w-3.5 h-3.5 text-amber-300" />
                  <span>Nauglamír {hud.nauglamirSeconds}s</span>
                </div>
              )}

              {hud.luthienSeconds > 0 && (
                <div className="flex items-center gap-1 text-purple-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Moon className="w-3.5 h-3.5 text-purple-300" />
                  <span>Lúthien {hud.luthienSeconds}s</span>
                </div>
              )}

              {hud.shieldCharges > 0 && (
                <div className="flex items-center gap-1 text-amber-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Shield className="w-3.5 h-3.5 text-amber-300" />
                  <span>Shield x{hud.shieldCharges}</span>
                </div>
              )}

              {hud.meleeGuard > 0 && (
                <div className="flex items-center gap-1 text-sky-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Sword className="w-3.5 h-3.5 text-sky-300" />
                  <span>Guard x{hud.meleeGuard}</span>
                </div>
              )}

              {hud.athelasWard > 0 && (
                <div className="flex items-center gap-1 text-emerald-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Leaf className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Kingsfoil x{hud.athelasWard}</span>
                </div>
              )}

              {hud.cloakSeconds > 0 && (
                <div className="flex items-center gap-1 text-emerald-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Wind className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Cloak {hud.cloakSeconds}s</span>
                </div>
              )}

              {hud.rohanSeconds > 0 && (
                <div className="flex items-center gap-1 text-lime-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Flag className="w-3.5 h-3.5 text-amber-300" />
                  <span>Rohan {hud.rohanSeconds}s</span>
                </div>
              )}

              {hud.palantirSeconds > 0 && (
                <div className="flex items-center gap-1 text-indigo-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Eye className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Orb {hud.palantirSeconds}s</span>
                </div>
              )}

              {hud.hornSeconds > 0 && (
                <div className="flex items-center gap-1 text-amber-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Megaphone className="w-3.5 h-3.5 text-amber-400" />
                  <span>Horn {hud.hornSeconds}s</span>
                </div>
              )}

              {hud.shadowfaxSeconds > 0 && (
                <div className="flex items-center gap-1 text-sky-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Zap className="w-3.5 h-3.5 text-sky-300" />
                  <span>Swift {hud.shadowfaxSeconds}s</span>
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

              {hud.starEarendilSeconds > 0 && (
                <div className="flex items-center gap-1 text-yellow-200 font-semibold whitespace-nowrap font-mono-tabular">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                  <span>Evenstar {hud.starEarendilSeconds}s</span>
                </div>
              )}

              {hud.hasRing && (
                <div className="flex items-center gap-1 text-amber-300 font-semibold whitespace-nowrap font-mono-tabular">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Star {hud.ringSeconds}s</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleSettings}
                aria-label="Settings"
                title="Settings & Rune Preview"
                className="px-2.5 py-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
              >
                <Settings className="w-4 h-4 text-sky-300" />
                <span className="hidden sm:inline">Settings</span>
              </button>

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
              {hud.form === 'ISTARI' ? ISTARI_WEAPON_LABEL[hud.hero] : FORM_LABEL[hud.form]}
              {hud.form === 'ISTARI' ||
              hud.form === 'BLADE' ||
              hud.form === 'WIZARD_WHITE' ||
              hud.form === 'BOW' ||
              hud.form === 'HAMMER' ||
              hud.form === 'SPEAR' ||
              hud.form === 'NARSIL' ||
              hud.form === 'SILMARIL' ||
              hud.form === 'RINGIL' ||
              hud.form === 'BOOMERANG' ||
              hud.form === 'FROST_ORB' ||
              hud.form === 'GROND'
                ? hud.formTier > 1
                  ? ` ${hud.formTier === 2 ? 'II' : hud.formTier === 3 ? 'III' : 'IV'}`
                  : ''
                : hud.form === 'ROCKET'
                  ? hud.formTier > 1
                    ? ` Mk ${hud.formTier === 2 ? 'II' : 'III'}`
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
                  : hud.form === 'MITHRIL' && (hud.armorHits > 0 || hud.mithrilMastery > 0)
                    ? ` · Ward +${hud.armorHits}${hud.mithrilMastery > 0 ? ` · Forge +${hud.mithrilMastery}` : ''}`
                    : ''}
            </span>
            <div className="flex items-center gap-3 font-mono-tabular font-semibold">
              {hud.feverSeconds > 0 && <span className="text-amber-300">Fever 2x {hud.feverSeconds}s</span>}
              {hud.mirrorSeconds > 0 && <span className="text-sky-200">Mirror {hud.mirrorSeconds}s</span>}
              {hud.beornSeconds > 0 && <span className="text-amber-300">Beorn {hud.beornSeconds}s</span>}
              {hud.radagastSeconds > 0 && <span className="text-sky-200">Flock {hud.radagastSeconds}s</span>}
              {hud.elendilSeconds > 0 && <span className="text-sky-100">Elendil {hud.elendilSeconds}s</span>}
              {hud.bombadilSeconds > 0 && <span className="text-yellow-200">Song {hud.bombadilSeconds}s</span>}
              {hud.ereborSeconds > 0 && <span className="text-amber-300">Erebor {hud.ereborSeconds}s</span>}
              {hud.manweSeconds > 0 && <span className="text-cyan-200">Gale {hud.manweSeconds}s</span>}
              {hud.nauglamirSeconds > 0 && (
                <span className="text-amber-200">Nauglamír {hud.nauglamirSeconds}s</span>
              )}
              {hud.luthienSeconds > 0 && <span className="text-purple-200">Lúthien {hud.luthienSeconds}s</span>}
              {hud.shieldCharges > 0 && (
                <span className="text-amber-200">Shield x{hud.shieldCharges}</span>
              )}
              {hud.meleeGuard > 0 && (
                <span className="text-sky-200">Guard x{hud.meleeGuard}</span>
              )}
              {hud.athelasWard > 0 && (
                <span className="text-emerald-300">Kingsfoil x{hud.athelasWard}</span>
              )}
              {hud.cloakSeconds > 0 && <span className="text-emerald-200">Cloak {hud.cloakSeconds}s</span>}
              {hud.rohanSeconds > 0 && <span className="text-lime-200">Rohan {hud.rohanSeconds}s</span>}
              {hud.palantirSeconds > 0 && <span className="text-indigo-300">Orb {hud.palantirSeconds}s</span>}
              {hud.hornSeconds > 0 && <span className="text-amber-200">Horn {hud.hornSeconds}s</span>}
              {hud.shadowfaxSeconds > 0 && (
                <span className="text-sky-200">Swift {hud.shadowfaxSeconds}s</span>
              )}
              {hud.giantSeconds > 0 && (
                <span className="text-lime-300">
                  Ent{hud.giantStacks > 1 ? ` x${hud.giantStacks}` : ''} {hud.giantSeconds}s
                </span>
              )}
              {hud.phialSeconds > 0 && <span className="text-sky-200">Phial {hud.phialSeconds}s</span>}
              {hud.starEarendilSeconds > 0 && (
                <span className="text-yellow-200">Evenstar {hud.starEarendilSeconds}s</span>
              )}
              {hud.hasRing && <span className="text-amber-300">Star {hud.ringSeconds}s</span>}
              <span className="text-stone-400">T:{String(hud.timeLeft).padStart(3, '0')}</span>
            </div>
          </div>
        )}

        {/* Main Arcade Viewport */}
        <div
          className={`relative w-full bg-stone-900 rounded-xl border border-stone-800 shadow-2xl ${
            hud.gameState === 'TITLE_MENU' ? 'min-h-[540px]' : 'aspect-[5/3] overflow-hidden'
          }`}
        >
          <canvas
            ref={canvasRef}
            width={VIEW_WIDTH}
            height={VIEW_HEIGHT}
            role="img"
            aria-label="Game viewport"
            className={`w-full block pixel-canvas ${
              hud.gameState === 'TITLE_MENU'
                ? 'absolute top-0 left-0 aspect-[5/3] pointer-events-none'
                : 'h-full'
            }`}
          />

          {hud.gameState === 'PLAYING' && hud.activeBoss && !guideOpen && !settingsOpen && (
            <BossHealthBar boss={hud.activeBoss} />
          )}

          {hud.gameState === 'PLAYING' && !guideOpen && !settingsOpen && (
            <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-col gap-2">
              <div className="bg-stone-950/85 backdrop-blur-xs border border-stone-700/80 rounded-xl px-3 py-2 shadow-lg flex items-center gap-4">
                <div>
                  <div className="text-[10px] font-semibold text-stone-400 tracking-wider">SCORE</div>
                  <div className="font-mono-tabular text-sm sm:text-base font-extrabold text-amber-300">
                    {String(hud.score).padStart(6, '0')}
                  </div>
                </div>
                <div className="border-l border-stone-800 pl-3">
                  <div className="text-[10px] font-semibold text-stone-400 tracking-wider">MITHRIL</div>
                  <div className="font-mono-tabular text-sm sm:text-base font-extrabold text-sky-300 flex items-baseline gap-1.5">
                    <span>{String(hud.coins).padStart(2, '0')}</span>
                    {hud.form === 'MITHRIL' && hud.mithrilMastery > 0 && (
                      <span className="text-[11px] font-bold text-cyan-300">
                        +{hud.mithrilMastery}
                      </span>
                    )}
                  </div>
                </div>
                <div className="border-l border-stone-800 pl-3">
                  <div className="text-[10px] font-semibold text-stone-400 tracking-wider">LIVES</div>
                  <div className="font-mono-tabular text-sm sm:text-base font-extrabold text-red-400 flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 fill-red-400" />
                    {hud.lives}
                  </div>
                </div>
              </div>

              {hud.comboCount >= 2 && (
                <div className="bg-stone-950/85 backdrop-blur-xs border border-stone-700/80 rounded-lg px-3 py-1.5 min-w-[118px]">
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
            </div>
          )}

          {/* TITLE MENU OVERLAY */}
          {hud.gameState === 'TITLE_MENU' && (() => {
            const activeHeroOption =
              selectedHero !== null
                ? HERO_OPTIONS.find((h) => h.id === selectedHero) ?? null
                : null;
            const activeRealm =
              selectedStage !== null ? LEVELS[selectedStage] ?? null : null;
            const activeRealmRank =
              selectedStage !== null ? stageRanks[selectedStage] : undefined;
            const activeRealmCleared =
              selectedStage !== null ? clearedStages.includes(selectedStage) : false;
            const canStart = activeHeroOption !== null && activeRealm !== null;
            return (
              <div className="relative z-10 bg-stone-950 min-h-[540px] rounded-xl">
                {/* Fixed professional background covering the full home screen height */}
                <div
                  className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl select-none"
                  aria-hidden="true"
                >
                  {!titleImgError ? (
                    <img
                      src="/src/assets/images/title_shire_quest_1796018713911.jpg"
                      alt="Middle-earth landscape from The Shire to Mount Doom"
                      referrerPolicy="no-referrer"
                      onError={() => setTitleImgError(true)}
                      className="w-full h-full object-cover object-top filter brightness-[0.72] contrast-[1.05]"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-emerald-950 via-stone-900 to-orange-950" />
                  )}
                  <div className="absolute inset-0 bg-stone-950/70" />
                  <div className="absolute inset-0 bg-gradient-to-b from-stone-950/60 via-stone-950/75 to-stone-950/95" />
                </div>

                {/* Interactive menu and codex */}
                <div className="relative z-10 p-4 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between text-xs font-medium text-stone-300 shrink-0">
                    <span>Twenty Realms · Twenty-Two Heroes · 37 Relics</span>
                    <span className="font-mono-tabular">
                      High Score: {String(hud.highScore).padStart(6, '0')}
                    </span>
                  </div>

                  <div className="max-w-4xl shrink-0">
                    <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-amber-300 drop-shadow-md text-balance">
                      One Jump to Rule Them All
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-stone-200 leading-snug max-w-2xl">
                      Journey across twenty realms from the Shire, Mirkwood, Weathertop, Lothlórien,
                      Erebor, and Mount Doom into Doriath, Gondolin, Dagor Bragollach, and
                      Thangorodrim — confronting the Necromancer, Sauron, Gothmog, Glaurung, and Morgoth.
                    </p>

                    {/* Hero & Realm Dropdown Selectors */}
                    <div
                      ref={dropdownContainerRef}
                      className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                    >
                      {/* Hero Dropdown */}
                      <div className="relative">
                        <span className="block text-[11px] font-semibold text-stone-300 mb-1">
                          Hero ({HERO_OPTIONS.length})
                        </span>
                        <button
                          type="button"
                          aria-haspopup="listbox"
                          aria-expanded={openDropdown === 'hero'}
                          aria-label={
                            activeHeroOption
                              ? `Hero: ${activeHeroOption.name}`
                              : 'Choose Character'
                          }
                          onClick={() =>
                            setOpenDropdown((prev) => (prev === 'hero' ? null : 'hero'))
                          }
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 cursor-pointer ${
                            openDropdown === 'hero'
                              ? 'bg-stone-900 border border-emerald-400/70 shadow-lg'
                              : 'bg-stone-900/90 border border-stone-700 hover:border-stone-500 hover:bg-stone-800/90'
                          }`}
                        >
                          {activeHeroOption ? (
                            <>
                              <HeroPortrait hero={activeHeroOption.id} />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-bold text-emerald-300 leading-tight truncate">
                                  {activeHeroOption.name}
                                </div>
                                <div className="text-[11px] text-stone-400 leading-tight truncate">
                                  {activeHeroOption.perk}
                                </div>
                              </div>
                            </>
                          ) : (
                            <>
                              <span
                                className="w-7 h-7 shrink-0 rounded-md bg-stone-950/70 border border-stone-700/80 flex items-center justify-center text-stone-400"
                                aria-hidden="true"
                              >
                                <User className="w-4 h-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-semibold text-stone-300 leading-tight truncate">
                                  Choose character
                                </div>
                                <div className="text-[11px] text-stone-400 leading-tight truncate">
                                  {HERO_OPTIONS.length} heroes available
                                </div>
                              </div>
                            </>
                          )}
                          <ChevronDown
                            className={`w-4 h-4 text-stone-400 shrink-0 transition-transform duration-150 ${
                              openDropdown === 'hero' ? 'rotate-180 text-emerald-300' : ''
                            }`}
                          />
                        </button>

                        {openDropdown === 'hero' && (
                          <div
                            role="listbox"
                            aria-label="Choose Character"
                            className="absolute left-0 right-0 top-full mt-1.5 z-40 max-h-72 overflow-y-auto rounded-xl bg-stone-900/98 backdrop-blur-md border border-emerald-500/40 shadow-2xl p-1.5 space-y-1"
                          >
                            {HERO_OPTIONS.map((heroOpt) => {
                              const active = selectedHero === heroOpt.id;
                              return (
                                <button
                                  key={heroOpt.id}
                                  type="button"
                                  role="option"
                                  aria-selected={active}
                                  onClick={() => {
                                    setSelectedHero(heroOpt.id);
                                    setOpenDropdown(null);
                                  }}
                                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-emerald-400 cursor-pointer ${
                                    active
                                      ? 'bg-emerald-500 text-stone-950 font-semibold'
                                      : 'text-stone-200 hover:bg-stone-800'
                                  }`}
                                >
                                  <HeroPortrait hero={heroOpt.id} />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold leading-tight truncate">
                                      {heroOpt.name}
                                    </div>
                                    <div
                                      className={`text-[11px] leading-tight truncate ${
                                        active ? 'text-stone-900' : 'text-stone-400'
                                      }`}
                                    >
                                      {heroOpt.perk}
                                    </div>
                                  </div>
                                  {active && <Check className="w-4 h-4 text-stone-950 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Places / Realm Dropdown */}
                      <div className="relative">
                        <span className="block text-[11px] font-semibold text-stone-300 mb-1">
                          Place / Realm ({LEVELS.length})
                        </span>
                        <button
                          type="button"
                          aria-haspopup="listbox"
                          aria-expanded={openDropdown === 'realm'}
                          aria-label={
                            activeRealm
                              ? `Realm: ${activeRealm.code} ${activeRealm.name}`
                              : 'Choose Place'
                          }
                          onClick={() =>
                            setOpenDropdown((prev) => (prev === 'realm' ? null : 'realm'))
                          }
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer ${
                            openDropdown === 'realm'
                              ? 'bg-stone-900 border border-amber-400/70 shadow-lg'
                              : 'bg-stone-900/90 border border-stone-700 hover:border-stone-500 hover:bg-stone-800/90'
                          }`}
                        >
                          {activeRealm ? (
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-mono-tabular text-xs font-bold text-amber-300 shrink-0">
                                  {activeRealm.code}
                                </span>
                                <span className="text-xs sm:text-sm font-bold text-stone-100 leading-tight truncate">
                                  {activeRealm.name}
                                </span>
                                {activeRealmRank ? (
                                  <span
                                    className={`font-mono-tabular text-xs font-extrabold shrink-0 ${RANK_COLOR[activeRealmRank]}`}
                                  >
                                    {activeRealmRank}
                                  </span>
                                ) : activeRealmCleared ? (
                                  <Check
                                    className="w-3.5 h-3.5 text-emerald-400 shrink-0"
                                    aria-label="Cleared"
                                  />
                                ) : null}
                              </div>
                              <div className="text-[11px] text-stone-400 leading-tight truncate mt-0.5">
                                {activeRealm.subtitle}
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <span
                                className="w-7 h-7 shrink-0 rounded-md bg-stone-950/70 border border-stone-700/80 flex items-center justify-center text-stone-400"
                                aria-hidden="true"
                              >
                                <MapPin className="w-4 h-4" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-semibold text-stone-300 leading-tight truncate">
                                  Choose place
                                </div>
                                <div className="text-[11px] text-stone-400 leading-tight truncate">
                                  {LEVELS.length} realms available
                                </div>
                              </div>
                            </div>
                          )}
                          <ChevronDown
                            className={`w-4 h-4 text-stone-400 shrink-0 transition-transform duration-150 ${
                              openDropdown === 'realm' ? 'rotate-180 text-amber-300' : ''
                            }`}
                          />
                        </button>

                        {openDropdown === 'realm' && (
                          <div
                            role="listbox"
                            aria-label="Choose Realm"
                            className="absolute left-0 right-0 top-full mt-1.5 z-40 max-h-72 overflow-y-auto rounded-xl bg-stone-900/98 backdrop-blur-md border border-amber-500/40 shadow-2xl p-1.5 space-y-1"
                          >
                            {LEVELS.map((lvl, idx) => {
                              const active = selectedStage === idx;
                              const cleared = clearedStages.includes(idx);
                              const bestRank = stageRanks[idx];
                              return (
                                <button
                                  key={lvl.id}
                                  type="button"
                                  role="option"
                                  aria-selected={active}
                                  onClick={() => {
                                    setSelectedStage(idx);
                                    setOpenDropdown(null);
                                  }}
                                  className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer ${
                                    active
                                      ? 'bg-amber-500 text-stone-950 font-semibold'
                                      : 'text-stone-200 hover:bg-stone-800'
                                  }`}
                                >
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span
                                        className={`font-mono-tabular text-xs font-bold shrink-0 ${
                                          active ? 'text-stone-900' : 'text-amber-300'
                                        }`}
                                      >
                                        {lvl.code}
                                      </span>
                                      <span className="text-xs font-bold leading-tight truncate">
                                        {lvl.name}
                                      </span>
                                    </div>
                                    <div
                                      className={`text-[11px] leading-tight truncate mt-0.5 ${
                                        active ? 'text-stone-900' : 'text-stone-400'
                                      }`}
                                    >
                                      {lvl.subtitle}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {bestRank ? (
                                      <span
                                        className={`font-mono-tabular text-xs font-extrabold ${
                                          active ? 'text-stone-950' : RANK_COLOR[bestRank]
                                        }`}
                                      >
                                        {bestRank}
                                      </span>
                                    ) : cleared ? (
                                      <Check
                                        className={`w-3.5 h-3.5 ${
                                          active ? 'text-stone-950' : 'text-emerald-400'
                                        }`}
                                        aria-label="Cleared"
                                      />
                                    ) : null}
                                    {active && <Check className="w-4 h-4 text-stone-950" />}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleStart(selectedStage, selectedHero)}
                      className={`px-5 py-2 rounded-lg font-bold text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-white cursor-pointer ${
                        canStart
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-stone-950'
                          : 'bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-600'
                      }`}
                    >
                      Start Quest
                    </button>
                    <button
                      type="button"
                      onClick={handleToggleSettings}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-900/90 hover:bg-stone-800 text-stone-200 border border-stone-700 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-amber-400 cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-sky-300" />
                      <span>Settings</span>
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
                      {canStart
                        ? 'Press Enter to begin · Look for ▼ pipes to enter vaults'
                        : 'Select both character and place to begin'}
                    </span>
                  </div>
                </div>

                <PowerUpCodex />

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-stone-300 border-t border-stone-700/70 pt-2 shrink-0">
                  <span>Move: A / D or Arrows</span>
                  <span aria-hidden="true">·</span>
                  <span>Jump / Glide / Flap: Space / W / Z</span>
                  <span aria-hidden="true">·</span>
                  <span>Slash / Shoot / Rocket: Shift / X / J</span>
                  <span aria-hidden="true">·</span>
                  <span>Slam / Secret Pipe: Down / S</span>
                </div>
              </div>
            </div>
            );
          })()}

          {/* PAUSE OVERLAY */}
          {hud.gameState === 'PAUSED' && (
            <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain">
              <div className="my-auto w-full max-w-sm bg-stone-900 border border-stone-700 rounded-xl p-5 sm:p-6 text-center shadow-xl">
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
                    onClick={handleToggleSettings}
                    className="w-full py-2.5 px-4 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 font-medium text-sm transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Settings className="w-4 h-4 text-sky-300" />
                    <span>Settings</span>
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
            <div className="absolute inset-0 bg-stone-950/80 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain">
              <div className="my-auto w-full max-w-md bg-stone-900 border border-amber-500/40 rounded-xl p-5 sm:p-6 text-center shadow-xl">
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
            <div className="absolute inset-0 bg-stone-950/88 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain">
              <div className="my-auto w-full max-w-md bg-stone-900 border border-red-900/60 rounded-xl p-5 sm:p-6 text-center shadow-xl">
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
                    onClick={() => handleStart(hud.stageIndex, selectedHero ?? hud.hero)}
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
            <div className="absolute inset-0 bg-stone-950/88 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain">
              <div className="my-auto w-full max-w-md bg-stone-900 border border-amber-500/50 rounded-xl p-5 sm:p-6 text-center shadow-xl">
                <div className="mx-auto w-11 h-11 rounded-xl bg-amber-500/15 flex items-center justify-center text-amber-300">
                  <Trophy className="w-6 h-6" />
                </div>
                <h2 className="mt-3 font-display text-3xl font-bold text-amber-300">
                  The Silmarils Reclaimed
                </h2>
                <p className="mt-2 text-sm text-stone-300">
                  From the One Ring unmade at Mount Doom to Morgoth Bauglir vanquished beneath
                  Thangorodrim, light endures across every age of Middle-earth.
                </p>
                <div className="mt-2.5 flex items-center justify-center gap-2 text-xs font-medium">
                  <span className={`font-bold font-mono-tabular ${RANK_COLOR[hud.stageRank]}`}>
                    Thangorodrim Rank {hud.stageRank}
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
                    onClick={() => handleStart(0, selectedHero ?? hud.hero)}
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
            <div className="fixed inset-0 z-30 bg-stone-950/92 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
              <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-stone-900 border border-amber-500/40 rounded-xl p-5 shadow-2xl">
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
                    onClick={handleCloseGuide}
                    aria-label="Close Field Guide"
                    className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-300">
                  <div className="space-y-2 bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                    <div className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                      Relics &amp; Power-Ups (37)
                    </div>
                    <p><strong className="text-stone-100">Fever Rush (4x Combo / 10 Coins):</strong> Ignite 2x score multiplier, blistering sprint speed, and boosted leaps.</p>
                    <p><strong className="text-stone-100">Hatchet, Frost Orb &amp; Grond:</strong> Hurl returning boomerangs, freeze foes into kickable ice-cubes, or smash brick walls with triple boss damage.</p>
                    <p><strong className="text-stone-100">Mirror, Beorn, Radagast &amp; Elendil:</strong> Reflect shots, maul crowds in bear fury, summon bird guardians, or orbit twin star-comets.</p>
                    <p><strong className="text-stone-100">Bombadil, Erebor &amp; Manwë:</strong> Shrug off thorns &amp; turn bolts into coins, double gold value with fountains, and launch gale jumps.</p>
                    <p><strong className="text-stone-100">Silmaril, Ringil, Nauglamír &amp; Lúthien:</strong> Fire twin piercing rays, cleave bosses icy-cold, pull every coin &amp; star, or daze foes.</p>
                    <p><strong className="text-stone-100">Aeglos, Narsil &amp; Elven Cloak:</strong> Hurl frost spears, unleash golden waves, or air-dash cleanly past spikes and webs.</p>
                    <p><strong className="text-stone-100">Galadhrim Bow, Durin Hammer &amp; Gwaihir:</strong> Loose arrow volleys, seismic slams, and Eagle wing-flaps.</p>
                  </div>

                  <div className="space-y-2 bg-stone-950/60 border border-stone-800 rounded-lg p-3">
                    <div className="font-semibold text-amber-300 uppercase tracking-wider text-[11px]">
                      22 Heroes &amp; 20 Realms
                    </div>
                    <p><strong className="text-stone-100">Frodo · Samwise · Merry · Pippin · Tom Bombadil:</strong> Small &amp; stealthy — enemies ignore Hobbits until close, balanced by lighter direct blows. Frodo extends the One Ring; Sam starts with 4 lives; Merry has an air-hop; Pippin finds extra coins; Bombadil is immune to spikes, traps, and webs.</p>
                    <p><strong className="text-stone-100">Legolas · Gimli · Aragorn · Gandalf · Thorin:</strong> Legolas sprints fastest and leaps highest; Gimli&apos;s jump &amp; landing throw foes far (or crush in Mithril); Aragorn deals 2x strength; Gandalf hovers longer; Thorin Oakenshield wields Orcrist hammers with 2x armor wards.</p>
                    <p><strong className="text-stone-100">Boromir · Faramir · Éowyn · Bard · Elrond · Galadriel · Glorfindel:</strong> Boromir blocks up to 5 thrown weapons; Faramir pairs stealth with ranger arrows; Éowyn strikes Nazgûl &amp; bosses harder; Bard fires rapid dragonbane arrows; Elrond begins with Phial starlight &amp; Kingsfoil; Glorfindel dazzles wraiths; Galadriel scatters lesser foes in terror.</p>
                    <p><strong className="text-stone-100">Fëanor · Fingolfin · Lúthien · Túrin · Eärendil:</strong> Noldor kings wield innate blades and soak melee hits while drawing crowds; Lúthien walks through sleeping foes; Túrin holds 6 lives &amp; shockwaves against hordes; Eärendil dazzles &amp; star-hops. In Moria, Mithril coins gradually empower your Mithril Coat across every attribute.</p>
                    <p><strong className="text-stone-100">Realms 1-1 to 1-20:</strong> Shire → Mirkwood (Giant Spiders &amp; The Necromancer) → Lake-town → Moria → Mount Doom → Weathertop → Lothlórien → Erebor → Black Gate → Doriath → Gondolin → Bragollach → Thangorodrim.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS MODAL OVERLAY */}
          {settingsOpen && (
            <div className="fixed inset-0 z-30 bg-stone-950/92 backdrop-blur-xs overflow-y-auto flex items-center justify-center p-4 sm:p-6">
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Game Settings"
                className="my-auto w-full max-w-md max-h-[88vh] flex flex-col bg-stone-900 border border-sky-500/40 rounded-xl p-5 shadow-2xl overscroll-contain"
              >
                <div className="flex shrink-0 items-center justify-between border-b border-stone-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-sky-300" />
                    <div>
                      <h2 className="font-display text-lg font-bold text-amber-300">
                        Quest Settings
                      </h2>
                      <p className="text-xs text-stone-400">
                        Gameplay clarity, audio, weather, and saved progress
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCloseSettings}
                    aria-label="Close Settings"
                    className="p-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-2.5 text-sm overflow-y-auto pr-1">
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-stone-950/70 border border-stone-800 p-3">
                    <div>
                      <div className="font-semibold text-stone-100">
                        Power-Up Box Preview
                      </div>
                      <div className="text-xs text-stone-400">
                        Peek at the relic inside mystery rune blocks before bumping them
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.showRunePreview}
                      aria-label="Toggle Power-Up Box Preview"
                      onClick={() =>
                        handleUpdateSetting({ showRunePreview: !settings.showRunePreview })
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.showRunePreview
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {settings.showRunePreview ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg bg-stone-950/70 border border-stone-800 p-3">
                    <div>
                      <div className="font-semibold text-stone-100">Sound Effects</div>
                      <div className="text-xs text-stone-400">
                        Jumps, sword slashes, coins, and boss impacts
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.sfxEnabled}
                      aria-label="Toggle Sound Effects"
                      onClick={() => handleUpdateSetting({ sfxEnabled: !settings.sfxEnabled })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.sfxEnabled
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {settings.sfxEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg bg-stone-950/70 border border-stone-800 p-3">
                    <div>
                      <div className="font-semibold text-stone-100">Realm Music</div>
                      <div className="text-xs text-stone-400">
                        8-bit orchestral melodies across each region
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.musicEnabled}
                      aria-label="Toggle Realm Music"
                      onClick={() => handleUpdateSetting({ musicEnabled: !settings.musicEnabled })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.musicEnabled
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {settings.musicEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg bg-stone-950/70 border border-stone-800 p-3">
                    <div>
                      <div className="font-semibold text-stone-100">Dynamic Weather</div>
                      <div className="text-xs text-stone-400">
                        Rain, snow, ash storms, and mist effects
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.weatherEnabled}
                      aria-label="Toggle Dynamic Weather"
                      onClick={() =>
                        handleUpdateSetting({ weatherEnabled: !settings.weatherEnabled })
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.weatherEnabled
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {settings.weatherEnabled ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg bg-stone-950/70 border border-stone-800 p-3">
                    <div>
                      <div className="font-semibold text-stone-100">Screen Shake</div>
                      <div className="text-xs text-stone-400">
                        Camera tremor on slams, explosions, and boss hits
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings.screenShake}
                      aria-label="Toggle Screen Shake"
                      onClick={() => handleUpdateSetting({ screenShake: !settings.screenShake })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        settings.screenShake
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700'
                      }`}
                    >
                      {settings.screenShake ? 'On' : 'Off'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-lg bg-stone-950/70 border border-red-900/40 p-3">
                    <div>
                      <div className="font-semibold text-stone-100">Stage Ranks &amp; Clears</div>
                      <div className="text-xs text-stone-400">
                        Clear saved realm badges and rank records
                      </div>
                    </div>
                    {!confirmResetRecords ? (
                      <button
                        type="button"
                        onClick={() => setConfirmResetRecords(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-red-950 text-red-300 border border-red-900/50 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Reset</span>
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={handleResetStageRecords}
                          className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetRecords(false)}
                          className="px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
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
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setTouchKey('left', true);
                }}
                onPointerUp={() => setTouchKey('left', false)}
                onPointerCancel={() => setTouchKey('left', false)}
                onLostPointerCapture={() => setTouchKey('left', false)}
                className="touch-none w-12 h-12 rounded-xl bg-stone-800 active:bg-stone-700 border border-stone-700 flex items-center justify-center text-stone-100"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Crouch or Enter Pipe"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setTouchKey('down', true);
                }}
                onPointerUp={() => setTouchKey('down', false)}
                onPointerCancel={() => setTouchKey('down', false)}
                onLostPointerCapture={() => setTouchKey('down', false)}
                className="touch-none w-12 h-12 rounded-xl bg-stone-800 active:bg-stone-700 border border-stone-700 flex items-center justify-center text-stone-100"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Move Right"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setTouchKey('right', true);
                }}
                onPointerUp={() => setTouchKey('right', false)}
                onPointerCancel={() => setTouchKey('right', false)}
                onLostPointerCapture={() => setTouchKey('right', false)}
                className="touch-none w-12 h-12 rounded-xl bg-stone-800 active:bg-stone-700 border border-stone-700 flex items-center justify-center text-stone-100"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setTouchKey('run', true);
                }}
                onPointerUp={() => setTouchKey('run', false)}
                onPointerCancel={() => setTouchKey('run', false)}
                onLostPointerCapture={() => setTouchKey('run', false)}
                className="touch-none h-12 px-4 rounded-xl bg-orange-600 active:bg-orange-500 text-white font-bold text-sm"
              >
                {hud.form === 'ROCKET'
                  ? 'Rocket'
                  : hud.form === 'EAGLE'
                    ? 'Swoop'
                    : hud.form === 'MITHRIL'
                      ? 'Bash'
                      : hud.form === 'BLADE'
                        ? 'Slash'
                        : hud.form === 'NARSIL'
                          ? 'Narsil'
                          : hud.form === 'SILMARIL'
                            ? 'Silmaril'
                            : hud.form === 'RINGIL'
                              ? 'Ringil'
                              : hud.form === 'BOOMERANG'
                                ? 'Hatchet'
                                : hud.form === 'FROST_ORB'
                                  ? 'Frost'
                                  : hud.form === 'GROND'
                                    ? 'Grond'
                                    : hud.form === 'SPEAR'
                                      ? 'Spear'
                                      : hud.form === 'WIZARD_WHITE'
                                        ? 'Staff'
                                        : hud.form === 'BOW'
                                          ? 'Bow'
                                          : hud.form === 'HAMMER'
                                            ? 'Hammer'
                                            : hud.form === 'ISTARI'
                                              ? hud.hero === 'LEGOLAS' ||
                                                hud.hero === 'FARAMIR' ||
                                                hud.hero === 'BARD'
                                                ? 'Bow'
                                                : hud.hero === 'GIMLI'
                                                  ? 'Axe'
                                                  : hud.hero === 'THORIN'
                                                    ? 'Hammer'
                                                    : hud.hero === 'ARAGORN' ||
                                                        hud.hero === 'BOROMIR' ||
                                                        hud.hero === 'EOWYN' ||
                                                        hud.hero === 'MERRY' ||
                                                        hud.hero === 'PIPPIN' ||
                                                        hud.hero === 'FINGOLFIN' ||
                                                        hud.hero === 'TURIN' ||
                                                        hud.hero === 'GLORFINDEL'
                                                      ? 'Blade'
                                                      : hud.hero === 'GANDALF'
                                                        ? 'Staff'
                                                        : hud.hero === 'GALADRIEL' ||
                                                            hud.hero === 'FEANOR' ||
                                                            hud.hero === 'LUTHIEN' ||
                                                            hud.hero === 'EARENDIL' ||
                                                            hud.hero === 'ELROND' ||
                                                            hud.hero === 'BOMBADIL'
                                                          ? 'Light'
                                                          : hud.hero === 'SAM'
                                                            ? 'Pan'
                                                            : 'Sting'
                                              : hud.cloakSeconds > 0
                                                ? 'Dash'
                                                : hud.hornSeconds > 0
                                                  ? 'Horn'
                                                  : hud.beornSeconds > 0
                                                    ? 'Roar'
                                                    : hud.luthienSeconds > 0
                                                      ? 'Song'
                                                      : hud.palantirSeconds > 0
                                                        ? 'Pulse'
                                                        : hud.manweSeconds > 0
                                                          ? 'Gale'
                                                          : 'Strike'}
              </button>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                  setTouchKey('jump', true);
                }}
                onPointerUp={() => setTouchKey('jump', false)}
                onPointerCancel={() => setTouchKey('jump', false)}
                onLostPointerCapture={() => setTouchKey('jump', false)}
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
