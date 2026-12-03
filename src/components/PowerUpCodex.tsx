import {
  Cross,
  EyeOff,
  Feather,
  Flame,
  Flashlight,
  FlaskConical,
  Leaf,
  Magnet,
  Megaphone,
  Rocket,
  Shield,
  Star,
  Sword,
  TreePine,
  Wand2,
  Zap,
  type LucideIcon,
} from 'lucide-react';

interface PowerUpInfo {
  name: string;
  effect: string;
  /** Key badges shown in the usage footer; null = works automatically on pickup. */
  keys: string[] | null;
  /** Short context for the usage footer, e.g. "mid-air" or "on pickup". */
  hint: string;
  icon: LucideIcon;
  /** Tailwind gradient for the icon chip. */
  chip: string;
  /** Tailwind text color for the icon glyph. */
  tint: string;
}

const POWER_UPS: PowerUpInfo[] = [
  {
    name: 'Lembas Waybread',
    effect: 'Grow strong — absorb one extra hit before losing a life.',
    keys: null,
    hint: 'auto on pickup',
    icon: Leaf,
    chip: 'from-emerald-800 to-amber-700',
    tint: 'text-emerald-300',
  },
  {
    name: 'Flame of Anor',
    effect: 'Istar form: hurl searing fireballs at foes and crates.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to fire',
    icon: Flame,
    chip: 'from-orange-700 to-red-800',
    tint: 'text-orange-300',
  },
  {
    name: 'The One Ring',
    effect: 'Turn unseen and invincible — foes cannot touch you.',
    keys: null,
    hint: 'auto · lasts ~11s',
    icon: EyeOff,
    chip: 'from-amber-600 to-yellow-800',
    tint: 'text-amber-200',
  },
  {
    name: 'Miruvor Flask',
    effect: 'Grants an extra life; revives you to strong form if small.',
    keys: null,
    hint: 'auto · +1 life',
    icon: FlaskConical,
    chip: 'from-emerald-700 to-teal-800',
    tint: 'text-emerald-300',
  },
  {
    name: 'Spring Boots',
    effect: 'Chain extra jumps — vault ever higher into the sky.',
    keys: ['Space'],
    hint: 'mid-air jumps',
    icon: Zap,
    chip: 'from-lime-700 to-emerald-800',
    tint: 'text-lime-300',
  },
  {
    name: 'Firework Rocket',
    effect: 'Burst-boost skyward again and again while aloft.',
    keys: ['Shift', 'X', 'J'],
    hint: 'mid-air thrust',
    icon: Rocket,
    chip: 'from-rose-700 to-orange-800',
    tint: 'text-rose-300',
  },
  {
    name: 'Mithril Mail',
    effect: 'Clad in steel ~6s — shrug off hits, smash blocks by touch.',
    keys: null,
    hint: 'auto · lasts ~6s',
    icon: Shield,
    chip: 'from-slate-600 to-slate-800',
    tint: 'text-slate-200',
  },
  {
    name: 'Starlight Magnet',
    effect: 'Draw every star and gem on screen toward you.',
    keys: null,
    hint: 'auto · lasts ~8s',
    icon: Magnet,
    chip: 'from-violet-700 to-indigo-800',
    tint: 'text-violet-300',
  },
  {
    name: 'Star of Eärendil',
    effect: 'Radiant invincibility — blaze through danger unharmed.',
    keys: null,
    hint: 'auto · lasts ~11s',
    icon: Star,
    chip: 'from-amber-500 to-yellow-700',
    tint: 'text-yellow-200',
  },
  {
    name: 'Feather of Gwaihir',
    effect: 'Take wing — three flaps aloft, and drift softly down.',
    keys: ['Space'],
    hint: 'tap to flap · hold to glide',
    icon: Feather,
    chip: 'from-sky-700 to-indigo-800',
    tint: 'text-sky-300',
  },
  {
    name: 'Sting Blade',
    effect: 'Slash foes, parry bolts — the blade glows near orcs.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press to slash',
    icon: Sword,
    chip: 'from-sky-600 to-blue-800',
    tint: 'text-sky-200',
  },
  {
    name: 'Ent Draught',
    effect: 'Grow giant ~8s, smash crates, absorb two hits.',
    keys: null,
    hint: 'auto · lasts ~8s',
    icon: TreePine,
    chip: 'from-green-700 to-emerald-900',
    tint: 'text-green-300',
  },
  {
    name: 'Phial of Galadriel',
    effect: 'White Wizard form: an orbiting light-wisp guards you.',
    keys: ['Shift', 'X', 'J'],
    hint: 'press for light burst',
    icon: Flashlight,
    chip: 'from-cyan-600 to-slate-700',
    tint: 'text-cyan-200',
  },
  {
    name: "Gandalf's White Staff",
    effect: 'Ascend to — or recharge — the White Wizard’s power.',
    keys: null,
    hint: 'auto · repeat = recharge',
    icon: Wand2,
    chip: 'from-stone-500 to-stone-700',
    tint: 'text-stone-100',
  },
  {
    name: 'Horn of Gondor',
    effect: 'A mighty shockwave blasts every foe nearby.',
    keys: null,
    hint: 'auto on pickup',
    icon: Megaphone,
    chip: 'from-amber-700 to-stone-800',
    tint: 'text-amber-300',
  },
  {
    name: 'Athelas Herb',
    effect: 'Kingsfoil heals your hurt and grants a brief shield.',
    keys: null,
    hint: 'auto · heals',
    icon: Cross,
    chip: 'from-emerald-600 to-green-800',
    tint: 'text-emerald-200',
  },
];

function PowerUpCard({ info }: { info: PowerUpInfo }) {
  const Icon = info.icon;
  return (
    <div className="group rounded-xl border border-stone-800/80 bg-stone-950/70 p-2.5 transition-colors hover:border-amber-700/50 hover:bg-stone-900/70">
      <div className="flex items-center gap-2">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br shadow-inner ${info.chip}`}
          aria-hidden="true"
        >
          <Icon className={`h-3.5 w-3.5 drop-shadow-sm ${info.tint}`} strokeWidth={2.25} />
        </span>
        <span className="text-[11px] font-bold leading-tight tracking-wide text-amber-100">
          {info.name}
        </span>
      </div>
      <p className="mt-1.5 text-[10.5px] leading-snug text-stone-400">{info.effect}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1 border-t border-stone-800/70 pt-1.5">
        {info.keys ? (
          info.keys.map((k) => (
            <kbd
              key={k}
              className="rounded border border-stone-700 bg-stone-900 px-1 py-px font-mono-tabular text-[9.5px] font-semibold text-amber-200/90"
            >
              {k}
            </kbd>
          ))
        ) : (
          <span className="rounded border border-emerald-800/60 bg-emerald-950/60 px-1 py-px text-[9.5px] font-bold tracking-wider text-emerald-300/90">
            AUTO
          </span>
        )}
        <span className="text-[9.5px] text-stone-500">{info.hint}</span>
      </div>
    </div>
  );
}

export function PowerUpCodex() {
  return (
    <section aria-label="Power-up codex" className="mt-4">
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-stone-800 to-amber-800/60" />
        <h2 className="font-display text-xs font-bold uppercase tracking-[0.3em] text-amber-300/90 sm:text-sm">
          Relics of Power
        </h2>
        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-stone-800 to-amber-800/60" />
      </div>
      <p className="mt-1 text-center text-[10px] tracking-wide text-stone-500">
        What each power-up does — and how to wield it
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        {POWER_UPS.map((info) => (
          <PowerUpCard key={info.name} info={info} />
        ))}
      </div>
    </section>
  );
}
