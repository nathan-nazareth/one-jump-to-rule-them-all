import { Flame, ShieldAlert, Skull } from 'lucide-react';
import { ActiveBossHud } from '../game/types';

interface BossTier {
  border: string;
  nameColor: string;
  statusColor: string;
  fill: string;
  rim: string;
  statusText: string;
  Icon: typeof Skull;
}

/** Pure mapping from health ratio/phase to the display tier. */
export function resolveBossTier(boss: ActiveBossHud): BossTier {
  const ratio = boss.maxHp > 0 ? Math.max(0, Math.min(1, boss.hp / boss.maxHp)) : 0;

  const isCritical = ratio <= 0.35;
  const isWounded = !isCritical && (ratio <= 0.6 || boss.phaseTwo);

  return isCritical
    ? {
        border: 'border-red-500/80',
        nameColor: 'text-red-200',
        statusColor: 'text-red-300',
        fill: 'bg-red-500',
        rim: 'bg-red-200/70',
        statusText: boss.phaseTwo ? 'Phase II · Critical' : 'Critical',
        Icon: Skull,
      }
    : isWounded
      ? {
          border: 'border-amber-500/75',
          nameColor: 'text-amber-200',
          statusColor: 'text-amber-300',
          fill: 'bg-amber-500',
          rim: 'bg-amber-200/70',
          statusText: boss.phaseTwo ? 'Phase II · Enraged' : 'Wounded',
          Icon: Flame,
        }
      : {
          border: 'border-emerald-500/70',
          nameColor: 'text-amber-100',
          statusColor: 'text-emerald-300',
          fill: 'bg-emerald-500',
          rim: 'bg-emerald-200/70',
          statusText: 'Guarded',
          Icon: ShieldAlert,
        };
}

interface BossHealthBarProps {
  boss: ActiveBossHud;
}

export function BossHealthBar({ boss }: BossHealthBarProps) {
  const ratio = boss.maxHp > 0 ? Math.max(0, Math.min(1, boss.hp / boss.maxHp)) : 0;
  const pct = Math.round(ratio * 100);

  const tier = resolveBossTier(boss);

  const StatusIcon = tier.Icon;

  return (
    <section
      aria-label={`${boss.name} health`}
      className="pointer-events-none absolute top-2.5 sm:top-3 left-1/2 -translate-x-1/2 z-20 w-[min(92%,420px)]"
    >
      <div
        className={`bg-stone-950/90 backdrop-blur-sm border ${tier.border} rounded-lg px-3 py-2 shadow-xl transition-colors duration-200`}
      >
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <div className="min-w-0 flex items-baseline gap-2">
            <h2
              className={`font-display text-xs sm:text-sm font-bold tracking-wide truncate ${tier.nameColor}`}
            >
              {boss.name}
            </h2>
            <span className="hidden sm:inline text-[10px] font-medium text-stone-400 whitespace-nowrap">
              {boss.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold tracking-wide uppercase ${tier.statusColor}`}
            >
              <StatusIcon className="w-3 h-3" aria-hidden="true" />
              <span>{tier.statusText}</span>
            </span>
            <span className="font-mono-tabular text-[11px] font-bold text-stone-200">
              {boss.hp}/{boss.maxHp}
              <span className="text-stone-400 font-medium ml-1">({pct}%)</span>
            </span>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label={`${boss.name} health meter`}
          aria-valuemin={0}
          aria-valuemax={boss.maxHp}
          aria-valuenow={boss.hp}
          className="flex items-center gap-1 h-2.5 sm:h-3 w-full"
        >
          {Array.from({ length: boss.maxHp }, (_, idx) => {
            const filled = idx < boss.hp;
            return (
              <div
                key={idx}
                className="relative flex-1 h-full bg-stone-900 border border-stone-800 rounded-[2px] overflow-hidden"
              >
                <div
                  className={`h-full w-full origin-left transition-transform duration-200 ease-out ${
                    filled ? `scale-x-100 ${tier.fill}` : 'scale-x-0 bg-stone-800'
                  }`}
                >
                  <div className={`h-[2px] w-full ${tier.rim}`} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
