"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName, formatDexNumber } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import { TYPE_ORDER } from "@/lib/type-chart";
import Toggle from "@/components/Toggle";
import {
  CHART_BOXES,
  CHART_STORAGE_KEY,
  FILLABLE_BOXES,
  FUN_BOXES,
  TOURNAMENT_STORAGE_KEY,
  boxLabel,
  boxUnfillableReason,
  eligibleForBox,
  exportChartPng,
  getEntry,
  isBoxFillable,
  randomEligible,
  shuffle,
  tournamentCategories,
  typeHex,
  type BoxDef,
} from "./favorites";

const BATCH_SIZE = 4;
const COUNT_OPTIONS = [1, 3, 5, 10];

type Tab = "chart" | "tournament" | "favorites";

interface TourneyState {
  pool: PokemonEntry[];
  batch: PokemonEntry[];
  selected: string | null;
  found: PokemonEntry[];
  target: number;
  done: boolean;
  poolExhausted: boolean;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      return true;
    } catch {
      return false;
    }
  }
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** One chart box: the picked Pokémon's sprite, or a "+" to pick one. */
function ChartCell({
  box,
  slug,
  onOpen,
  onRandom,
  className = "aspect-square",
}: {
  box: BoxDef;
  slug: string | undefined;
  onOpen: (box: BoxDef) => void;
  onRandom: (box: BoxDef) => void;
  className?: string;
}) {
  const entry = slug ? getEntry(slug) : undefined;
  const hex =
    box.kind === "type-gen" ? typeHex(box.type) : "#2563eb";
  const reason = boxUnfillableReason(box);
  if (reason) {
    // No Pokémon can ever fill this box (Dark · Gen 1: the Dark type did
    // not exist in Generation 1). Show it greyed out, not clickable.
    return (
      <div
        className={`relative flex items-center justify-center rounded-lg border opacity-50 ${className}`}
        style={{ backgroundColor: `${hex}26`, borderColor: `${hex}66` }}
        title={reason}
      >
        <span aria-hidden="true" className="text-lg text-slate-400">–</span>
        <span className="sr-only">{reason}</span>
      </div>
    );
  }
  return (
    <div
      className={`relative rounded-lg border ${className}`}
      style={{ backgroundColor: `${hex}26`, borderColor: `${hex}66` }}
    >
      <button
        type="button"
        onClick={() => onOpen(box)}
        aria-label={
          entry
            ? `${boxLabel(box)}: ${prettyName(entry.name)} — tap to change`
            : `${boxLabel(box)} — tap to pick a Pokémon`
        }
        title={entry ? prettyName(entry.name) : boxLabel(box)}
        className="absolute inset-0 flex items-center justify-center rounded-lg p-1 transition hover:bg-white/40 dark:hover:bg-white/10"
      >
        {entry?.sprites.official ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={entry.sprites.official}
            alt={prettyName(entry.name)}
            width={96}
            height={96}
            loading="lazy"
            className="h-full max-h-16 w-full max-w-16 object-contain sm:max-h-20 sm:max-w-20"
          />
        ) : (
          <span aria-hidden="true" className="text-2xl font-light text-slate-400">
            +
          </span>
        )}
      </button>
      <button
        type="button"
        onClick={() => onRandom(box)}
        aria-label={`Pick a random Pokémon for ${boxLabel(box)}`}
        title="Pick at random"
        className="absolute right-0.5 top-0.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[11px] shadow-sm transition hover:scale-110 dark:bg-slate-800/90"
      >
        🎲
      </button>
    </div>
  );
}

