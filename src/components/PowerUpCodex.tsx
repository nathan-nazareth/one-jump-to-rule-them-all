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
          <rect x="2" y="8" width="24" height="18" rx="2" fill="#15803d" />
          <rect x="5" y="4" width="18" height="18" rx="2" fill="#fbbf24" />
          <rect x="7" y="10" width="14" height="4" rx="1" fill="#d97706" />
          <rect x="2" y="16" width="24" height="4" fill="#4ade80" />
        </>
      )}


      {kind === 'ONE_RING' && (
        <>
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

      {kind === 'MITHRIL_MAIL' && (
        <>
          <rect x="4" y="6" width="20" height="18" rx="2" fill="#64748b" />
          <rect x="6" y="8" width="16" height="14" rx="1" fill="#e2e8f0" />
          <rect x="11" y="11" width="6" height="6" fill="#38bdf8" />
          <circle cx="14" cy="14" r="1.5" fill="#ffffff" />
        </>
      )}

      {kind === 'ENT_DRAUGHT' && (
        <>
          <rect x="8" y="22" width="12" height="4" rx="1" fill="#451a03" />
          <rect x="6" y="8" width="16" height="15" rx="2" fill="#78350f" />
          <rect x="7" y="4" width="14" height="7" rx="1" fill="#84cc16" />
          <rect x="10" y="2" width="8" height="4" rx="1" fill="#bef264" />
          <circle cx="12" cy="4.5" r="1.2" fill="#ffffff" />
          <circle cx="16" cy="4" r="1" fill="#ffffff" />
        </>
      )}

      {kind === 'HORN_GONDOR' && (
        <>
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
          <rect x="13" y="14" width="3" height="12" rx="0.5" fill="#059669" />
          <ellipse cx="9" cy="13" rx="6" ry="4" transform="rotate(-28 9 13)" fill="#34d399" />
          <ellipse cx="19" cy="13" rx="6" ry="4" transform="rotate(28 19 13)" fill="#34d399" />
          <ellipse cx="14" cy="7" rx="5" ry="6" fill="#34d399" />
          <rect x="13" y="4" width="3" height="3" rx="0.5" fill="#ecfdf5" />
        </>
      )}

      {kind === 'BOW_GALADHRIM' && (
        <>
          <path d="M 11 4 A 10 10 0 0 1 11 24" stroke="#fbbf24" strokeWidth="3" fill="none" />
          <line x1="13" y1="4" x2="13" y2="24" stroke="#fef9c3" strokeWidth="1.2" />
          <rect x="5" y="13" width="16" height="2.5" fill="#34d399" />
          <polygon points="21,10 26,14 21,18" fill="#fde047" />
        </>
      )}

      {kind === 'HAMMER_DURIN' && (
        <>
          <rect x="12" y="12" width="4" height="14" fill="#78350f" />
          <rect x="4" y="3" width="20" height="10" fill="#cbd5e1" />
          <rect x="6" y="4" width="16" height="3" fill="#e2e8f0" />
          <rect x="12" y="6" width="4" height="4" fill="#38bdf8" />
          <rect x="12" y="23" width="4" height="3" fill="#fbbf24" />
        </>
      )}

      {kind === 'ELVEN_CLOAK' && (
        <>
          <polygon points="10,4 18,4 24,25 4,25" fill="#059669" />
          <polygon points="11,6 17,6 20,23 8,23" fill="#10b981" />
          <rect x="11" y="5" width="6" height="4" rx="0.5" fill="#fbbf24" />
        </>
      )}

      {kind === 'AEGLOS_SPEAR' && (
        <>
          <line x1="5" y1="24" x2="20" y2="9" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
          <polygon points="16,6 25,3 22,12" fill="#7dd3fc" />
          <rect x="21" y="5" width="3" height="3" fill="#ffffff" />
        </>
      )}

      {kind === 'NARSIL_SHARD' && (
        <>
          <rect x="12" y="20" width="4" height="6" rx="0.5" fill="#78350f" />
          <rect x="6" y="17" width="16" height="3" rx="0.8" fill="#fbbf24" />
          <polygon points="14,2 19,17 9,17" fill="#fef9c3" />
          <rect x="13" y="9" width="2" height="6" fill="#f97316" />
        </>
      )}

      {kind === 'SILMARIL_JEWEL' && (
        <>
          <polygon points="14,2 25,14 14,26 3,14" fill="#38bdf8" />
          <polygon points="14,6 21,14 14,22 7,14" fill="#ffffff" />
          <circle cx="14" cy="14" r="2" fill="#e0f2fe" />
        </>
      )}

      {kind === 'NAUGLAMIR_NECKLACE' && (
        <>
          <path d="M 6 10 A 8.5 8.5 0 0 0 22 10" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="20" r="4.5" fill="#38bdf8" />
          <rect x="12.5" y="18.5" width="2.5" height="2.5" fill="#ffffff" />
        </>
      )}

      {kind === 'PALANTIR_ORB' && (
        <>
          <rect x="8" y="21" width="12" height="5" rx="1" fill="#334155" />
          <circle cx="14" cy="13" r="9.5" fill="#1e1b4b" />
          <circle cx="14" cy="13" r="6.5" fill="#6366f1" opacity="0.65" />
          <circle cx="11.5" cy="10.5" r="2.3" fill="#e0e7ff" />
        </>
      )}

      {kind === 'AEGIS_REFLECTING_MIRROR' && (
        <>
          <rect x="7" y="21" width="14" height="5" rx="1" fill="#64748b" />
          <ellipse cx="14" cy="13" rx="9" ry="7" fill="#cbd5e1" />
          <ellipse cx="14" cy="13" rx="6.8" ry="4.8" fill="#0284c7" />
          <circle cx="12" cy="12" r="2" fill="#e0f2fe" />
        </>
      )}

      {kind === 'BEORNS_FURY' && (
        <>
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
          <ellipse cx="13" cy="16" rx="7" ry="5" fill="#0284c7" />
          <polygon points="8,11 16,13 10,20" fill="#f8fafc" />
          <circle cx="19" cy="13" r="3.2" fill="#0ea5e9" />
          <polygon points="22,12 26,13.5 22,15" fill="#fbbf24" />
        </>
      )}

      {kind === 'BOMBADIL_SONG' && (
        <>
          <ellipse cx="14" cy="21" rx="9" ry="3.5" fill="#ca8a04" />
          <rect x="8" y="11" width="12" height="10" rx="2" fill="#2563eb" />
          <path d="M 18 13 L 24 4 L 21 15 Z" fill="#fef08a" />
          <circle cx="14" cy="15" r="2" fill="#fde047" />
        </>
      )}

      {kind === 'KEY_OF_EREBOR' && (
        <>
          <circle cx="9" cy="14" r="5" stroke="#fbbf24" strokeWidth="2.5" fill="#451a03" />
          <rect x="13" y="12.5" width="12" height="3" fill="#fbbf24" />
          <rect x="19" y="15" width="2.2" height="4.5" fill="#fbbf24" />
          <rect x="23" y="15" width="2.2" height="5.5" fill="#fbbf24" />
        </>
      )}
    </svg>
  );
}

