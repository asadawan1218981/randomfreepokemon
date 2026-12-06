"use client";

import { useEffect, useState } from "react";
import {
  TYPE_ORDER,
  TYPE_SHORT,
  defensiveProfile,
  multiplier,
} from "@/lib/type-chart";
import { typeBadgeClass } from "@/lib/type-colors";

type ViewMode = "matrix" | "details";
type Perspective = "attacking" | "defending";

const SETTINGS_KEY = "rpp-type-chart-settings";

interface Settings {
  viewMode: ViewMode;
  perspective: Perspective;
  showNames: boolean;
  primary: string;
  secondary: string | null;
}

const DEFAULTS: Settings = {
  viewMode: "matrix",
  perspective: "attacking",
  showNames: true,
  primary: "flying",
  secondary: "normal",
};

function cellClass(mult: number): string {
  switch (mult) {
    case 2:
      return "bg-green-100 font-bold text-green-700 dark:bg-green-900/60 dark:text-green-200";
    case 0.5:
      return "bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-200";
    case 0:
      return "bg-slate-800 font-bold text-white dark:bg-black dark:text-slate-200";
    default:
      return "bg-white text-slate-400 dark:bg-slate-900 dark:text-slate-500";
  }
}

function cellLabel(mult: number): string {
  if (mult === 2) return "2";
  if (mult === 0.5) return "½";
  if (mult === 0) return "0";
  return "1";
}

