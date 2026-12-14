import type { ItemKind } from '../game/types';

export function PowerUpSprite({ kind }: { kind: ItemKind }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className="w-8 h-8 shrink-0 rounded-lg bg-stone-950/90 border border-stone-700/80 p-0.5 shadow-md shadow-black/40"
      aria-hidden="true"
    >
      {kind === 'LEMBAS' && (
        <>
          {/* Mallorn-leaf wrapped golden Lembas bread */}
          <rect x="2" y="8" width="24" height="18" rx="2" fill="#15803d" />
          <rect x="5" y="4" width="18" height="18" rx="2" fill="#fbbf24" />
          <rect x="7" y="10" width="14" height="4" rx="1" fill="#d97706" />
          <rect x="2" y="16" width="24" height="4" fill="#4ade80" />
        </>
      )}

      {kind === 'FLAME_OF_ANOR' && (
        <>
          {/* Sacred Flame Flower / Hero Relic Weapon */}
          <rect x="12" y="16" width="4" height="11" rx="1" fill="#16a34a" />
          <rect x="6" y="20" width="16" height="4" rx="1" fill="#16a34a" />
          <circle cx="14" cy="10" r="9" fill="#f97316" />
          <circle cx="14" cy="10" r="5" fill="#fef08a" />
          <circle cx="14" cy="10" r="2.2" fill="#ffffff" />
        </>
      )}

      {kind === 'ONE_RING' && (
        <>
          {/* Glowing Golden One Ring */}
          <circle cx="14" cy="14" r="6" fill="#0c0a09" opacity="0.4" />
          <circle cx="14" cy="14" r="9" stroke="#fbbf24" strokeWidth="4.5" fill="none" />
          <path
            d="M 6.5 11 A 9 9 0 0 1 20 8"
            stroke="#fef08a"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}

      {kind === 'MIRUVOR_1UP' && (
        <>
          {/* Green Miruvor Elven Cordial Flask */}
          <rect x="5" y="10" width="18" height="16" rx="2.5" fill="#10b981" />
          <rect x="9" y="4" width="10" height="6" rx="1" fill="#a7f3d0" />
          <rect x="10" y="2" width="8" height="3" rx="1" fill="#fbbf24" />
          <rect x="7" y="12" width="2.5" height="12" rx="1" fill="#ecfdf5" opacity="0.65" />
          <text
            x="14"
            y="21"
            textAnchor="middle"
            fontSize="6.5"
            fontWeight="900"
            fill="#ecfdf5"
            fontFamily="monospace"
          >
            1UP
          </text>
        </>
      )}

      {kind === 'FIREWORK_ROCKET' && (
        <>
          {/* Gandalf's Dragon-Firework Rocket */}
          <polygon points="7,9 14,1 21,9" fill="#fbbf24" />
          <rect x="9" y="9" width="10" height="14" fill="#dc2626" />
          <rect x="10" y="14" width="8" height="3" fill="#e2e8f0" />
          <polygon points="10,23 18,23 14,27.5" fill="#f97316" />
          <circle cx="14" cy="24" r="2" fill="#fde047" />
        </>
      )}

      {kind === 'MITHRIL_MAIL' && (
        <>
          {/* Gleaming Silver Mithril Vest */}
          <rect x="4" y="6" width="20" height="18" rx="2" fill="#64748b" />
          <rect x="6" y="8" width="16" height="14" rx="1" fill="#e2e8f0" />
          <rect x="11" y="11" width="6" height="6" fill="#38bdf8" />
          <circle cx="14" cy="14" r="1.5" fill="#ffffff" />
        </>
      )}

      {kind === 'STAR_EARENDIL' && (
        <>
          {/* Gleaming 5-pointed Star of Eärendil */}
          <polygon
            points="14,1 17.5,9.2 26.4,10 19.9,16 21.6,24.7 14,20 6.4,24.7 8.1,16 1.6,10 10.5,9.2"
            fill="#fde047"
            stroke="#fbbf24"
            strokeWidth="0.8"
          />
          <rect x="10" y="11" width="2" height="5" rx="0.5" fill="#1c1917" />
          <rect x="16" y="11" width="2" height="5" rx="0.5" fill="#1c1917" />
        </>
      )}

      {kind === 'FEATHER_GWAIHIR' && (
        <>
          {/* Feather of Gwaihir (Great Eagle white-and-gold pinion) */}
          <rect x="12" y="6" width="3.5" height="18" rx="1" fill="#d97706" />
          <ellipse cx="15" cy="12" rx="7" ry="10" transform="rotate(18 15 12)" fill="#fef3c7" />
          <path d="M 12 12 Q 15 11 18 13" stroke="#fde047" strokeWidth="1" fill="none" />
          <rect x="13" y="3.5" width="5" height="5" rx="1" fill="#fbbf24" />
        </>
      )}

      {kind === 'STING_BLADE' && (
        <>
          {/* Sting / Andúril Elven Leaf-Blade */}
          <polygon points="14,2 19,18 9,18" fill="#7dd3fc" />
          <line x1="14" y1="4" x2="14" y2="17" stroke="#ffffff" strokeWidth="1" />
          <rect x="8" y="18" width="12" height="3" rx="0.8" fill="#fbbf24" />
          <rect x="12" y="20" width="4" height="6" rx="0.5" fill="#78350f" />
          <circle cx="14" cy="26" r="1.5" fill="#fbbf24" />
        </>
      )}

      {kind === 'ENT_DRAUGHT' && (
        <>
          {/* Fangorn Ent-draught glowing emerald goblet */}
          <rect x="8" y="22" width="12" height="4" rx="1" fill="#451a03" />
          <rect x="6" y="8" width="16" height="15" rx="2" fill="#78350f" />
          <rect x="7" y="4" width="14" height="7" rx="1" fill="#84cc16" />
          <rect x="10" y="2" width="8" height="4" rx="1" fill="#bef264" />
          <circle cx="12" cy="4.5" r="1.2" fill="#ffffff" />
          <circle cx="16" cy="4" r="1" fill="#ffffff" />
        </>
      )}

      {kind === 'PHIAL_GALADRIEL' && (
        <>
          {/* Phial of Galadriel crystalline starlight flask */}
          <polygon points="14,3 23,16 14,25 5,16" fill="#bae6fd" />
          <polygon points="14,6 20,16 14,22 8,16" fill="#e0f2fe" opacity="0.85" />
          <circle cx="14" cy="15" r="4.2" fill="#ffffff" />
          <polygon
            points="14,10 15.5,14 19.5,15 15.5,16 14,20 12.5,16 8.5,15 12.5,14"
            fill="#ffffff"
          />
        </>
      )}

      {kind === 'STAFF_WHITE' && (
        <>
          {/* Gleaming Staff of Gandalf the White */}
          <rect x="12" y="7" width="4" height="19" rx="1" fill="#f8fafc" />
          <circle cx="14" cy="7" r="6" fill="#fde047" />
          <circle cx="14" cy="7" r="4" fill="#fef08a" />
          <rect x="12" y="5" width="4" height="4" fill="#ffffff" />
        </>
      )}

      {kind === 'HORN_GONDOR' && (
        <>
          {/* Great Curved Silver-Bound Horn of Gondor */}
          <path
            d="M 5 22 Q 14 22 23 6 L 25 15 Q 16 26 5 25 Z"
            fill="#fef3c7"
            stroke="#fbbf24"
            strokeWidth="0.8"
          />
          <rect x="19" y="6" width="6" height="9" rx="1" fill="#d97706" />
          <rect x="4" y="21" width="4" height="4" rx="0.5" fill="#d97706" />
          <line x1="12" y1="21" x2="14" y2="24" stroke="#d97706" strokeWidth="1.5" />
        </>
      )}

      {kind === 'ATHELAS_HERB' && (
        <>
          {/* Fragrant Kingsfoil / Athelas Silver-Tipped Leaf Sprig */}
          <rect x="13" y="14" width="3" height="12" rx="0.5" fill="#059669" />
          <ellipse cx="9" cy="13" rx="6" ry="4" transform="rotate(-28 9 13)" fill="#34d399" />
          <ellipse cx="19" cy="13" rx="6" ry="4" transform="rotate(28 19 13)" fill="#34d399" />
          <ellipse cx="14" cy="7" rx="5" ry="6" fill="#34d399" />
          <rect x="13" y="4" width="3" height="3" rx="0.5" fill="#ecfdf5" />
        </>
      )}

      {kind === 'BOW_GALADHRIM' && (
        <>
          {/* Curved Golden Galadhrim Bow with Nocked Emerald Arrow */}
          <path d="M 11 4 A 10 10 0 0 1 11 24" stroke="#fbbf24" strokeWidth="3" fill="none" />
          <line x1="13" y1="4" x2="13" y2="24" stroke="#fef9c3" strokeWidth="1.2" />
          <rect x="5" y="13" width="16" height="2.5" fill="#34d399" />
          <polygon points="21,10 26,14 21,18" fill="#fde047" />
        </>
      )}

      {kind === 'HAMMER_DURIN' && (
        <>
          {/* Heavy Dwarven Storm Warhammer of Durin */}
          <rect x="12" y="12" width="4" height="14" fill="#78350f" />
          <rect x="4" y="3" width="20" height="10" fill="#cbd5e1" />
          <rect x="6" y="4" width="16" height="3" fill="#e2e8f0" />
          <rect x="12" y="6" width="4" height="4" fill="#38bdf8" />
          <rect x="12" y="23" width="4" height="3" fill="#fbbf24" />
        </>
      )}

      {kind === 'SHADOWFAX_GRACE' && (
        <>
          {/* Silvery-White Winged Steed Crest of Shadowfax */}
          <polygon points="5,23 9,11 15,4 23,8 19,13 18,23" fill="#f8fafc" />
          <rect x="4" y="13" width="6" height="2" fill="#38bdf8" />
          <rect x="3" y="18" width="7" height="2" fill="#38bdf8" />
          <rect x="17" y="7" width="2" height="2" fill="#1e293b" />
        </>
      )}

      {kind === 'GOLD_MALLORN' && (
        <>
          {/* Radiant Golden Mallorn Bough */}
          <rect x="12" y="15" width="4" height="11" fill="#78350f" />
          <ellipse cx="9" cy="13" rx="6" ry="4" transform="rotate(-28 9 13)" fill="#fbbf24" />
          <ellipse cx="19" cy="13" rx="6" ry="4" transform="rotate(28 19 13)" fill="#fbbf24" />
          <ellipse cx="14" cy="7" rx="5" ry="6" fill="#fbbf24" />
          <rect x="13" y="4" width="3" height="4" fill="#fef9c3" />
        </>
      )}

      {kind === 'ELVEN_CLOAK' && (
        <>
          {/* Shimmering Emerald Lorien Cloak with Golden Mallorn Clasp */}
          <polygon points="10,4 18,4 24,25 4,25" fill="#059669" />
          <polygon points="11,6 17,6 20,23 8,23" fill="#10b981" />
          <rect x="11" y="5" width="6" height="4" rx="0.5" fill="#fbbf24" />
        </>
      )}

      {kind === 'AEGLOS_SPEAR' && (
        <>
          {/* High-King Frost Spear Aeglos */}
          <line x1="5" y1="24" x2="20" y2="9" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
          <polygon points="16,6 25,3 22,12" fill="#7dd3fc" />
          <rect x="21" y="5" width="3" height="3" fill="#ffffff" />
        </>
      )}

      {kind === 'NARSIL_SHARD' && (
        <>
          {/* Reforged Seven-Star Flame Sword Narsil */}
          <rect x="12" y="20" width="4" height="6" rx="0.5" fill="#78350f" />
          <rect x="6" y="17" width="16" height="3" rx="0.8" fill="#fbbf24" />
          <polygon points="14,2 19,17 9,17" fill="#fef9c3" />
          <rect x="13" y="9" width="2" height="6" fill="#f97316" />
        </>
      )}

      {kind === 'PALANTIR_ORB' && (
        <>
          {/* Obsidian Crystal Seeing-Stone of Orthanc */}
          <rect x="7" y="22" width="14" height="4" rx="1" fill="#334155" />
          <circle cx="14" cy="13" r="10" fill="#1e1b4b" />
          <circle cx="14" cy="13" r="6.5" fill="#6366f1" />
          <circle cx="12" cy="11" r="2.5" fill="#e0e7ff" />
        </>
      )}

      {kind === 'ROHAN_STANDARD' && (
        <>
          {/* Emerald & Gold Horse-Banner of Rohan */}
          <rect x="6" y="3" width="3" height="23" fill="#78350f" />
          <rect x="6" y="2" width="3" height="3" fill="#fbbf24" />
          <polygon points="9,4 25,9 9,17" fill="#15803d" />
          <rect x="12" y="8" width="6" height="4" rx="0.5" fill="#f8fafc" />
        </>
      )}

      {kind === 'SILMARIL_JEWEL' && (
        <>
          {/* Hallowed Silmaril Gem of Valinor Light */}
          <polygon points="14,2 25,14 14,26 3,14" fill="#38bdf8" />
          <polygon points="14,6 21,14 14,22 7,14" fill="#ffffff" />
          <circle cx="14" cy="14" r="2" fill="#e0f2fe" />
        </>
      )}

      {kind === 'RINGIL_BLADE' && (
        <>
          {/* Ringil · Fingolfin's Icy Blue Star-Sword */}
          <rect x="12" y="20" width="4" height="6" rx="0.5" fill="#1e3a8a" />
          <rect x="6" y="17" width="16" height="3" rx="0.8" fill="#93c5fd" />
          <polygon points="14,2 19,17 9,17" fill="#e0f2fe" />
          <rect x="13" y="7" width="2" height="8" fill="#ffffff" />
        </>
      )}

      {kind === 'NAUGLAMIR_NECKLACE' && (
        <>
          {/* The Nauglamír · Dwarven Gold Torque & Sapphire Jewel */}
          <path d="M 6 10 A 8.5 8.5 0 0 0 22 10" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="20" r="4.5" fill="#38bdf8" />
          <rect x="12.5" y="18.5" width="2.5" height="2.5" fill="#ffffff" />
        </>
      )}

      {kind === 'LUTHIEN_CLOAK' && (
        <>
          {/* Shadowy Star-Woven Cloak of Lúthien Tinúviel */}
          <polygon points="10,4 18,4 24,25 4,25" fill="#3b0764" />
          <rect x="11" y="5" width="6" height="3" rx="0.5" fill="#c084fc" />
          <rect x="10" y="13" width="2" height="2" fill="#e0f2fe" />
          <rect x="16" y="18" width="2" height="2" fill="#e0f2fe" />
          <rect x="13" y="21" width="2" height="2" fill="#e0f2fe" />
        </>
      )}

      {kind === 'DWARVEN_HATCHET' && (
        <>
          {/* Returning Dwarven Hatchet */}
          <rect x="12" y="8" width="3.5" height="17" rx="1" fill="#92400e" />
          <path d="M 14 6 L 24 4 L 22 15 L 14 13 Z" fill="#cbd5e1" />
          <path d="M 22 5 L 24 14" stroke="#f8fafc" strokeWidth="1.5" />
          <circle cx="13.8" cy="10" r="1.8" fill="#fbbf24" />
        </>
      )}

      {kind === 'MITHRIN_FROST_ORB' && (
        <>
          {/* Orb of Mithrim */}
          <circle cx="14" cy="14" r="10" fill="#0284c7" />
          <circle cx="14" cy="14" r="6.5" fill="#7dd3fc" />
          <polygon points="14,7 18,14 14,21 10,14" fill="#ffffff" />
        </>
      )}

      {kind === 'GROND_MACE' && (
        <>
          {/* Grond Siege Mace */}
          <rect x="12" y="12" width="4" height="14" fill="#334155" />
          <circle cx="14" cy="10" r="7.5" fill="#475569" />
          <circle cx="14" cy="10" r="3.5" fill="#f97316" />
          <polygon points="6,9 9,7 9,12" fill="#cbd5e1" />
          <polygon points="22,9 19,7 19,12" fill="#cbd5e1" />
        </>
      )}

      {kind === 'MIRROR_GALADRIEL' && (
        <>
          {/* Mirror of Galadriel */}
          <rect x="7" y="21" width="14" height="5" rx="1" fill="#64748b" />
          <ellipse cx="14" cy="13" rx="9" ry="7" fill="#cbd5e1" />
          <ellipse cx="14" cy="13" rx="6.8" ry="4.8" fill="#0284c7" />
          <circle cx="12" cy="12" r="2" fill="#e0f2fe" />
        </>
      )}

      {kind === 'BEORNS_FURY' && (
        <>
          {/* Beorn's Bear Fury Paw */}
          <circle cx="14" cy="17" r="6.5" fill="#92400e" />
          <circle cx="7" cy="9" r="2.6" fill="#d97706" />
          <circle cx="11.5" cy="6.5" r="2.6" fill="#d97706" />
          <circle cx="16.5" cy="6.5" r="2.6" fill="#d97706" />
          <circle cx="21" cy="9" r="2.6" fill="#d97706" />
          <circle cx="14" cy="17" r="2.5" fill="#fde047" />
        </>
      )}

      {kind === 'RADAGAST_FLOCK' && (
        <>
          {/* Radagast's Flock */}
          <ellipse cx="13" cy="16" rx="7" ry="5" fill="#0284c7" />
          <polygon points="8,11 16,13 10,20" fill="#f8fafc" />
          <circle cx="19" cy="13" r="3.2" fill="#0ea5e9" />
          <polygon points="22,12 26,13.5 22,15" fill="#fbbf24" />
        </>
      )}

      {kind === 'ELENDIL_STARLIGHT' && (
        <>
          {/* Star of Elendil */}
          <polygon points="14,2 16.5,11.5 26,14 16.5,16.5 14,26 11.5,16.5 2,14 11.5,11.5" fill="#e0f2fe" />
          <circle cx="14" cy="14" r="3.2" fill="#ffffff" />
        </>
      )}

      {kind === 'BOMBADIL_SONG' && (
        <>
          {/* Song of Tom Bombadil */}
          <ellipse cx="14" cy="21" rx="9" ry="3.5" fill="#ca8a04" />
          <rect x="8" y="11" width="12" height="10" rx="2" fill="#2563eb" />
          <path d="M 18 13 L 24 4 L 21 15 Z" fill="#fef08a" />
          <circle cx="14" cy="15" r="2" fill="#fde047" />
        </>
      )}

      {kind === 'KEY_OF_EREBOR' && (
        <>
          {/* Key of Erebor */}
          <circle cx="9" cy="14" r="5" stroke="#fbbf24" strokeWidth="2.5" fill="#451a03" />
          <rect x="13" y="12.5" width="12" height="3" fill="#fbbf24" />
          <rect x="19" y="15" width="2.2" height="4.5" fill="#fbbf24" />
          <rect x="23" y="15" width="2.2" height="5.5" fill="#fbbf24" />
        </>
      )}

      {kind === 'WIND_OF_MANWE' && (
        <>
          {/* Wind of Manwë */}
          <path d="M 4 10 Q 14 5 23 10" stroke="#7dd3fc" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M 3 16 Q 15 11 25 16" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <path d="M 6 22 Q 16 18 22 22" stroke="#38bdf8" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </>
      )}
    </svg>
  );
}