interface PowerUpInfo {
  kind: ItemKind;
  name: string;
  effect: string;
  keys: string[] | null;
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
    kind: 'MITHRIL_MAIL',
    name: 'Mithril Mail',
    effect: 'Grants stackable armor wards (1–6 hits) and unlocks mid-air Ground Slam.',
    keys: ['Down', 'S'],
    hint: 'mid-air slam · armor ward',
  },
  {
    kind: 'ENT_DRAUGHT',
    name: 'Ent-Draught',
    effect: 'Grow to giant Ent size (~10s), smashing bricks and defeating foes on contact.',
    keys: null,
    hint: 'auto · stacks up to 4x',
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
    kind: 'SILMARIL_JEWEL',
    name: 'Silmaril of Valinor',
    effect: 'Fires hallowed piercing light rays that purge enemy bolts, illuminate dark realms, and hit heavy foes cleanly.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to loose Silmaril rays',
  },
  {
    kind: 'NAUGLAMIR_NECKLACE',
    name: 'The Nauglamír',
    effect: 'Dwarven treasure necklace: pulls every coin & star on screen, adds +1 Mithril ward, and spawns 2x coins on hits.',
    keys: null,
    hint: 'auto · full-screen pull (~16s)',
  },
  {
    kind: 'PALANTIR_ORB',
    name: 'Palantír Seeing-Stone',
    effect: 'Staggers & slows nearby threats and periodically arcs violet lightning to zap up to 2–3 enemies at once.',
    keys: null,
    hint: 'auto · multi-zap & stagger (~14s)',
  },
  {
    kind: 'AEGIS_REFLECTING_MIRROR',
    name: 'Aegis Reflecting Mirror',
    effect: 'Surrounds you with a reflective starlight basin barrier that reflects incoming enemy bolts back into silver shots.',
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
          Relics &amp; Power-Up Codex (20)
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