export default function FavoritePickerClient() {
  const [tab, setTab] = useState<Tab>("chart");
  const [hydrated, setHydrated] = useState(false);
  const [chart, setChart] = useState<Record<string, string>>({});
  const [favorites, setFavorites] = useState<string[]>([]);
  const [chartOpen, setChartOpen] = useState(false);
  const [activeBox, setActiveBox] = useState<BoxDef | null>(null);
  const [boxSearch, setBoxSearch] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [importNote, setImportNote] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  // Tournament state
  const categories = useMemo(() => tournamentCategories(), []);
  const [categoryId, setCategoryId] = useState("all");
  const [findCount, setFindCount] = useState(5);
  const [shiny, setShiny] = useState(false);
  const [tourney, setTourney] = useState<TourneyState | null>(null);

  const category =
    categories.find((c) => c.id === categoryId) ?? categories[0];
  const countOptions = COUNT_OPTIONS.filter((n) => n <= category.pool.length);

  // Load saved chart + favorites, and import a shared favorites link.
  useEffect(() => {
    setChart(loadJson<Record<string, string>>(CHART_STORAGE_KEY, {}));
    setFavorites(loadJson<string[]>(TOURNAMENT_STORAGE_KEY, []));
    const match = window.location.hash.match(/^#favorites=([a-z0-9,\\-]+)/);
    if (match) {
      const slugs = match[1]
        .split(",")
        .map((s) => s.trim())
        .filter((s) => getEntry(s));
      if (slugs.length > 0) {
        setFavorites((prev) => {
          const next = [...prev];
          for (const s of slugs) if (!next.includes(s)) next.push(s);
          return next;
        });
        setImportNote(
          `Imported ${slugs.length} favorite${slugs.length === 1 ? "" : "s"} from a shared link.`
        );
        setTab("favorites");
        window.history.replaceState(null, "", window.location.pathname);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(CHART_STORAGE_KEY, JSON.stringify(chart));
      } catch {
        // storage unavailable — the chart just won't persist
      }
    }
  }, [chart, hydrated]);

  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(TOURNAMENT_STORAGE_KEY, JSON.stringify(favorites));
      } catch {
        // storage unavailable — favorites just won't persist
      }
    }
  }, [favorites, hydrated]);

  const filledCount = CHART_BOXES.filter((b) => chart[b.id]).length;

  // --- Chart actions -------------------------------------------------------

  function openBox(box: BoxDef) {
    setBoxSearch("");
    setActiveBox(box);
  }

  function pickForBox(box: BoxDef, slug: string) {
    setChart((prev) => ({ ...prev, [box.id]: slug }));
    setActiveBox(null);
  }

  function randomForBox(box: BoxDef) {
    const pick = randomEligible(box);
    if (pick) setChart((prev) => ({ ...prev, [box.id]: pick.slug }));
  }

  function clearBox(box: BoxDef) {
    setChart((prev) => {
      const next = { ...prev };
      delete next[box.id];
      return next;
    });
    setActiveBox(null);
  }

  function fillAllRandom() {
    const next: Record<string, string> = {};
    for (const box of CHART_BOXES) {
      const pick = randomEligible(box);
      if (pick) next[box.id] = pick.slug;
    }
    setChart(next);
    setChartOpen(true);
    setExportStatus(
      "Chart filled at random — tap any box to change its Pokémon."
    );
  }

  function clearChart() {
    setChart({});
    setExportStatus("Chart cleared. Start picking again, or fill it at random.");
  }

  async function savePicture() {
    setExporting(true);
    setExportStatus(null);
    try {
      const n = await exportChartPng(chart);
      setExportStatus(
        `Saved ultimate-chart.png — ${n} of ${FILLABLE_BOXES} fillable boxes filled.`
      );
    } catch (e) {
      setExportStatus(
        e instanceof Error
          ? e.message
          : "The picture could not be saved in this browser."
      );
    } finally {
      setExporting(false);
    }
  }

  // --- Tournament actions --------------------------------------------------

  function startTournament() {
    const pool = shuffle(category.pool);
    const target = Math.min(findCount, pool.length);
    setTourney({
      pool: pool.slice(BATCH_SIZE),
      batch: pool.slice(0, BATCH_SIZE),
      selected: null,
      found: [],
      target,
      done: false,
      poolExhausted: false,
    });
  }

  function addToFavorites(found: PokemonEntry[]) {
    setFavorites((prev) => {
      const next = [...prev];
      for (const p of found) if (!next.includes(p.slug)) next.push(p.slug);
      return next;
    });
  }

  function chooseFavorite() {
    if (!tourney || !tourney.selected) return;
    const chosen = tourney.batch.find((p) => p.slug === tourney.selected);
    if (!chosen) return;
    const unpicked = tourney.batch.filter((p) => p.slug !== tourney.selected);
    const found = [...tourney.found, chosen];
    // Unpicked Pokémon go back into the pool and can come back later.
    const pool = shuffle([...tourney.pool, ...unpicked]);
    if (found.length >= tourney.target || pool.length === 0) {
      addToFavorites(found);
      setTourney({
        ...tourney,
        found,
        done: true,
        batch: [],
        pool: [],
        poolExhausted: pool.length === 0 && found.length < tourney.target,
      });
      return;
    }
    setTourney({
      pool: pool.slice(BATCH_SIZE),
      batch: pool.slice(0, BATCH_SIZE),
      selected: null,
      found,
      target: tourney.target,
      done: false,
      poolExhausted: false,
    });
  }

  function stopTournament() {
    if (!tourney) return;
    if (tourney.found.length > 0) {
      addToFavorites(tourney.found);
      setTourney({ ...tourney, done: true, batch: [], pool: [] });
    } else {
      setTourney(null);
    }
  }

  // --- My Favorites actions ------------------------------------------------

  async function shareFavorites() {
    const url = `${window.location.origin}${window.location.pathname}#favorites=${favorites.join(",")}`;
    const ok = await copyText(url);
    setShareStatus(
      ok
        ? "Share link copied — anyone opening it gets your favorites list."
        : "Copy didn't work in this browser — the link is in the address bar after #favorites=."
    );
  }

  const activeEligible = useMemo(() => {
    if (!activeBox) return [];
    const pool = eligibleForBox(activeBox);
    const q = boxSearch.trim().toLowerCase();
    if (!q) return pool;
    return pool.filter((p) => prettyName(p.name).toLowerCase().includes(q));
  }, [activeBox, boxSearch]);

  const favoriteEntries = favorites
    .map((slug) => getEntry(slug))
    .filter((p): p is PokemonEntry => !!p);

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "chart", label: "Ultimate Chart", icon: "▦" },
    { id: "tournament", label: "Tournament", icon: "🏆" },
    { id: "favorites", label: "My Favorites", icon: "♥" },
  ];

  return (
    <div>
      {/* Tabs */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Favorite Picker views"
          className="inline-flex rounded-full bg-slate-100 p-1 dark:bg-slate-800"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition sm:px-5 ${
                tab === t.id
                  ? "bg-white text-slate-900 shadow dark:bg-slate-900 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              <span aria-hidden="true">{t.icon}</span>
              {t.label}
              {t.id === "favorites" && favoriteEntries.length > 0 && (
                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                  {favoriteEntries.length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ============================ ULTIMATE CHART ============================ */}
      {tab === "chart" && !chartOpen && (
        <section className="mx-auto mt-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            The Ultimate Chart
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Your favorite Pokémon of every type, in every generation: 162 boxes,
            plus 6 fun ones like favorite Starter and Mega.
          </p>

          {/* Preview grid: 18 type rows x 9 generation columns */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="grid grid-cols-9 gap-1">
              {TYPE_ORDER.flatMap((type) =>
                [1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => {
                  const box: BoxDef = {
                    kind: "type-gen",
                    id: `${type}-gen-${gen}`,
                    type: type as string,
                    generation: gen,
                  };
                  if (!isBoxFillable(box)) {
                    // Dark · Gen 1: no Pokémon can fill it.
                    return (
                      <span
                        key={box.id}
                        className="h-2.5 w-full rounded-full opacity-30"
                        style={{ backgroundColor: typeHex(type as string) }}
                        title={boxUnfillableReason(box) ?? undefined}
                      />
                    );
                  }
                  return (
                    <button
                      key={box.id}
                      type="button"
                      onClick={() => {
                        setChartOpen(true);
                        openBox(box);
                      }}
                      aria-label={`${type} type, generation ${gen} — open the chart at this box`}
                      title={`${type[0].toUpperCase()}${type.slice(1)} · Gen ${gen}`}
                      className="h-2.5 w-full rounded-full transition hover:opacity-70"
                      style={{ backgroundColor: typeHex(type as string) }}
                    />
                  );
                })
              )}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-1 sm:grid-cols-6">
              {FUN_BOXES.map((fun) => (
                <button
                  key={fun.id}
                  type="button"
                  onClick={() => {
                    setChartOpen(true);
                    openBox({ kind: "fun", id: fun.id, fun: fun.fun });
                  }}
                  className="rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800 transition hover:bg-blue-200 dark:bg-blue-950 dark:text-blue-200 dark:hover:bg-blue-900"
                >
                  {fun.label}
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
              Tap a bar to jump straight to that box.{" "}
              {filledCount > 0 &&
                `${filledCount} of ${FILLABLE_BOXES} fillable boxes already filled.`}
            </p>
          </div>

          <ol className="mt-6 space-y-3">
            {[
              "Pick a favorite in each box. Search inside a box, or let us pick for you.",
              "Your chart saves itself in this browser, so come back any time.",
              "Save or share the finished chart as one picture.",
            ].map((step, i) => (
              <li key={step} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {i + 1}
                </span>
                <span className="text-sm text-slate-700 dark:text-slate-200">
                  {step}
                </span>
              </li>
            ))}
          </ol>

          <button
            type="button"
            onClick={() => setChartOpen(true)}
            className="mt-6 w-full rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Start the chart →
          </button>
          <button
            type="button"
            onClick={fillAllRandom}
            className="mt-3 w-full rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            🎲 Fill it at random, then fix what you like
          </button>

          <button
            type="button"
            onClick={() => setTab("tournament")}
            className="mt-6 flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-left transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:bg-slate-800"
          >
            <span className="flex items-start gap-3">
              <span aria-hidden="true" className="text-xl">🏆</span>
              <span>
                <span className="block font-bold text-slate-900 dark:text-white">
                  Rather rank them?
                </span>
                <span className="block text-sm text-slate-600 dark:text-slate-300">
                  The Tournament finds your favorites from batches.
                </span>
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-400">›</span>
          </button>

          <p className="mt-4 text-right text-sm">
            <Link href="/contact" className="text-slate-500 hover:underline dark:text-slate-400">
              🛠 Report a problem
            </Link>
          </p>
        </section>
      )}

      {/* Full chart */}
      {tab === "chart" && chartOpen && (
        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                The Ultimate Chart
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {filledCount} of {FILLABLE_BOXES} fillable boxes filled — tap a
                box to pick its favorite, or tap 🎲 for a random one. One box
                can never be filled: no Dark-type Pokémon exist in Generation 1.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setChartOpen(false)}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              ← Back to overview
            </button>
          </div>

          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
            role="progressbar"
            aria-valuenow={filledCount}
            aria-valuemin={0}
            aria-valuemax={FILLABLE_BOXES}
            aria-label="Chart progress"
          >
            <div
              className="h-full bg-blue-600 transition-all"
              style={{ width: `${(filledCount / FILLABLE_BOXES) * 100}%` }}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={fillAllRandom}
              className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
            >
              🎲 Fill all at random
            </button>
            <button
              type="button"
              onClick={savePicture}
              disabled={exporting}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              {exporting ? "Saving picture…" : "⬇ Save as picture"}
            </button>
            <button
              type="button"
              onClick={clearChart}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-slate-600 dark:hover:bg-red-950"
            >
              Clear chart
            </button>
          </div>
          {exportStatus && (
            <p role="status" className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {exportStatus}
            </p>
          )}

          <div className="mt-6 overflow-x-auto pb-2">
            <div
              className="grid min-w-[720px] gap-1.5"
              style={{ gridTemplateColumns: "110px repeat(9, minmax(0, 1fr))" }}
            >
              <span />
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => (
                <span
                  key={gen}
                  className="pb-1 text-center text-xs font-bold uppercase tracking-wide text-slate-500"
                >
                  Gen {gen}
                </span>
              ))}
              {TYPE_ORDER.map((type) => (
                <ChartRow
                  key={type}
                  type={type as string}
                  chart={chart}
                  onOpen={openBox}
                  onRandom={randomForBox}
                />
              ))}
            </div>
          </div>

          <h3 className="mt-8 text-lg font-bold text-slate-900 dark:text-white">
            Fun favorites
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Six extra boxes for the picks that don&apos;t fit a type and generation.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {FUN_BOXES.map((fun) => (
              <div key={fun.id}>
                <p className="mb-1 text-center text-xs font-bold text-slate-600 dark:text-slate-300">
                  {fun.label}
                </p>
                <ChartCell
                  box={{ kind: "fun", id: fun.id, fun: fun.fun }}
                  slug={chart[fun.id]}
                  onOpen={openBox}
                  onRandom={randomForBox}
                  className="h-28"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ============================ TOURNAMENT ============================ */}
      {tab === "tournament" && (
        <section className="mx-auto mt-8 max-w-3xl">
          {!tourney && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
                The Tournament
              </h2>
              <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-300">
                Pick a category, choose how many favorites to find, and rank them
                one batch at a time. The Pokémon you don&apos;t pick come back in
                later batches, so a strong second choice still gets its chance.
              </p>

              <label className="mt-6 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Category
                <select
                  value={categoryId}
                  onChange={(e) => {
                    const next = categories.find((c) => c.id === e.target.value);
                    setCategoryId(e.target.value);
                    if (next) {
                      const options = COUNT_OPTIONS.filter(
                        (n) => n <= next.pool.length
                      );
                      if (!options.includes(findCount)) {
                        setFindCount(options[options.length - 1]);
                      }
                    }
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-600 dark:bg-slate-800"
                >
                  {(["All", "Special", "Type", "Generation", "Regional Pokédex"] as const).map(
                    (group) => (
                      <optgroup key={group} label={group}>
                        {categories
                          .filter((c) => c.group === group)
                          .map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.label} ({c.pool.length})
                            </option>
                          ))}
                      </optgroup>
                    )
                  )}
                </select>
              </label>

              <label className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
                Favorites to Find
                <select
                  value={findCount}
                  onChange={(e) => setFindCount(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal dark:border-slate-600 dark:bg-slate-800"
                >
                  {countOptions.map((n) => (
                    <option key={n} value={n}>
                      {n} favorite{n === 1 ? "" : "s"}
                    </option>
                  ))}
                </select>
              </label>

              <div className="mt-5 flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 dark:border-slate-700">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Show shiny Pokémon
                </span>
                <Toggle
                  checked={shiny}
                  onChange={setShiny}
                  label="Show shiny Pokémon in the tournament"
                />
              </div>

              <button
                type="button"
                onClick={startTournament}
                className="mt-6 w-full rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                🏆 Start Tournament
              </button>
              <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                {category.pool.length} Pokémon in this pool · batches of {BATCH_SIZE} ·
                winners are saved to My Favorites.
              </p>
            </div>
          )}

          {tourney && !tourney.done && (
            <div>
              <p className="text-center text-sm text-slate-600 dark:text-slate-300">
                Favorite {tourney.found.length + 1} of {tourney.target} ·{" "}
                {tourney.pool.length + tourney.batch.length} Pokémon left in the pool
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {tourney.batch.map((p) => {
                  const selected = tourney.selected === p.slug;
                  const sprite = shiny
                    ? p.sprites.frontShiny ?? p.sprites.front
                    : p.sprites.front;
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() =>
                        setTourney((t) =>
                          t ? { ...t, selected: p.slug } : t
                        )
                      }
                      aria-pressed={selected}
                      className={`rounded-2xl border bg-white p-4 text-center transition dark:bg-slate-900 ${
                        selected
                          ? "border-blue-600 shadow-md ring-2 ring-blue-600"
                          : "border-slate-200 hover:border-blue-400 hover:shadow-md dark:border-slate-800"
                      }`}
                    >
                      {sprite && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={sprite}
                          alt={prettyName(p.name)}
                          width={96}
                          height={96}
                          loading="lazy"
                          className="mx-auto h-24 w-24"
                        />
                      )}
                      <span className="mt-1 block font-bold text-slate-900 dark:text-white">
                        {prettyName(p.name)}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDexNumber(p.id)}
                      </span>
                      <span className="mt-1 flex justify-center gap-1">
                        {p.types.map((t) => (
                          <span
                            key={t}
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${typeBadgeClass(t)}`}
                          >
                            {t}
                          </span>
                        ))}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={chooseFavorite}
                disabled={!tourney.selected}
                className="mt-5 w-full rounded-full bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Choose Favorite
              </button>
              <button
                type="button"
                onClick={stopTournament}
                className="mt-3 w-full rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
              >
                {tourney.found.length > 0
                  ? "Stop here — see my results so far"
                  : "Quit tournament"}
              </button>
              <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                Tap the Pokémon you like best, then press Choose Favorite. The
                others go back into the pool and may return in a later batch.
              </p>
            </div>
          )}

          {tourney && tourney.done && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center sm:p-8 dark:border-amber-800 dark:bg-amber-950">
              <p className="text-sm font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                Tournament complete
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                Your {tourney.found.length === 1 ? "favorite" : "favorites"}
              </h2>
              {tourney.poolExhausted && (
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  The pool ran out before the count was reached — here is what
                  you found.
                </p>
              )}
              <ol className="mx-auto mt-5 max-w-md space-y-2 text-left">
                {tourney.found.map((p, i) => (
                  <li
                    key={p.slug}
                    className="flex items-center gap-3 rounded-lg bg-white px-3 py-2 shadow-sm dark:bg-slate-900"
                  >
                    <span className="w-6 text-center font-bold text-slate-500">
                      #{i + 1}
                    </span>
                    {p.sprites.front && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.sprites.front}
                        alt=""
                        width={40}
                        height={40}
                        loading="lazy"
                        className="h-10 w-10"
                      />
                    )}
                    <Link
                      href={`/know-your-pokemon/${p.slug}`}
                      className="flex-1 font-semibold hover:underline"
                    >
                      {prettyName(p.name)}
                    </Link>
                    <span className="text-xs text-slate-500">
                      {formatDexNumber(p.id)}
                    </span>
                  </li>
                ))}
              </ol>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setTab("favorites")}
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                >
                  See them in My Favorites
                </button>
                <button
                  type="button"
                  onClick={() => setTourney(null)}
                  className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:hover:bg-slate-800"
                >
                  Run another tournament
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ============================ MY FAVORITES ============================ */}
      {tab === "favorites" && (
        <section className="mx-auto mt-8 max-w-3xl">
          {importNote && (
            <p role="status" className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200">
              {importNote}
            </p>
          )}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              My Favorites
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Your tournament winners, ranked in the order you found them. They
              are saved in this browser automatically.
            </p>

            {favoriteEntries.length === 0 ? (
              <div className="mt-6 rounded-xl bg-slate-50 px-4 py-8 text-center dark:bg-slate-800/60">
                <p className="font-semibold text-slate-700 dark:text-slate-200">
                  No favorites yet
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Finish a tournament and your winners will rank here.
                </p>
                <button
                  type="button"
                  onClick={() => setTab("tournament")}
                  className="mt-4 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                >
                  🏆 Start a tournament
                </button>
              </div>
            ) : (
              <>
                <ol className="mt-5 space-y-2">
                  {favoriteEntries.map((entry, i) => (
                    <li
                      key={entry.slug}
                      className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800"
                    >
                      <span className="w-6 text-center font-bold text-slate-500">
                        #{i + 1}
                      </span>
                      {entry.sprites.front && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={entry.sprites.front}
                          alt=""
                          width={40}
                          height={40}
                          loading="lazy"
                          className="h-10 w-10"
                        />
                      )}
                      <Link
                        href={`/know-your-pokemon/${entry.slug}`}
                        className="flex-1 font-semibold hover:underline"
                      >
                        {prettyName(entry.name)}
                      </Link>
                      <span className="hidden gap-1 sm:flex">
                        {entry.types.map((t) => (
                          <span
                            key={t}
                            className={`rounded-full px-2 py-0.5 text-[11px] font-semibold capitalize ${typeBadgeClass(t)}`}
                          >
                            {t}
                          </span>
                        ))}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setFavorites((prev) =>
                            prev.filter((s) => s !== entry.slug)
                          )
                        }
                        aria-label={`Remove ${prettyName(entry.name)} from favorites`}
                        className="rounded-full px-2 py-1 text-sm text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ol>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={shareFavorites}
                    className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700"
                  >
                    🔗 Copy share link
                  </button>
                  <button
                    type="button"
                    onClick={() => setFavorites([])}
                    className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-slate-600 dark:hover:bg-red-950"
                  >
                    Clear all favorites
                  </button>
                </div>
                {shareStatus && (
                  <p role="status" className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                    {shareStatus}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                Ultimate Chart
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {filledCount} of {FILLABLE_BOXES} fillable boxes filled
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setTab("chart");
                setChartOpen(true);
              }}
              className="shrink-0 rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
            >
              Open the chart
            </button>
          </div>
        </section>
      )}

      {/* Box picker modal */}
      {activeBox && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
          onClick={() => setActiveBox(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Pick a favorite for ${boxLabel(activeBox)}`}
            className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {boxLabel(activeBox)}
                </h3>
                <p className="text-sm text-slate-500">
                  {eligibleForBox(activeBox).length} Pokémon fit this box
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBox(null)}
                aria-label="Close"
                className="rounded-full px-3 py-1 text-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                ×
              </button>
            </div>
            <div className="border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <input
                type="search"
                value={boxSearch}
                onChange={(e) => setBoxSearch(e.target.value)}
                placeholder="Search inside this box…"
                aria-label="Search Pokémon in this box"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800"
              />
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const pick = randomEligible(activeBox);
                    if (pick) pickForBox(activeBox, pick.slug);
                  }}
                  className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
                >
                  🎲 Pick at random
                </button>
                {chart[activeBox.id] && (
                  <button
                    type="button"
                    onClick={() => clearBox(activeBox)}
                    className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 dark:border-slate-600 dark:hover:bg-red-950"
                  >
                    Clear this box
                  </button>
                )}
              </div>
            </div>
            <div className="overflow-y-auto p-4">
              {activeEligible.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No Pokémon match “{boxSearch}” in this box.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {activeEligible.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => pickForBox(activeBox, p.slug)}
                      className={`rounded-xl border p-2 text-center transition hover:border-blue-400 hover:shadow-sm ${
                        chart[activeBox.id] === p.slug
                          ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600 dark:bg-blue-950"
                          : "border-slate-200 dark:border-slate-700"
                      }`}
                    >
                      {p.sprites.official && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.sprites.official}
                          alt={prettyName(p.name)}
                          width={96}
                          height={96}
                          loading="lazy"
                          className="mx-auto h-16 w-16 object-contain"
                        />
                      )}
                      <span className="mt-1 block text-xs font-semibold text-slate-900 dark:text-white">
                        {prettyName(p.name)}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        {formatDexNumber(p.id)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** One type row of the full chart grid: label + 9 generation cells. */
function ChartRow({
  type,
  chart,
  onOpen,
  onRandom,
}: {
  type: string;
  chart: Record<string, string>;
  onOpen: (box: BoxDef) => void;
  onRandom: (box: BoxDef) => void;
}) {
  return (
    <>
      <span
        className={`flex items-center rounded-full px-2 py-1 text-xs font-bold capitalize ${typeBadgeClass(type)}`}
      >
        {type}
      </span>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => {
        const box: BoxDef = {
          kind: "type-gen",
          id: `${type}-gen-${gen}`,
          type,
          generation: gen,
        };
        return (
          <ChartCell
            key={box.id}
            box={box}
            slug={chart[box.id]}
            onOpen={onOpen}
            onRandom={onRandom}
          />
        );
      })}
    </>
  );
}