interface PowerUpInfo {
  kind: ItemKind;
  name: string;
  effect: string;
  /** Key badges shown in the usage footer; null = works automatically on pickup. */
  keys: string[] | null;
  /** Short context for the usage footer, e.g. "mid-air" or "on pickup". */
  hint: string;
}

const POWER_UPS: PowerUpInfo[] = [
  {
    kind: 'LEMBAS',
    name: 'Lembas Waybread',
    effect: 'Grow taller, break bricks on jump, and absorb extra hits before shrinking.',
    keys: null,
    hint: 'auto · stacks up to 4x',
  },
  {
    kind: 'FLAME_OF_ANOR',
    name: 'Hero Weapon Relic',
    effect: "Unlocks signature attack: Frodo's Sting, Sam's pan, Legolas's bow, Gimli's axe, Aragorn/Boromir/Éowyn/Merry/Pippin blades, or Gandalf/Galadriel light.",
    keys: ['Shift', 'X', 'J'],
    hint: 'press to attack',
  },
  {
    kind: 'ONE_RING',
    name: 'The One Ring',
    effect: 'Turn unseen and invincible — defeat foes on touch and pass unharmed through traps.',
    keys: null,
    hint: 'auto · lasts ~11s (+2.5s Frodo)',
  },
  {
    kind: 'MIRUVOR_1UP',
    name: 'Miruvor Cordial',
    effect: 'Grants +1 extra life and grows you to tall form if small.',
    keys: null,
    hint: 'auto · +1 life',
  },
  {
    kind: 'FIREWORK_ROCKET',
    name: 'Firework Rocket',
    effect: 'Surge forward in a blazing dash and blast through obstacles in mid-air.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to dash surge',
  },
  {
    kind: 'MITHRIL_MAIL',
    name: 'Mithril Mail',
    effect: 'Grants stackable armor wards (1–6 hits) and unlocks mid-air Ground Slam.',
    keys: ['Down', 'S'],
    hint: 'mid-air slam · armor ward',
  },
  {
    kind: 'STAR_EARENDIL',
    name: 'Star of Eärendil',
    effect: 'Calls down Starfall meteors every half-second to smite foes while shielding you from arrows and traps.',
    keys: null,
    hint: 'auto · Starfall shield (~11s)',
  },
  {
    kind: 'FEATHER_GWAIHIR',
    name: 'Feather of Gwaihir',
    effect: 'Great Eagle wings: hold Jump to glide smoothly and tap mid-air for 3–7 wing flaps.',
    keys: ['Space', 'W', 'Z'],
    hint: 'hold to glide · tap to flap',
  },
  {
    kind: 'STING_BLADE',
    name: 'Sting Blade',
    effect: 'Slash foes, cut cobwebs, parry bolts into high-speed blade waves, and unlock a 360° whirlwind cleave at Lv II+.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to slash, parry & whirl',
  },
  {
    kind: 'ENT_DRAUGHT',
    name: 'Ent-Draught',
    effect: 'Grow to giant Ent size (~10s), smashing bricks and defeating foes on contact.',
    keys: null,
    hint: 'auto · stacks up to 4x',
  },
  {
    kind: 'PHIAL_GALADRIEL',
    name: 'Phial of Galadriel',
    effect: 'Slows enemies and traps by half while a starlight wisp intercepts nearby bolts.',
    keys: null,
    hint: 'auto · lasts ~12s',
  },
  {
    kind: 'STAFF_WHITE',
    name: 'Staff of the White',
    effect: 'Fires piercing lightning that chains to nearby foes and lets you hover while holding Jump.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press for chain zap · hold Jump hover',
  },
  {
    kind: 'HORN_GONDOR',
    name: 'Horn of Gondor',
    effect: 'Sonic warhorn purges bolts, rallies nearby allies/stuns foes across the screen, and boosts speed & jump (~12s).',
    keys: null,
    hint: 'auto · sonic rally',
  },
  {
    kind: 'ATHELAS_HERB',
    name: 'Kingsfoil (Athelas)',
    effect: 'Grants up to 4 protective leaf wards that absorb damage before losing your form.',
    keys: null,
    hint: 'auto · stackable ward',
  },
  {
    kind: 'BOW_GALADHRIM',
    name: 'Bow of the Galadhrim',
    effect: 'Fires enchanted emerald seeker-arrows (1–4 volleys) that curve toward nearby enemies.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press for homing arrows',
  },
  {
    kind: 'HAMMER_DURIN',
    name: 'Hammer of Durin',
    effect: 'Hurls brick-smashing warhammers and triggers a wide, seismic Ground Slam in mid-air.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press throw · Down slam',
  },
  {
    kind: 'SHADOWFAX_GRACE',
    name: 'Grace of Shadowfax',
    effect: 'Sprint like the Lord of Horses with boosted jumps and trample foes flat at full speed.',
    keys: null,
    hint: 'auto · lasts ~14s',
  },
  {
    kind: 'GOLD_MALLORN',
    name: 'Golden Mallorn Bough',
    effect: 'Golden shockwave transmutes nearby enemies, webs, and floor spikes into Mithril coins plus a Kingsfoil ward.',
    keys: null,
    hint: 'auto · spike/foe coin wave',
  },
  {
    kind: 'ELVEN_CLOAK',
    name: 'Elven Cloak',
    effect: 'Grants true stealth from foe aggro, shrugs off traps & webs, boosts jump height, and adds a mid-air dash.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press mid-air to air-dash (~16s)',
  },
  {
    kind: 'AEGLOS_SPEAR',
    name: 'Spear of Aeglos',
    effect: 'Throws fast silver-frost spears straight forward that pierce up to 3–4 foes and stagger heavy enemies.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to hurl piercing lance',
  },
  {
    kind: 'NARSIL_SHARD',
    name: 'Narsil Flame-Sword',
    effect: 'Cleaves in place and unleashes golden flame arcs that shatter stone steps & bricks and cut projectiles.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press for stone-crushing arc',
  },
  {
    kind: 'PALANTIR_ORB',
    name: 'Palantír Seeing-Stone',
    effect: 'Staggers & slows nearby threats and periodically arcs violet lightning to zap up to 2–3 enemies at once.',
    keys: null,
    hint: 'auto · multi-zap & stagger (~14s)',
  },
  {
    kind: 'ROHAN_STANDARD',
    name: 'Standard of Rohan',
    effect: 'Triggers shockwaves every landing, surges charge speed (+22%), doubles star/stomp score, and grants a ward.',
    keys: null,
    hint: 'auto · landing shockwave & 2x score',
  },
  {
    kind: 'SILMARIL_JEWEL',
    name: 'Silmaril of Valinor',
    effect: 'Fires hallowed piercing light rays that purge enemy bolts, illuminate dark realms, and hit heavy foes cleanly.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to loose Silmaril rays',
  },
  {
    kind: 'RINGIL_BLADE',
    name: 'Ringil Ice-Blade',
    effect: 'Cleaves in place and unleashes diagonal icy star-waves that chill lesser foes and deal double damage to bosses.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press for chill wave · 2x boss dmg',
  },
  {
    kind: 'NAUGLAMIR_NECKLACE',
    name: 'The Nauglamír',
    effect: 'Dwarven treasure necklace: pulls every coin & star on screen, adds +1 Mithril ward, and spawns 2x coins on hits.',
    keys: null,
    hint: 'auto · full-screen pull (~16s)',
  },
  {
    kind: 'LUTHIEN_CLOAK',
    name: 'Cloak of Lúthien',
    effect: 'Star-song veil puts nearby enemies to sleep while shrugging off contact, spikes, and webs cleanly.',
    keys: null,
    hint: 'auto · slumber aura (~15s)',
  },
  {
    kind: 'DWARVEN_HATCHET',
    name: 'Dwarven Hatchet',
    effect: 'Hurls spinning iron hatchets that carve through enemies and boomerang cleanly back into your hand.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to hurl & catch',
  },
  {
    kind: 'MITHRIN_FROST_ORB',
    name: 'Orb of Mithrim',
    effect: 'Launches bouncing frost spheres that freeze enemies into solid ice cubes you can kick across platforms.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to freeze & kick',
  },
  {
    kind: 'GROND_MACE',
    name: 'Grond Siege Mace',
    effect: 'Hurls iron siege-maces that detonate in fiery shockwaves on impact, smashing bricks and dealing triple boss damage.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press for AoE smash & 3x boss dmg',
  },
  {
    kind: 'MIRROR_GALADRIEL',
    name: 'Mirror of Galadriel',
    effect: 'Surrounds you with a reflective basin barrier that turns incoming enemy bolts back into silver shots.',
    keys: null,
    hint: 'auto · reflects bolts (~15s)',
  },
  {
    kind: 'BEORNS_FURY',
    name: "Beorn's Fury",
    effect: 'Skin-changer rage grants +1 brick-smashing stomp & melee damage against heavy foes and bosses while roaring shockwaves.',
    keys: null,
    hint: 'auto · heavy maul & brick crush (~12s)',
  },
  {
    kind: 'RADAGAST_FLOCK',
    name: "Radagast's Flock",
    effect: 'Summons 3 woodland birds that circle you, swoop down on nearby foes, and gather loose coins.',
    keys: null,
    hint: 'auto · 3 bird guardians (~16s)',
  },
  {
    kind: 'ELENDIL_STARLIGHT',
    name: 'Star of Elendil',
    effect: 'Calls three blazing star-comets into tight orbit around you that shred enemies and intercept incoming bolts.',
    keys: null,
    hint: 'auto · orbiting comets (~15s)',
  },
  {
    kind: 'BOMBADIL_SONG',
    name: "Tom Bombadil's Song",
    effect: 'Merry golden melody turns nearby enemy projectiles directly into Mithril coins and wards off floor spikes & webs.',
    keys: null,
    hint: 'auto · coin ward & trap-proof (~15s)',
  },
  {
    kind: 'KEY_OF_EREBOR',
    name: 'Key of Erebor',
    effect: 'Unlocks an instant 10-coin Dwarven treasure fountain, doubles all coin value, and bursts coins on enemy defeat.',
    keys: null,
    hint: 'auto · coin fountain & 2x gold (~18s)',
  },
  {
    kind: 'WIND_OF_MANWE',
    name: 'Wind of Manwë',
    effect: 'Eagle-lord tailwinds boost jump height & air control while each leap releases a skyward gale wave.',
    keys: ['Space', 'W', 'Z'],
    hint: 'auto + jump gale (~15s)',
  },
];

