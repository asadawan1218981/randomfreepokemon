"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { allMoves, allPokemonIndex, getPokemonBySlug } from "@/lib/data";
import type { MoveInfo, PokemonEntry, PokemonStats } from "@/lib/pokemon-types";
import {
  prettyName,
  formatDexNumber,
  formatHeight,
  formatWeight,
} from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import { statBarColor, STAT_LABELS } from "@/components/tools/StatBars";
import learnsetsData from "../../../../data/learnsets.json";
import {
  GAME_VERSION_GROUPS,
  versionLabel,
} from "./versions";

const LEARNSETS = learnsetsData as Record<string, number[]>;
const MAX_COMPARE = 6;

const EGG_GROUP_LABELS: Record<string, string> = {
  monster: "Monster",
  water1: "Water 1",
  bug: "Bug",
  flying: "Flying",
  ground: "Field",
  fairy: "Fairy",
  plant: "Grass",
  humanshape: "Human-Like",
  water3: "Water 3",
  mineral: "Mineral",
  indeterminate: "Amorphous",
  water2: "Water 2",
  ditto: "Ditto",
  dragon: "Dragon",
  "no-eggs": "Undiscovered",
};

function eggGroupLabel(slug: string): string {
  return EGG_GROUP_LABELS[slug] ?? prettyName(slug);
}

/** Full learnset for a Pokémon, richest first. The baked data records no
 * version-group info, so this is the Pokémon's whole learnset regardless of
 * the chosen game version (the page says so plainly). */
function movesFor(entry: PokemonEntry): MoveInfo[] {
  const indices = LEARNSETS[entry.slug];
  if (indices && indices.length > 0) {
    return indices
      .map((i) => allMoves[i])
      .filter((m): m is MoveInfo => Boolean(m))
      .sort((a, b) => prettyName(a.name).localeCompare(prettyName(b.name)));
  }
  return (entry.moves ?? [])
    .map(
      (name) =>
        ({
          name,
          type: "",
          power: null,
          accuracy: null,
          damageClass: "status",
          pp: 0,
        }) as MoveInfo,
    )
    .sort((a, b) => prettyName(a.name).localeCompare(prettyName(b.name)));
}

function genderText(rate: number): string {
  if (rate === -1) return "Genderless";
  const female = (rate / 8) * 100;
  const male = 100 - female;
  return `♂ ${male % 1 === 0 ? male : male.toFixed(1)}% · ♀ ${
    female % 1 === 0 ? female : female.toFixed(1)
  }%`;
}

function damageClassLabel(dc: string): string {
  if (dc === "physical") return "Physical";
  if (dc === "special") return "Special";
  return "Status";
}

