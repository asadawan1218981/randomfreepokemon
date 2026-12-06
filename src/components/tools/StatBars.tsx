import type { PokemonStats } from "@/lib/pokemon-types";

export const STAT_LABELS: { key: keyof PokemonStats; label: string }[] = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

export function statBarColor(value: number): string {
  if (value >= 120) return "bg-emerald-500";
  if (value >= 90) return "bg-green-500";
  if (value >= 60) return "bg-yellow-500";
  if (value >= 40) return "bg-orange-500";
  return "bg-red-500";
}

/** Horizontal base-stat bars (max scale 255, the highest possible base stat). */
export default function StatBars({
  stats,
  compare,
}: {
  stats: PokemonStats;
  compare?: PokemonStats | null;
}) {
  return (
    <dl className="space-y-2">
      {STAT_LABELS.map(({ key, label }) => {
        const value = stats[key];
        const other = compare ? compare[key] : null;
        return (
          <div key={key} className="grid grid-cols-[4.5rem_2rem_1fr] items-center gap-2 text-sm">
            <dt className="text-slate-600 dark:text-slate-300">{label}</dt>
            <dd className="font-semibold tabular-nums text-slate-900 dark:text-white">
              {value}
            </dd>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={`h-full rounded-full ${statBarColor(value)}`}
                style={{ width: `${Math.min(100, (value / 255) * 100)}%` }}
              />
            </div>
            {other !== null && (
              <p className="col-span-3 -mt-1 text-xs text-slate-500">
                vs {other} ({value > other ? `+${value - other}` : value - other})
              </p>
            )}
          </div>
        );
      })}
    </dl>
  );
}