function PowerUpCard({ info }: { info: PowerUpInfo }) {
  return (
    <div className="group rounded-xl border border-stone-800/80 bg-stone-950/80 p-2.5 transition-colors hover:border-amber-700/60 hover:bg-stone-900/80">
      <div className="flex items-center gap-2.5">
        <PowerUpSprite kind={info.kind} />
        <div className="min-w-0 flex-1">
          <div className="text-[11.5px] font-bold leading-tight tracking-wide text-amber-100 truncate">
            {info.name}
          </div>
          <div className="mt-0.5 text-[9.5px] font-medium text-amber-400/80">
            {info.hint}
          </div>
        </div>
      </div>
      <p className="mt-2 text-[10.5px] leading-snug text-stone-300">{info.effect}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-stone-800/70 pt-1.5">
        <span className="text-[9.5px] text-stone-400 font-medium">Controls:</span>
        {info.keys ? (
          info.keys.map((k) => (
            <kbd
              key={k}
              className="rounded border border-stone-700 bg-stone-900 px-1.5 py-0.5 font-mono-tabular text-[9.5px] font-semibold text-amber-200/90 shadow-xs"
            >
              {k}
            </kbd>
          ))
        ) : (
          <span className="rounded border border-emerald-800/60 bg-emerald-950/70 px-1.5 py-0.5 text-[9.5px] font-bold tracking-wider text-emerald-300">
            PASSIVE / AUTO
          </span>
        )}
      </div>
    </div>
  );
}

export function PowerUpCodex() {
  return (
    <section aria-label="Power-up codex" className="relative z-10 my-3">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-stone-700 to-amber-700/60" />
        <h2 className="font-display text-xs font-bold uppercase tracking-[0.25em] text-amber-300 sm:text-sm">
          Relics &amp; Power-Up Codex (37)
        </h2>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-stone-700 to-amber-700/60" />
      </div>
      <p className="mt-1 text-center text-[11px] tracking-wide text-stone-300">
        In-game relic appearances, magical effects, and activation controls across all 20 realms
      </p>
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {POWER_UPS.map((info) => (
          <PowerUpCard key={info.kind} info={info} />
        ))}
      </div>
    </section>
  );
}