export default function ComparePokemonClient({
  initialSlugs,
  initialVersionId,
}: {
  initialSlugs: string[];
  initialVersionId: string;
}) {
  const router = useRouter();
  const [slugs, setSlugs] = useState<string[]>(initialSlugs);
  const [versionId, setVersionId] = useState<string>(initialVersionId);
  const [addOpen, setAddOpen] = useState(false);
  const [addQuery, setAddQuery] = useState("");
  const [versionOpen, setVersionOpen] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const addRef = useRef<HTMLDivElement>(null);
  const versionRef = useRef<HTMLDivElement>(null);

  const entries = useMemo(
    () =>
      slugs
        .map((slug) => getPokemonBySlug(slug))
        .filter((e): e is PokemonEntry => Boolean(e)),
    [slugs],
  );

  // Keep the address bar in sync so the Share link is always the live URL.
  useEffect(() => {
    const params = new URLSearchParams();
    if (slugs.length > 0) params.set("pokemon", slugs.join(","));
    if (versionId) params.set("version", versionId);
    const qs = params.toString();
    router.replace(
      qs ? `/tools/compare-pokemon?${qs}` : "/tools/compare-pokemon",
      { scroll: false },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugs, versionId]);

  // Close the dropdowns on an outside click.
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (addRef.current && !addRef.current.contains(e.target as Node)) {
        setAddOpen(false);
      }
      if (
        versionRef.current &&
        !versionRef.current.contains(e.target as Node)
      ) {
        setVersionOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const addResults = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    const pool = allPokemonIndex.filter((p) => !slugs.includes(p.slug));
    const filtered = q
      ? pool.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            prettyName(p.name).toLowerCase().includes(q) ||
            String(p.id) === q ||
            String(p.id).padStart(3, "0").startsWith(q),
        )
      : pool;
    return filtered.slice(0, 40);
  }, [addQuery, slugs]);

  const bestStats = useMemo(() => {
    const best = {} as Record<keyof PokemonStats, number>;
    for (const { key } of STAT_LABELS) {
      best[key] = Math.max(0, ...entries.map((e) => e.stats[key]));
    }
    return best;
  }, [entries]);

  const maxHeight = Math.max(0, ...entries.map((e) => e.height));
  const maxWeight = Math.max(0, ...entries.map((e) => e.weight));

  function addPokemon(slug: string) {
    if (slugs.length >= MAX_COMPARE || slugs.includes(slug)) return;
    setSlugs([...slugs, slug]);
    setAddQuery("");
    setAddOpen(false);
  }

  function removeAt(index: number) {
    setSlugs(slugs.filter((_, i) => i !== index));
  }

  function moveColumn(index: number, dir: -1 | 1) {
    const next = [...slugs];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setSlugs(next);
  }

  async function shareComparison() {
    const params = new URLSearchParams();
    if (slugs.length > 0) params.set("pokemon", slugs.join(","));
    params.set("version", versionId);
    const url = `${window.location.origin}/tools/compare-pokemon?${params.toString()}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareStatus("Link copied — it opens this exact comparison.");
    } catch {
      setShareStatus(`Copy this link: ${url}`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Pokémon to compare
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {slugs.length} of {MAX_COMPARE} selected
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Game version dropdown */}
          <div ref={versionRef} className="relative">
            <label
              htmlFor="game-version-button"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Game version
            </label>
            <button
              id="game-version-button"
              type="button"
              onClick={() => setVersionOpen((v) => !v)}
              aria-expanded={versionOpen}
              aria-haspopup="listbox"
              className="flex w-56 items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm font-medium text-slate-900 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
            >
              <span className="truncate">{versionLabel(versionId)}</span>
              <span aria-hidden="true" className="ml-2 text-slate-400">
                {versionOpen ? "⌃" : "⌄"}
              </span>
            </button>
            {versionOpen && (
              <div
                role="listbox"
                aria-label="Game version"
                className="absolute right-0 z-30 mt-1 max-h-96 w-72 overflow-auto rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900"
              >
                {GAME_VERSION_GROUPS.map((group) => (
                  <div key={group.generation}>
                    <p className="border-t border-slate-100 px-4 pt-3 pb-1 text-xs font-bold tracking-wide text-slate-500 uppercase first:border-t-0 dark:border-slate-800 dark:text-slate-400">
                      {group.generation}
                    </p>
                    {group.versions.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        role="option"
                        aria-selected={v.id === versionId}
                        onClick={() => {
                          setVersionId(v.id);
                          setVersionOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${
                          v.id === versionId
                            ? "bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {v.label}
                        {v.id === versionId && (
                          <span aria-hidden="true">✓</span>
                        )}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={shareComparison}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Share
          </button>
          {slugs.length > 0 && (
            <button
              type="button"
              onClick={() => setSlugs([])}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {shareStatus && (
        <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800 break-all dark:bg-blue-950 dark:text-blue-200">
          {shareStatus}
        </p>
      )}

      {/* Add Pokémon dropdown */}
      <div ref={addRef} className="relative w-fit">
        <button
          type="button"
          onClick={() => {
            if (slugs.length >= MAX_COMPARE) return;
            setAddOpen((o) => !o);
          }}
          aria-expanded={addOpen}
          aria-haspopup="listbox"
          disabled={slugs.length >= MAX_COMPARE}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          + Add Pokémon
        </button>
        {addOpen && (
          <div className="absolute left-0 z-30 mt-1 w-80 max-w-[90vw] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <div className="border-b border-slate-100 p-2 dark:border-slate-800">
              <input
                type="text"
                value={addQuery}
                onChange={(e) => setAddQuery(e.target.value)}
                placeholder="Search Pokémon…"
                autoComplete="off"
                autoFocus
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
            <ul
              role="listbox"
              aria-label="Pokémon to add"
              className="max-h-80 overflow-auto py-1"
            >
              {addResults.map((p) => (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => addPokemon(p.slug)}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    {p.sprites.front && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.sprites.front}
                        alt=""
                        width={40}
                        height={40}
                        loading="lazy"
                        className="h-10 w-10 shrink-0"
                      />
                    )}
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900 dark:text-white">
                      {prettyName(p.name)}
                      <span className="ml-2 text-slate-500">
                        {formatDexNumber(p.id)}
                      </span>
                    </span>
                    <span className="flex gap-1">
                      {p.types.map((t) => (
                        <span
                          key={t}
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                        >
                          {t}
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              ))}
              {addResults.length === 0 && (
                <li className="px-3 py-4 text-center text-sm text-slate-500">
                  No Pokémon match “{addQuery}”.
                </li>
              )}
            </ul>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900/50">
          <p className="font-semibold text-slate-900 dark:text-white">
            Pick up to {MAX_COMPARE} Pokémon to compare.
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            We&apos;ll line up their stats, breeding info, flavor data, and
            movesets in your chosen game version.
          </p>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {entries.map((entry, index) => {
            const moves = movesFor(entry);
            return (
              <article
                key={entry.slug}
                className="w-[300px] shrink-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                {/* Column header: reorder + remove */}
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveColumn(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${prettyName(entry.name)} left`}
                      className="rounded-md border border-slate-200 px-2 py-1 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => moveColumn(index, 1)}
                      disabled={index === entries.length - 1}
                      aria-label={`Move ${prettyName(entry.name)} right`}
                      className="rounded-md border border-slate-200 px-2 py-1 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      →
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAt(index)}
                    aria-label={`Remove ${prettyName(entry.name)}`}
                    className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
                  >
                    ✕
                  </button>
                </div>

                <div className="text-center">
                  {entry.sprites.official && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.sprites.official}
                      alt={prettyName(entry.name)}
                      width={144}
                      height={144}
                      loading="lazy"
                      className="mx-auto h-36 w-36"
                    />
                  )}
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                    {prettyName(entry.name)}{" "}
                    <span className="text-sm font-normal text-slate-500">
                      {formatDexNumber(entry.id)}
                    </span>
                  </h3>
                  <p className="mt-1 flex justify-center gap-1">
                    {entry.types.map((t) => (
                      <span
                        key={t}
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                      >
                        {t}
                      </span>
                    ))}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {entry.category} · Gen {entry.generation}
                  </p>
                  <p className="mt-2">
                    <Link
                      href={`/know-your-pokemon/${entry.slug}`}
                      className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      About {prettyName(entry.name)} →
                    </Link>
                  </p>
                </div>

                {/* Stats */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">
                    Base stat total: {entry.total}
                  </p>
                  <dl className="space-y-2">
                    {STAT_LABELS.map(({ key, label }) => {
                      const value = entry.stats[key];
                      const isBest =
                        entries.length > 1 && value === bestStats[key];
                      return (
                        <div
                          key={key}
                          className="grid grid-cols-[4.5rem_2rem_1fr] items-center gap-2 text-sm"
                        >
                          <dt className="text-slate-600 dark:text-slate-300">
                            {label}
                          </dt>
                          <dd
                            className={`font-semibold tabular-nums ${
                              isBest
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-slate-900 dark:text-white"
                            }`}
                          >
                            {value}
                          </dd>
                          <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                            <div
                              className={`h-full rounded-full ${statBarColor(value)}`}
                              style={{
                                width: `${Math.min(100, (value / 255) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </dl>
                  {entries.length > 1 && (
                    <p className="mt-2 text-xs text-slate-500">
                      Green numbers are the best of the Pokémon being compared.
                    </p>
                  )}
                </div>

                {/* Abilities */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Abilities
                  </h4>
                  <ul className="mt-1 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {entry.abilities.map((ab) => (
                      <li key={ab.name}>
                        {prettyName(ab.name)}
                        {ab.isHidden ? " (Hidden)" : ""}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Breeding info */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Breeding
                  </h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Egg groups:{" "}
                    {entry.eggGroups.length > 0
                      ? entry.eggGroups.map(eggGroupLabel).join(", ")
                      : "—"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Gender: {genderText(entry.genderRate)}
                  </p>
                </div>

                {/* Flavor data */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Flavor
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {entry.flavorText || "No Pokédex entry stored for this form."}
                  </p>
                </div>

                {/* Size comparison */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Size
                  </h4>
                  <div className="mt-2 space-y-2 text-sm">
                    <div>
                      <p className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Height</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {formatHeight(entry.height)}
                          {entries.length > 1 &&
                            entry.height === maxHeight &&
                            " · tallest here"}
                        </span>
                      </p>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{
                            width: `${maxHeight > 0 ? (entry.height / maxHeight) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      <p className="flex justify-between text-slate-600 dark:text-slate-300">
                        <span>Weight</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {formatWeight(entry.weight)}
                          {entries.length > 1 &&
                            entry.weight === maxWeight &&
                            " · heaviest here"}
                        </span>
                      </p>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className="h-full rounded-full bg-blue-500"
                          style={{
                            width: `${maxWeight > 0 ? (entry.weight / maxWeight) * 100 : 0}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Moveset */}
                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Moveset in {versionLabel(versionId)} ({moves.length} moves)
                  </h4>
                  <ul className="mt-2 max-h-72 space-y-1 overflow-auto pr-1">
                    {moves.map((m) => (
                      <li
                        key={m.name}
                        className="flex items-center justify-between gap-2 rounded-md bg-slate-50 px-2 py-1.5 text-sm dark:bg-slate-800/60"
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          {m.type ? (
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${typeBadgeClass(m.type)}`}
                            >
                              {m.type}
                            </span>
                          ) : null}
                          <span className="truncate font-medium text-slate-800 dark:text-slate-100">
                            {prettyName(m.name)}
                          </span>
                        </span>
                        <span className="shrink-0 text-xs text-slate-500">
                          {m.power !== null && m.power !== undefined
                            ? `${m.power} PWR`
                            : damageClassLabel(m.damageClass)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    Shown from {prettyName(entry.name)}&apos;s full learnset.
                    This site does not store which game version each move was
                    learned in, so the list stays the same across versions.
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
