"use client";

import { useMemo } from "react";
import { prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import Toggle from "@/components/Toggle";
import {
  PANEL_TYPES,
  STELLAR_BADGE,
  coverageScores,
  defenseScores,
  defensiveRating,
  dualCoverage,
  evSuggestions,
  speedTiers,
  teamChecklist,
  teraSuggestions,
  weakTypes,
  type Slot,
  type StatKey,
} from "./analysis";

function TypeBadge({ type }: { type: string }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
        type === "stellar" ? STELLAR_BADGE : typeBadgeClass(type)
      }`}
    >
      {type}
    </span>
  );
}

function fmtScore(n: number): string {
  const s = n.toFixed(1);
  return n > 0 ? `+${s}` : s;
}

function scoreColor(n: number): string {
  if (n > 0) return "text-emerald-600 dark:text-emerald-400";
  if (n < 0) return "text-red-600 dark:text-red-400";
  return "text-slate-500 dark:text-slate-400";
}

function Panel({
  title,
  right,
  children,
}: {
  title: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
        {right}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function AnalysisPanels({
  slots,
  weather,
  onWeatherChange,
  tailwind,
  onTailwindChange,
  paralysis,
  onParalysisChange,
  trickRoom,
  onTrickRoomChange,
  onApplyEvs,
  onApplyTera,
}: {
  slots: Slot[];
  weather: string;
  onWeatherChange: (w: string) => void;
  tailwind: boolean;
  onTailwindChange: (v: boolean) => void;
  paralysis: boolean;
  onParalysisChange: (v: boolean) => void;
  trickRoom: boolean;
  onTrickRoomChange: (v: boolean) => void;
  onApplyEvs: (index: number, evs: Record<StatKey, number>) => void;
  onApplyTera: (index: number, tera: string) => void;
}) {
  const defense = useMemo(() => defenseScores(slots), [slots]);
  const rating = useMemo(() => defensiveRating(slots), [slots]);
  const weak = useMemo(() => weakTypes(slots), [slots]);
  const coverage = useMemo(() => coverageScores(slots), [slots]);
  const dual = useMemo(() => dualCoverage(slots), [slots]);
  const speeds = useMemo(
    () => speedTiers(slots, weather, tailwind, paralysis, trickRoom),
    [slots, weather, tailwind, paralysis, trickRoom]
  );
  const checklist = useMemo(() => teamChecklist(slots), [slots]);

  const coveredCount = coverage.filter((c) => c.score >= 2).length;
  const coveragePct = Math.round((coveredCount / PANEL_TYPES.length) * 100);
  const uncoveredTypes = coverage.filter((c) => c.score < 2).map((c) => c.type);
  const dualPct = ((dual.covered / dual.total) * 100).toFixed(1);
  const maxSpeed = Math.max(1, ...speeds.map((s) => s.speed));
  const filledCount = slots.filter((s) => s.pokemon).length;

  const ratingColor =
    rating === null
      ? "text-slate-500"
      : rating >= 75
        ? "text-emerald-600"
        : rating >= 50
          ? "text-amber-600"
          : "text-red-600";

  return (
    <div className="space-y-4">
      <Panel title="Type Defense">
        <div className="grid grid-cols-3 gap-x-2 gap-y-3">
          {defense.map((d) => (
            <div key={d.type} className="flex flex-col items-center gap-0.5">
              <TypeBadge type={d.type} />
              <span className={`text-sm font-semibold tabular-nums ${scoreColor(d.score)}`}>
                {fmtScore(d.score)}
              </span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Defensive Rating"
        right={
          <span className={`rounded-full bg-slate-100 px-2.5 py-0.5 text-sm font-bold tabular-nums dark:bg-slate-800 ${ratingColor}`}>
            {rating === null ? "—/100" : `${rating}/100`}
          </span>
        }
      >
        {rating === null ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Add Pokémon to your team to see its defensive rating.
          </p>
        ) : (
          <>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className={`h-full rounded-full ${
                  rating >= 75
                    ? "bg-emerald-500"
                    : rating >= 50
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
                style={{ width: `${rating}%` }}
              />
            </div>
            {weak.length > 0 && (
              <div className="mt-3">
                <p className="text-sm font-semibold text-red-600 dark:text-red-400">
                  Warning
                </p>
                <p className="mt-1 flex flex-wrap gap-1">
                  {weak.map((t) => (
                    <TypeBadge key={t} type={t} />
                  ))}
                </p>
              </div>
            )}
          </>
        )}
      </Panel>

      <Panel title="Type Coverage">
        <div className="grid grid-cols-3 gap-x-2 gap-y-3">
          {coverage.map((c) => (
            <div key={c.type} className="flex flex-col items-center gap-0.5">
              <TypeBadge type={c.type} />
              <span className={`text-sm font-semibold tabular-nums ${scoreColor(c.score)}`}>
                {fmtScore(c.score)}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
          Coverage: {coveragePct}% — no super-effective moves against:
        </p>
        <p className="mt-1 flex flex-wrap gap-1">
          {uncoveredTypes.length === 0 ? (
            <span className="text-sm text-emerald-600">
              Nothing — your moves hit every type super-effectively.
            </span>
          ) : (
            uncoveredTypes.map((t) => <TypeBadge key={t} type={t} />)
          )}
        </p>
      </Panel>

      <Panel
        title="Dual-Type Coverage"
        right={
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
            {dual.covered}/{dual.total} combos ({dualPct}%)
          </span>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Can&apos;t hit super-effectively:
        </p>
        <p className="mt-2 flex flex-wrap gap-1.5">
          {dual.uncovered.length === 0 ? (
            <span className="text-sm text-emerald-600">
              Every dual-type combination is covered.
            </span>
          ) : (
            <>
              {dual.uncovered.slice(0, 8).map(([a, b]) => (
                <span
                  key={`${a}/${b}`}
                  className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs font-medium capitalize text-slate-700 dark:border-slate-600 dark:text-slate-200"
                >
                  {a}/{b}
                </span>
              ))}
              {dual.uncovered.length > 8 && (
                <span className="rounded-full border border-slate-300 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-600 dark:text-slate-200">
                  +{dual.uncovered.length - 8} more
                </span>
              )}
            </>
          )}
        </p>
      </Panel>

      <Panel title="Speed Tiers">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            Weather
            <select
              value={weather}
              onChange={(e) => onWeatherChange(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="none">None</option>
              <option value="sun">Sun</option>
              <option value="rain">Rain</option>
              <option value="sand">Sand</option>
              <option value="snow">Snow</option>
            </select>
          </label>
          <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Toggle checked={tailwind} onChange={onTailwindChange} label="Tailwind" />
            Tailwind
          </span>
          <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Toggle checked={paralysis} onChange={onParalysisChange} label="Paralysis" />
            Paralysis
          </span>
          <span className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
            <Toggle checked={trickRoom} onChange={onTrickRoomChange} label="Trick Room" />
            Trick Room
          </span>
        </div>
        {speeds.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Add Pokémon to see their speed tiers.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {speeds.map((s) => (
              <li key={s.slug} className="flex items-center gap-2 text-sm">
                {s.sprite && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={s.sprite}
                    alt=""
                    width={28}
                    height={28}
                    loading="lazy"
                    className="h-7 w-7 shrink-0"
                  />
                )}
                <span className="w-28 shrink-0 truncate font-medium capitalize text-slate-900 dark:text-white">
                  {prettyName(s.name)}
                </span>
                <span className="w-8 shrink-0 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                  {s.speed}
                </span>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <span
                    className="block h-full rounded-full bg-blue-500"
                    style={{ width: `${(s.speed / maxSpeed) * 100}%` }}
                  />
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="EV Optimization">
        {filledCount === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Add Pokémon to see EV suggestions.
          </p>
        ) : (
          <ul className="space-y-3">
            {slots.map((slot, i) => {
              if (!slot.pokemon) return null;
              const suggestions = evSuggestions(slot);
              if (suggestions.length === 0) return null;
              return (
                <li key={slot.pokemon.slug}>
                  <p className="flex items-center gap-2 text-sm font-semibold capitalize text-slate-900 dark:text-white">
                    {slot.pokemon.sprites.front && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={slot.pokemon.sprites.front}
                        alt=""
                        width={24}
                        height={24}
                        loading="lazy"
                        className="h-6 w-6"
                      />
                    )}
                    {prettyName(slot.pokemon.name)}
                  </p>
                  <ul className="mt-1 space-y-1.5">
                    {suggestions.map((sug) => (
                      <li
                        key={sug.label}
                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <span className="text-slate-600 dark:text-slate-300">
                          🛡 {sug.label}: {sug.from} → {sug.to}{" "}
                          <span className="font-semibold text-emerald-600">
                            (+{sug.pct.toFixed(1)}%)
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onApplyEvs(i, sug.evs)}
                          className="rounded-full border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Apply
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel
        title="Tera Type Optimizer"
        right={
          <span className="text-sm text-slate-500 dark:text-slate-400">
            Defense score: {rating === null ? "—" : `${rating}/100`}
          </span>
        }
      >
        {filledCount === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Add Pokémon to see Tera suggestions.
          </p>
        ) : (
          <ul className="space-y-3">
            {slots.map((slot, i) => {
              if (!slot.pokemon) return null;
              const suggestions = teraSuggestions(slot, slots);
              if (suggestions.length === 0) return null;
              return (
                <li key={slot.pokemon.slug}>
                  <p className="flex items-center gap-2 text-sm font-semibold capitalize text-slate-900 dark:text-white">
                    {slot.pokemon.sprites.front && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={slot.pokemon.sprites.front}
                        alt=""
                        width={24}
                        height={24}
                        loading="lazy"
                        className="h-6 w-6"
                      />
                    )}
                    {prettyName(slot.pokemon.name)}
                  </p>
                  <ul className="mt-1 space-y-1.5">
                    {suggestions.map((sug) => (
                      <li
                        key={`${sug.kind}-${sug.type}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-sm"
                      >
                        <span className="min-w-0 flex-1 text-slate-600 dark:text-slate-300">
                          <TypeBadge type={sug.type} />{" "}
                          {sug.kind === "defense" ? (
                            <>
                              <span className="font-semibold text-emerald-600">
                                +{sug.score} def
                              </span>{" "}
                              fixes {sug.fixes.slice(0, 6).join(", ")}
                              {sug.fixes.length > 6 ? "…" : ""}
                            </>
                          ) : (
                            <>
                              <span className="font-semibold text-emerald-600">
                                +{sug.score.toFixed(1)} STAB
                              </span>{" "}
                              ({sug.moves.map((m) => prettyName(m)).join(", ")})
                            </>
                          )}
                        </span>
                        <button
                          type="button"
                          onClick={() => onApplyTera(i, sug.type)}
                          className="rounded-full border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Apply
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>

      <Panel title="Team Checklist">
        <div className="grid grid-cols-2 gap-4">
          {checklist.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {group.title}
              </h3>
              <ul className="mt-1.5 space-y-1">
                {group.items.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300"
                  >
                    <span
                      aria-hidden="true"
                      className={
                        item.done
                          ? "font-bold text-emerald-600"
                          : "font-bold text-slate-400"
                      }
                    >
                      {item.done ? "✓" : "✕"}
                    </span>
                    {item.label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}
