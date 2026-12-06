"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { allNatures } from "@/lib/data";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";
import PokemonSelect from "@/components/tools/PokemonSelect";
import Toggle from "@/components/Toggle";
import {
  CHARACTERISTICS,
  GENERATIONS,
  STAT_KEYS,
  STAT_LABELS,
  STAT_SHORT,
  bandFor,
  computeIvRanges,
  formatIvSet,
  multipliersForNature,
  type Characteristic,
  type IvCalcOutput,
  type StatKey,
} from "./iv-math";

type StatInput = Record<StatKey, string>;

interface StatRow {
  id: number;
  level: string;
  values: StatInput;
}

const EMPTY_VALUES: StatInput = {
  hp: "",
  attack: "",
  defense: "",
  specialAttack: "",
  specialDefense: "",
  speed: "",
};

const EMPTY_EVS: Record<StatKey, number> = {
  hp: 0,
  attack: 0,
  defense: 0,
  specialAttack: 0,
  specialDefense: 0,
  speed: 0,
};

const MAX_ROWS = 5;

function emptyRow(id: number): StatRow {
  return { id, level: "", values: { ...EMPTY_VALUES } };
}

const BAND_BADGE: Record<string, string> = {
  exact:
    "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  narrow:
    "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  wide: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  "very-wide": "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  none: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const BAND_BAR: Record<string, string> = {
  exact: "bg-green-500",
  narrow: "bg-green-500",
  wide: "bg-amber-500",
  "very-wide": "bg-red-500",
  none: "bg-slate-300 dark:bg-slate-600",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white";

export default function IvCalculatorClient() {
  const [pokemon, setPokemon] = useState<PokemonEntry | null>(null);
  const [generation, setGeneration] = useState(9);
  const [nature, setNature] = useState("");
  const [characteristic, setCharacteristic] = useState("");
  const [inputEvs, setInputEvs] = useState(false);
  const [evs, setEvs] = useState<Record<StatKey, number>>({ ...EMPTY_EVS });
  const [rows, setRows] = useState<StatRow[]>([emptyRow(1), emptyRow(2)]);
  const [results, setResults] = useState<IvCalcOutput | null>(null);
  const nextRowId = useRef(3);

  // Any change to the inputs makes the shown results stale.
  useEffect(() => {
    setResults(null);
  }, [pokemon, generation, nature, characteristic, inputEvs, evs, rows]);

  const evTotal = useMemo(
    () => STAT_KEYS.reduce((sum, k) => sum + evs[k], 0),
    [evs]
  );

  const parsedRows = useMemo(
    () =>
      rows.map((row) => {
        const level = Number(row.level);
        const validLevel =
          row.level.trim() !== "" &&
          Number.isInteger(level) &&
          level >= 1 &&
          level <= 100;
        const values: Partial<Record<StatKey, number>> = {};
        for (const key of STAT_KEYS) {
          const raw = row.values[key].trim();
          if (raw === "") continue;
          const v = Number(raw);
          if (Number.isInteger(v) && v >= 0) values[key] = v;
        }
        return {
          row,
          level: validLevel ? level : null,
          values,
          usable: validLevel && Object.keys(values).length > 0,
        };
      }),
    [rows]
  );

  const canCalculate = pokemon !== null && parsedRows.some((r) => r.usable);

  function setRowValue(id: number, key: StatKey, value: string) {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, values: { ...r.values, [key]: value } } : r
      )
    );
  }

  function setRowLevel(id: number, value: string) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, level: value } : r))
    );
  }

  function removeRow(id: number) {
    setRows((prev) => (prev.length <= 1 ? prev : prev.filter((r) => r.id !== id)));
  }

  function addRow() {
    setRows((prev) => {
      if (prev.length >= MAX_ROWS) return prev;
      const id = nextRowId.current;
      nextRowId.current += 1;
      return [...prev, emptyRow(id)];
    });
  }

  function setEv(key: StatKey, value: number) {
    setEvs((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(252, Number.isNaN(value) ? 0 : value)),
    }));
  }

  function calculate() {
    if (!pokemon || !canCalculate) return;
    const observations: Record<StatKey, { level: number; value: number }[]> = {
      hp: [],
      attack: [],
      defense: [],
      specialAttack: [],
      specialDefense: [],
      speed: [],
    };
    for (const parsed of parsedRows) {
      if (!parsed.usable || parsed.level === null) continue;
      for (const key of STAT_KEYS) {
        const v = parsed.values[key];
        if (v !== undefined) {
          observations[key].push({ level: parsed.level, value: v });
        }
      }
    }
    const natureInfo = allNatures.find((n) => n.name === nature) ?? null;
    const char: Characteristic | null = characteristic
      ? (() => {
          const [stat, remainder] = characteristic.split(":");
          return (
            CHARACTERISTICS.find(
              (c) => c.stat === stat && c.remainder === Number(remainder)
            ) ?? null
          );
        })()
      : null;
    setResults(
      computeIvRanges({
        baseStats: pokemon.stats,
        isShedinja: pokemon.slug === "shedinja",
        natureMults: multipliersForNature(natureInfo),
        evs: inputEvs ? evs : { ...EMPTY_EVS },
        observations,
        characteristic: char,
      })
    );
  }

  function reset() {
    setPokemon(null);
    setGeneration(9);
    setNature("");
    setCharacteristic("");
    setInputEvs(false);
    setEvs({ ...EMPTY_EVS });
    setRows([emptyRow(1), emptyRow(2)]);
    nextRowId.current = 3;
    setResults(null);
  }

  const exactCount = results
    ? results.results.filter((r) => r.ivs !== null && r.ivs.length === 1).length
    : 0;
  const narrowedCount = results
    ? results.results.filter(
        (r) => r.ivs !== null && r.ivs.length > 1 && r.ivs.length <= 8
      ).length
    : 0;
  const wideCount = results
    ? results.results.filter((r) => r.ivs !== null && r.ivs.length > 8).length
    : 0;

  return (
    <div className="space-y-6">
      {/* Top card: Pokémon, Nature, Generation, Characteristic, Input EVs? */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-5">
            <PokemonSelect
              id="iv-pokemon"
              label="Pokémon"
              value={pokemon}
              onChange={setPokemon}
              placeholder="Select a Pokémon..."
            />
            <div>
              <label
                htmlFor="iv-generation"
                className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Generation
              </label>
              <select
                id="iv-generation"
                value={generation}
                onChange={(e) => setGeneration(Number(e.target.value))}
                className={inputClass}
              >
                {GENERATIONS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <Toggle
                checked={inputEvs}
                onChange={setInputEvs}
                label="Input EVs?"
              />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                Input EVs?
              </span>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label
                htmlFor="iv-nature"
                className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Nature
              </label>
              <select
                id="iv-nature"
                value={nature}
                onChange={(e) => setNature(e.target.value)}
                className={`${inputClass} capitalize`}
              >
                <option value="">(Ignore Nature)</option>
                {[...allNatures]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((n) => (
                    <option key={n.name} value={n.name}>
                      {n.name}
                      {n.increasedStat
                        ? ` (+${n.increasedStat}, −${n.decreasedStat})`
                        : " (neutral)"}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="iv-characteristic"
                className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                Characteristic
              </label>
              <select
                id="iv-characteristic"
                value={characteristic}
                onChange={(e) => setCharacteristic(e.target.value)}
                className={inputClass}
              >
                <option value="">(Ignore)</option>
                {STAT_KEYS.map((stat) => (
                  <optgroup key={stat} label={`${STAT_LABELS[stat]} is highest`}>
                    {CHARACTERISTICS.filter((c) => c.stat === stat).map((c) => (
                      <option
                        key={`${c.stat}:${c.remainder}`}
                        value={`${c.stat}:${c.remainder}`}
                      >
                        {c.text}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                The line on the summary screen, e.g. “Loves to eat” — it tells
                you which stat has the highest IV.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats table: one row per level, plus an EV row when enabled */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-y-2 text-sm">
            <thead>
              <tr className="text-center text-slate-500 dark:text-slate-400">
                <th className="w-20 px-1 font-medium">Lv.</th>
                {STAT_KEYS.map((key) => (
                  <th key={key} className="px-1 font-medium">
                    {STAT_SHORT[key]}
                  </th>
                ))}
                <th className="w-10 px-1" aria-label="Remove row" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="px-1">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={row.level}
                      onChange={(e) => setRowLevel(row.id, e.target.value)}
                      placeholder="Lv"
                      aria-label="Level"
                      className={`${inputClass} px-2 py-2 text-center tabular-nums`}
                    />
                  </td>
                  {STAT_KEYS.map((key) => (
                    <td key={key} className="px-1">
                      <input
                        type="number"
                        min={0}
                        value={row.values[key]}
                        onChange={(e) =>
                          setRowValue(row.id, key, e.target.value)
                        }
                        placeholder="—"
                        aria-label={`${STAT_LABELS[key]} at level ${row.level || "?"}`}
                        className={`${inputClass} px-2 py-2 text-center tabular-nums`}
                      />
                    </td>
                  ))}
                  <td className="px-1 text-center">
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      disabled={rows.length <= 1}
                      aria-label="Remove this level"
                      className="rounded-md px-2 py-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
              {inputEvs && (
                <tr>
                  <td className="px-1 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                    EVs
                  </td>
                  {STAT_KEYS.map((key) => (
                    <td key={key} className="px-1">
                      <input
                        type="number"
                        min={0}
                        max={252}
                        value={evs[key]}
                        onChange={(e) => setEv(key, Number(e.target.value))}
                        aria-label={`${STAT_LABELS[key]} EVs`}
                        className={`${inputClass} border-blue-200 bg-blue-50/50 px-2 py-2 text-center tabular-nums dark:border-blue-900 dark:bg-blue-950/40`}
                      />
                    </td>
                  ))}
                  <td className="px-1" />
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={addRow}
            disabled={rows.length >= MAX_ROWS}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            + Add a Level
          </button>
          {inputEvs && (
            <p
              className={`text-sm ${evTotal > 510 ? "font-semibold text-amber-600 dark:text-amber-400" : "text-slate-500 dark:text-slate-400"}`}
            >
              EV total: {evTotal} / 510
              {evTotal > 510 &&
                " — a Pokémon can't have more than 510 EVs in total, so check your numbers."}
            </p>
          )}
          {!pokemon && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Pick a Pokémon above — its base stats fill in automatically.
            </p>
          )}
        </div>
      </section>

      {/* Calculate / Reset */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={calculate}
          disabled={!canCalculate}
          className="flex-1 rounded-lg bg-blue-600 px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          🧮 Calculate!
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-base font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ⟳ Reset
        </button>
      </div>
      {!canCalculate && pokemon && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Type a level and at least one stat from the summary screen, then
          press Calculate!
        </p>
      )}

      {/* Results */}
      {results && pokemon && (
        <section
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900"
        >
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Possible IVs for {prettyName(pokemon.name)}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {exactCount > 0 || narrowedCount > 0 || wideCount > 0 ? (
              <>
                {exactCount} exact · {narrowedCount} partly narrowed ·{" "}
                {wideCount} still wide.
              </>
            ) : (
              <>No stat was narrowed down yet — enter a stat above.</>
            )}{" "}
            {nature === "" &&
              "Nature was ignored, so each stat was checked with ×0.9, ×1.0 and ×1.1."}
          </p>

          {results.characteristicConflict && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              The Characteristic you picked doesn&apos;t fit these stats, so
              it was left out of the results below — check the Characteristic
              on the summary screen and try again.
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-green-500" />
              Green: 1–2 possible IVs — exact or nearly exact
            </span>
            <span>
              <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />
              Amber: 3–8 possible IVs — partly narrowed
            </span>
            <span>
              <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-red-500" />
              Red: 9+ possible IVs — still wide
            </span>
          </div>

          <ul className="mt-4 space-y-4">
            {results.results.map((r) => {
              const band = r.impossible
                ? "very-wide"
                : r.fixedHp
                  ? "none"
                  : bandFor(r.ivs);
              const lo = r.ivs && r.ivs.length > 0 ? r.ivs[0] : null;
              const hi =
                r.ivs && r.ivs.length > 0 ? r.ivs[r.ivs.length - 1] : null;
              return (
                <li key={r.key}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                      {STAT_LABELS[r.key]}{" "}
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        (base {r.base})
                      </span>
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-sm font-bold ${BAND_BADGE[band]}`}
                    >
                      {r.impossible
                        ? "No match — check your inputs"
                        : r.fixedHp
                          ? "Always 1 — HP IV can't be read"
                          : r.ivs === null
                            ? "Any (0–31)"
                            : formatIvSet(r.ivs)}
                    </span>
                  </div>
                  <div className="relative mt-1.5 h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                    {lo !== null && hi !== null && (
                      <div
                        className={`absolute top-0 h-full rounded-full ${BAND_BAR[band]}`}
                        style={{
                          left: `${(lo / 32) * 100}%`,
                          width: `${((hi - lo + 1) / 32) * 100}%`,
                        }}
                      />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {r.impossible
                      ? "No IV from 0 to 31 gives the stat you entered — the level, Nature or EVs may be wrong."
                      : r.fixedHp
                        ? "Shedinja always has 1 HP, whatever its IVs, so the HP IV can't be worked out from its HP stat."
                        : r.observed.length > 0
                          ? `From ${r.observed
                              .map((o) => `Lv. ${o.level}: ${o.value}`)
                              .join(" · ")}`
                          : r.fromCharacteristicOnly
                            ? "Narrowed by the Characteristic only — enter this stat above to pin it down further."
                            : "Enter this stat above to narrow it down."}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Formula — HP: ⌊(2 × Base + IV + ⌊EV/4⌋) × Level / 100⌋ + Level +
            10. Other stats: ⌊(⌊(2 × Base + IV + ⌊EV/4⌋) × Level / 100⌋ + 5) ×
            Nature⌋, where Nature is 1.1, 0.9 or 1.0. The formula is the same
            in every generation from Gen 3 on. A single stat at a low level
            usually leaves a range of IVs — the higher the level, and the more
            levels you enter, the tighter the range gets.
          </p>
        </section>
      )}
    </div>
  );
}
