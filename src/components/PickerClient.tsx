"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { allNatures, allPokemonIndex } from "@/lib/data";
import {
  applyFilters,
  countActiveFilters,
  defaultFilters,
  filtersToQuery,
  type FilterState,
} from "@/lib/filters";
import FilterPanel from "./FilterPanel";
import PokemonCard, { type GeneratedPokemon } from "./PokemonCard";
import PokemonModal from "./PokemonModal";
import Toggle from "./Toggle";

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function randomNature(filters: FilterState): string {
  const pool =
    filters.natures.length > 0
      ? filters.natures
      : allNatures.map((n) => n.name);
  return pool[Math.floor(Math.random() * pool.length)];
}

function generateBatch(filters: FilterState): GeneratedPokemon[] {
  const pool = applyFilters(allPokemonIndex, filters);
  // No duplicates; if the pool is smaller than the requested count, the
  // whole pool is returned.
  const picked = shuffle(pool).slice(0, filters.count);
  return picked.map((entry) => ({
    entry,
    nature: randomNature(filters),
    shiny: false,
  }));
}

export default function PickerClient({
  initialFilters,
}: {
  initialFilters: FilterState;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  // Nothing is generated until the user presses Generate — the page opens
  // on an empty state, and filter changes alone never regenerate results.
  const [results, setResults] = useState<GeneratedPokemon[] | null>(null);
  const [showSprites, setShowSprites] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [modal, setModal] = useState<GeneratedPokemon | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pool = useMemo(() => applyFilters(allPokemonIndex, filters), [filters]);
  const activeCount = countActiveFilters(filters);

  const generate = useCallback((f: FilterState) => {
    setResults(generateBatch(f));
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const updateFilters = (next: FilterState) => {
    setFilters(next);
    const query = filtersToQuery(next).toString();
    router.replace(query ? `/?${query}` : "/", { scroll: false });
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    router.replace("/", { scroll: false });
  };

  const shareFilters = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link copied to clipboard!");
    } catch {
      showToast("Could not copy the link — copy the URL from the address bar.");
    }
  };

  const rerollOne = (index: number) => {
    setResults((current) => {
      if (!current) return current;
      const shown = new Set(current.map((r) => r.entry.slug));
      const candidates = pool.filter((p) => !shown.has(p.slug));
      // If the pool is no bigger than the batch, any pool member other
      // than the current card will do; otherwise keep the current card.
      const source =
        candidates.length > 0
          ? candidates
          : pool.filter((p) => p.slug !== current[index].entry.slug);
      if (source.length === 0) return current;
      const entry = source[Math.floor(Math.random() * source.length)];
      const next = [...current];
      next[index] = { entry, nature: randomNature(filters), shiny: false };
      return next;
    });
  };

  const toggleShiny = (index: number) => {
    setResults((current) =>
      current
        ? current.map((r, i) => (i === index ? { ...r, shiny: !r.shiny } : r))
        : current
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-80">
          <div className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-900/50 dark:bg-blue-950/40">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 text-blue-600 dark:text-blue-400"
              >
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Filters
              </h2>
              {activeCount > 0 && (
                <span className="ml-auto rounded-full bg-blue-600 px-2 py-0.5 text-xs font-semibold text-white">
                  {activeCount} active
                </span>
              )}
            </div>

            <FilterPanel filters={filters} onChange={updateFilters} />

            <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
                Display
              </h3>
              <div className="flex items-center justify-between gap-2 py-1.5 text-sm text-slate-700 dark:text-slate-200">
                <span>Show Sprites</span>
                <Toggle
                  checked={showSprites}
                  onChange={setShowSprites}
                  label="Show Sprites"
                />
              </div>
              <div className="flex items-center justify-between gap-2 py-1.5 text-sm text-slate-700 dark:text-slate-200">
                <span>🔊 Sound Effects</span>
                <Toggle
                  checked={soundEnabled}
                  onChange={setSoundEnabled}
                  label="Sound Effects"
                />
              </div>
            </section>

            <button
              type="button"
              onClick={shareFilters}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
              Share Filters
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Reset Filters
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => generate(filters)}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-bold text-white shadow transition hover:bg-blue-700 hover:shadow-lg"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            Generate Random Pokémon
          </button>

          <div className="mt-6">
            {results === null ? (
              <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                Press the Generate button to meet your random Pokémon! Use the
                filters on the left to shape the batch first.
              </p>
            ) : results.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                No pokémon match these filters — try loosening a filter or two
                and generate again.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {results.map((pokemon, index) => (
                  <PokemonCard
                    key={`${pokemon.entry.slug}-${index}`}
                    pokemon={pokemon}
                    showSprites={showSprites}
                    soundEnabled={soundEnabled}
                    onReroll={() => rerollOne(index)}
                    onToggleShiny={() => toggleShiny(index)}
                    onOpenDetails={() => setModal(pokemon)}
                  />
                ))}
              </div>
            )}
          </div>

          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            {pool.length.toLocaleString()} pokémon in the current pool · results
            only change when you press generate — changing filters updates the
            URL instantly.
          </p>
        </div>
      </div>

      {modal && (
        <PokemonModal
          pokemon={modal}
          soundEnabled={soundEnabled}
          onClose={() => setModal(null)}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-lg dark:bg-white dark:text-slate-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
