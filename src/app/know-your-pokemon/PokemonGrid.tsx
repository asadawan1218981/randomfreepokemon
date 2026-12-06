"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { allPokemonIndex } from "@/lib/data";
import { formatDexNumber, prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";

const GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

const REGION_BY_GEN: Record<number, string> = {
  1: "Kanto",
  2: "Johto",
  3: "Hoenn",
  4: "Sinnoh",
  5: "Unova",
  6: "Kalos",
  7: "Alola",
  8: "Galar",
  9: "Paldea",
};

export default function PokemonGrid() {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [generation, setGeneration] = useState<number | null>(null);
  const debounceRef = useRef<number | undefined>(undefined);

  function onSearch(value: string) {
    setQuery(value);
    window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(
      () => setDebounced(value.trim().toLowerCase()),
      200
    );
  }

  const results = useMemo(() => {
    let list = allPokemonIndex.filter((p) => p.isDefault);
    if (generation !== null) {
      list = list.filter((p) => p.generation === generation);
    }
    if (debounced) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(debounced) ||
          p.slug.toLowerCase().includes(debounced) ||
          p.types.some((t) => t.toLowerCase().includes(debounced))
      );
    }
    return list;
  }, [debounced, generation]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="pokedex-search" className="sr-only">
          search pokémon
        </label>
        <input
          id="pokedex-search"
          type="search"
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="search by name or type…"
          className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="filter by generation">
          <button
            type="button"
            onClick={() => setGeneration(null)}
            aria-pressed={generation === null}
            className={`rounded-full px-3 py-1 text-sm font-medium ${
              generation === null
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            }`}
          >
            all
          </button>
          {GENERATIONS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGeneration(g)}
              aria-pressed={generation === g}
              title={REGION_BY_GEN[g]}
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                generation === g
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              gen {g}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
        showing {results.length} pokémon
        {generation !== null ? ` from generation ${generation} (${REGION_BY_GEN[generation]})` : ""}
        {debounced ? ` matching “${debounced}”` : ""}
      </p>

      {results.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
          no pokémon found — try a different name or type, or clear the
          generation filter.
        </p>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {results.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/know-your-pokemon/${p.slug}`}
                className="block rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
              >
                {p.sprites.official ? (
                  <img
                    src={p.sprites.official}
                    alt={prettyName(p.name)}
                    loading="lazy"
                    width={120}
                    height={120}
                    className="mx-auto h-28 w-28 object-contain"
                  />
                ) : (
                  <span className="mx-auto flex h-28 w-28 items-center justify-center text-4xl text-slate-300">
                    ?
                  </span>
                )}
                <span className="mt-1 block text-xs text-slate-400 dark:text-slate-500">
                  {formatDexNumber(p.id)}
                </span>
                <span className="block truncate font-semibold">
                  {prettyName(p.name)}
                </span>
                <span className="mt-1.5 flex flex-wrap justify-center gap-1">
                  {p.types.map((t) => (
                    <span
                      key={t}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${typeBadgeClass(t)}`}
                    >
                      {t}
                    </span>
                  ))}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