function TypeBadge({ type, showNames }: { type: string; showNames: boolean }) {
  return (
    <span
      title={type}
      className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${typeBadgeClass(type)}`}
    >
      {showNames ? type : TYPE_SHORT[type] ?? type.slice(0, 3)}
    </span>
  );
}

function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
      <div className="mt-2 flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={value === opt.value}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
              value === opt.value
                ? "bg-white font-semibold text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function TypeChartClient() {
  // Deterministic defaults for prerender; saved settings load on mount.
  const [viewMode, setViewMode] = useState<ViewMode>(DEFAULTS.viewMode);
  const [perspective, setPerspective] = useState<Perspective>(DEFAULTS.perspective);
  const [showNames, setShowNames] = useState(DEFAULTS.showNames);
  const [primary, setPrimary] = useState(DEFAULTS.primary);
  const [secondary, setSecondary] = useState<string | null>(DEFAULTS.secondary);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<Settings>;
      if (saved.viewMode === "matrix" || saved.viewMode === "details") setViewMode(saved.viewMode);
      if (saved.perspective === "attacking" || saved.perspective === "defending")
        setPerspective(saved.perspective);
      if (typeof saved.showNames === "boolean") setShowNames(saved.showNames);
      if (typeof saved.primary === "string" && TYPE_ORDER.includes(saved.primary as (typeof TYPE_ORDER)[number]))
        setPrimary(saved.primary);
      if (
        saved.secondary === null ||
        (typeof saved.secondary === "string" &&
          TYPE_ORDER.includes(saved.secondary as (typeof TYPE_ORDER)[number]))
      )
        setSecondary(saved.secondary);
    } catch {
      /* corrupt saved settings — keep defaults. */
    }
  }, []);

  useEffect(() => {
    try {
      const settings: Settings = { viewMode, perspective, showNames, primary, secondary };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }, [viewMode, perspective, showNames, primary, secondary]);

  const resetSettings = () => {
    setViewMode(DEFAULTS.viewMode);
    setPerspective(DEFAULTS.perspective);
    setShowNames(DEFAULTS.showNames);
    setPrimary(DEFAULTS.primary);
    setSecondary(DEFAULTS.secondary);
    try {
      localStorage.removeItem(SETTINGS_KEY);
    } catch {
      /* ignore */
    }
  };

  // In defending perspective the matrix is transposed: rows defend, columns attack.
  const rows = TYPE_ORDER;
  const cols = TYPE_ORDER;
  const cell = (row: string, col: string) =>
    perspective === "attacking" ? multiplier(row, col) : multiplier(col, row);

  const profile = defensiveProfile(primary, secondary);

  return (
    <div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Controls */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:sticky lg:top-4">
          <div className="space-y-5">
            <Segmented
              label="View Mode"
              options={[
                { value: "matrix", label: "Matrix" },
                { value: "details", label: "Details" },
              ]}
              value={viewMode}
              onChange={setViewMode}
            />
            <Segmented
              label="Chart Perspective"
              options={[
                { value: "attacking", label: "Attacking" },
                { value: "defending", label: "Defending" },
              ]}
              value={perspective}
              onChange={setPerspective}
            />
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Show Type Names
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={showNames}
                aria-label="Show type names"
                onClick={() => setShowNames((v) => !v)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                  showNames ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                    showNames ? "left-[22px]" : "left-0.5"
                  }`}
                />
              </button>
            </div>
            <button
              type="button"
              onClick={resetSettings}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              ↺ Reset Settings
            </button>
          </div>
        </aside>

        {/* Matrix / Details */}
        <div className="min-w-0">
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-4 w-4 rounded bg-green-100 dark:bg-green-900/60" /> 2
              super effective
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-4 w-4 rounded bg-white ring-1 ring-slate-300 dark:bg-slate-900" />{" "}
              1 normal damage
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-4 w-4 rounded bg-red-100 dark:bg-red-900/50" /> ½
              not very effective
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-4 w-4 rounded bg-slate-800" /> 0 no effect
            </span>
          </div>

          {viewMode === "matrix" ? (
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 shadow-sm dark:border-slate-800">
              <table className="min-w-full border-collapse text-center text-sm">
                <caption className="sr-only">
                  pokémon type effectiveness chart:{" "}
                  {perspective === "attacking"
                    ? "attacking types in rows, defending types in columns"
                    : "defending types in rows, attacking types in columns"}
                </caption>
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="sticky left-0 bg-slate-100 p-2 text-left dark:bg-slate-800"
                    >
                      <span className="text-xs font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
                        {perspective === "attacking"
                          ? "attack ↓ · defend →"
                          : "defend ↓ · attack →"}
                      </span>
                    </th>
                    {cols.map((t) => (
                      <th key={t} scope="col" className="bg-slate-100 p-1 dark:bg-slate-800">
                        <TypeBadge type={t} showNames={showNames} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row}>
                      <th
                        scope="row"
                        className="sticky left-0 bg-slate-100 p-1 text-left dark:bg-slate-800"
                      >
                        <TypeBadge type={row} showNames={showNames} />
                      </th>
                      {cols.map((col) => {
                        const mult = cell(row, col);
                        return (
                          <td
                            key={col}
                            className={`border border-slate-100 px-1 py-2 dark:border-slate-800 ${cellClass(mult)}`}
                          >
                            {cellLabel(mult)}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((row) => {
                const strong = cols.filter((c) => cell(row, c) === 2);
                const weak = cols.filter((c) => cell(row, c) === 0.5);
                const immune = cols.filter((c) => cell(row, c) === 0);
                return (
                  <article
                    key={row}
                    className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                      <TypeBadge type={row} showNames />
                      <span className="capitalize">{row}</span>
                    </h3>
                    <div className="mt-3 space-y-3 text-sm">
                      <div>
                        <p className="font-semibold text-green-700 dark:text-green-300">
                          {perspective === "attacking"
                            ? "Super effective against"
                            : "Weak to"}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {strong.length > 0 ? (
                            strong.map((t) => <TypeBadge key={t} type={t} showNames />)
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="font-semibold text-red-600 dark:text-red-300">
                          {perspective === "attacking"
                            ? "Not very effective against"
                            : "Resists"}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {weak.length > 0 ? (
                            weak.map((t) => <TypeBadge key={t} type={t} showNames />)
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-700 dark:text-slate-200">
                          {perspective === "attacking" ? "No effect against" : "Immune to"}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {immune.length > 0 ? (
                            immune.map((t) => <TypeBadge key={t} type={t} showNames />)
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            tip: a pokémon with two types multiplies both matchups together — so a
            fire/flying pokémon takes 4× damage from rock, but is immune to ground.
            see the type defences on any{" "}
            <a href="/know-your-pokemon" className="underline">
              pokédex page
            </a>{" "}
            for the full breakdown.
          </p>
        </div>
      </div>

      {/* Dual Type Analysis */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Dual Type Analysis
        </h2>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Primary Type
            </h3>
            <div className="mt-2 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              {TYPE_ORDER.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPrimary(t)}
                  aria-pressed={primary === t}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${typeBadgeClass(t)} ${
                    primary === t
                      ? "ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900"
                      : "opacity-90 hover:opacity-100"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Secondary Type
            </h3>
            <div className="mt-2 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setSecondary(null)}
                aria-pressed={secondary === null}
                className={`rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 transition dark:bg-slate-700 dark:text-slate-200 ${
                  secondary === null
                    ? "ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900"
                    : "opacity-90 hover:opacity-100"
                }`}
              >
                None
              </button>
              {TYPE_ORDER.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSecondary(t)}
                  aria-pressed={secondary === t}
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${typeBadgeClass(t)} ${
                    secondary === t
                      ? "ring-2 ring-slate-900 ring-offset-2 dark:ring-white dark:ring-offset-slate-900"
                      : "opacity-90 hover:opacity-100"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <TypeBadge type={primary} showNames />
            {secondary && (
              <>
                <span className="text-slate-400">/</span>
                <TypeBadge type={secondary} showNames />
              </>
            )}
            <span>Defensive Profile</span>
          </h3>
          {secondary === null && (
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Single type — pick a secondary type above to see the combined
              dual-type profile.
            </p>
          )}
          <div className="mt-4 space-y-4">
            {profile.map(
              (group) =>
                group.types.length > 0 && (
                  <div key={group.mult}>
                    <p
                      className={`text-sm font-bold ${
                        group.mult >= 2
                          ? "text-red-600 dark:text-red-400"
                          : group.mult === 0
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-700 dark:text-slate-200"
                      }`}
                    >
                      {group.label}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {group.types.map((t) => (
                        <TypeBadge key={t} type={t} showNames />
                      ))}
                    </div>
                  </div>
                ),
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
