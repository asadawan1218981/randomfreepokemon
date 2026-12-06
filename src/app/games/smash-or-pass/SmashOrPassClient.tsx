"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { allPokemonIndex } from "@/lib/data";
import { prettyName, formatDexNumber } from "@/lib/format";
import { typeBadgeClass, pokemonCardBgClass } from "@/lib/type-colors";
import { spriteUrl } from "@/components/games/game-utils";
import HowToPlayModal from "@/components/games/HowToPlayModal";
import { GAME_INSTRUCTIONS } from "@/lib/game-instructions";
import {
  ALL_GENERATIONS,
  ALL_TYPES,
  WHATS_NEW_ITEMS,
  WHATS_NEW_KEY,
  filteredPool,
  loadVotes,
  makeBio,
  makeHandle,
  saveVotes,
  shuffleDeck,
  type Votes,
} from "./smash-pass";

const bySlug = new Map(allPokemonIndex.map((p) => [p.slug, p]));

const SWIPE_THRESHOLD = 110;

type Tab = "play" | "settings" | "stats";

export default function SmashOrPassClient() {
  const [tab, setTab] = useState<Tab>("play");
  const [gens, setGens] = useState<number[]>(ALL_GENERATIONS);
  const [types, setTypes] = useState<string[]>(ALL_TYPES);
  // Deterministic initial deck (SSR-safe); shuffled client-side on mount.
  const [deck, setDeck] = useState<PokemonEntry[]>(() =>
    filteredPool(ALL_GENERATIONS, ALL_TYPES),
  );
  const [index, setIndex] = useState(0);
  const [votes, setVotes] = useState<Votes>({});
  // Opens on every visit: the instructions show first, "Got it" starts play.
  const [showHelp, setShowHelp] = useState(true);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [whatsNewDot, setWhatsNewDot] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [exiting, setExiting] = useState<"smash" | "pass" | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const dragStartX = useRef<number | null>(null);
  const dragging = useRef(false);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const current = deck[index] ?? deck[0];
  const deckSize = deck.length;

  useEffect(() => {
    setVotes(loadVotes());
    try {
      setWhatsNewDot(!localStorage.getItem(WHATS_NEW_KEY));
    } catch {
      /* ignore */
    }
  }, []);

  const reshuffle = useCallback(
    (avoidSlug?: string) => {
      const pool = filteredPool(gens, types);
      if (pool.length === 0) {
        setDeck([]);
        setIndex(0);
        return;
      }
      const next = shuffleDeck(pool);
      if (avoidSlug && next[0]?.slug === avoidSlug && next.length > 1) {
        [next[0], next[1]] = [next[1], next[0]];
      }
      setDeck(next);
      setIndex(0);
    },
    [gens, types],
  );

  // Shuffle on mount and whenever the filters change.
  useEffect(() => {
    reshuffle();
  }, [reshuffle]);

  useEffect(() => {
    return () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
    };
  }, []);

  const recordVote = useCallback(
    (kind: "smash" | "pass", slug: string) => {
      setVotes((prev) => {
        const prevCount = prev[slug] ?? { smash: 0, pass: 0 };
        const next = { ...prev, [slug]: { ...prevCount, [kind]: prevCount[kind] + 1 } };
        saveVotes(next);
        return next;
      });
    },
    [],
  );

  const vote = useCallback(
    (kind: "smash" | "pass") => {
      if (exiting || !current) return;
      setExiting(kind);
      recordVote(kind, current.slug);
      const votedSlug = current.slug;
      const atEnd = index + 1 >= deck.length;
      advanceTimer.current = setTimeout(() => {
        setExiting(null);
        setDragX(0);
        if (atEnd) {
          reshuffle(votedSlug);
        } else {
          setIndex((i) => i + 1);
        }
      }, 220);
    },
    [current, deck.length, exiting, index, recordVote, reshuffle],
  );

  // Arrow keys: left = pass, right = smash (only while playing).
  useEffect(() => {
    if (tab !== "play" || showHelp || showWhatsNew) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        vote("pass");
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        vote("smash");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, showHelp, showWhatsNew, vote]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (exiting) return;
    dragging.current = true;
    dragStartX.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current || dragStartX.current === null || exiting) return;
    setDragX(e.clientX - dragStartX.current);
  };

  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    dragStartX.current = null;
    if (dragX > SWIPE_THRESHOLD) vote("smash");
    else if (dragX < -SWIPE_THRESHOLD) vote("pass");
    else setDragX(0);
  };

  const toggleGen = (gen: number) => {
    setGens((prev) => {
      if (prev.includes(gen)) {
        if (prev.length === 1) return prev; // keep at least one generation
        return prev.filter((g) => g !== gen);
      }
      return [...prev, gen].sort((a, b) => a - b);
    });
  };

  const toggleType = (type: string) => {
    setTypes((prev) => {
      if (prev.includes(type)) {
        if (prev.length === 1) return prev; // keep at least one type
        return prev.filter((t) => t !== type);
      }
      return [...prev, type];
    });
  };

  const stats = useMemo(() => {
    const rows = Object.entries(votes)
      .filter(([, v]) => v.smash + v.pass > 0)
      .map(([slug, v]) => ({ entry: bySlug.get(slug), ...v }))
      .filter(
        (r): r is { entry: PokemonEntry; smash: number; pass: number } =>
          Boolean(r.entry),
      );
    const totalSmash = rows.reduce((s, r) => s + r.smash, 0);
    const totalPass = rows.reduce((s, r) => s + r.pass, 0);
    const mostSmashed = [...rows].sort((a, b) => b.smash - a.smash).slice(0, 5);
    const mostPassed = [...rows].sort((a, b) => b.pass - a.pass).slice(0, 5);
    const smashedList = [...rows]
      .filter((r) => r.smash > 0)
      .sort((a, b) => b.smash - a.smash);
    const passedList = [...rows]
      .filter((r) => r.pass > 0)
      .sort((a, b) => b.pass - a.pass);
    const typeCounts = new Map<string, number>();
    rows.forEach((r) => {
      r.entry.types.forEach((t) => {
        typeCounts.set(t, (typeCounts.get(t) ?? 0) + r.smash);
      });
    });
    const topTypes = [...typeCounts.entries()]
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    return {
      rows,
      totalSmash,
      totalPass,
      mostSmashed,
      mostPassed,
      smashedList,
      passedList,
      topTypes,
    };
  }, [votes]);

  const clearVotes = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    setVotes({});
    saveVotes({});
    setConfirmClear(false);
  };

  const stampOpacity = exiting
    ? 1
    : Math.min(Math.abs(dragX) / SWIPE_THRESHOLD, 1);
  const cardTransform = exiting
    ? `translateX(${exiting === "smash" ? 600 : -600}px) rotate(${exiting === "smash" ? 25 : -25}deg)`
    : dragX !== 0
      ? `translateX(${dragX}px) rotate(${dragX * 0.06}deg)`
      : undefined;

  const tabButton = (id: Tab, label: string, icon: string) => (
    <button
      key={id}
      type="button"
      onClick={() => setTab(id)}
      aria-pressed={tab === id}
      className={`flex-1 rounded-lg px-3 py-2 text-sm font-semibold transition ${
        tab === id
          ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
          : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      }`}
    >
      <span aria-hidden="true" className="mr-1.5">
        {icon}
      </span>
      {label}
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* How to Play / What's New */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span aria-hidden="true" className="mr-1.5">
            ⓘ
          </span>
          How to Play
        </button>
        <button
          type="button"
          onClick={() => {
            setShowWhatsNew(true);
            setWhatsNewDot(false);
            try {
              localStorage.setItem(WHATS_NEW_KEY, "1");
            } catch {
              /* ignore */
            }
          }}
          className="relative rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <span aria-hidden="true" className="mr-1.5">
            ✨
          </span>
          What&apos;s New
          {whatsNewDot && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-blue-600"
            />
          )}
        </button>
      </div>

      {/* Tabs */}
      <div className="mt-4 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {tabButton("play", "Play", "🎮")}
        {tabButton("settings", "Settings", "⚙️")}
        {tabButton("stats", "Stats", "📊")}
      </div>

      {tab === "play" && !current && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-lg font-bold text-slate-900 dark:text-white">
            No Pokémon match these filters
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Try another generation or type in the Settings tab — for example,
            there are no Fairy-type Pokémon in Generation 1.
          </p>
          <button
            type="button"
            onClick={() => setTab("settings")}
            className="mt-4 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Open Settings
          </button>
        </div>
      )}

      {tab === "play" && current && (
        <div className="mt-6">
          <p className="text-center text-sm font-medium text-slate-500 dark:text-slate-400">
            ← Pass <span className="mx-1 text-slate-300 dark:text-slate-600">|</span>{" "}
            Smash →
          </p>

          <div
            className="relative mx-auto mt-3 w-full max-w-md touch-pan-y select-none"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <div
              className={`relative overflow-hidden rounded-3xl border border-slate-200 shadow-sm dark:border-slate-700 ${
                dragging.current ? "" : "transition-transform duration-200 ease-out"
              } ${pokemonCardBgClass(current.color)}`}
              style={cardTransform ? { transform: cardTransform } : undefined}
            >
              {/* sparkles */}
              <span aria-hidden="true" className="absolute top-4 right-6 text-lg text-amber-400">✦</span>
              <span aria-hidden="true" className="absolute bottom-24 left-5 text-sm text-amber-400">✦</span>
              <span aria-hidden="true" className="absolute right-10 bottom-40 text-xs text-amber-400">✦</span>

              {/* stamps while dragging / flying off */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-5 left-5 -rotate-12 rounded-lg border-4 border-red-500 px-3 py-1 text-xl font-black tracking-widest text-red-500 uppercase"
                style={{ opacity: dragX < 0 || exiting === "pass" ? stampOpacity : 0 }}
              >
                Pass
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-5 right-5 rotate-12 rounded-lg border-4 border-green-600 px-3 py-1 text-xl font-black tracking-widest text-green-600 uppercase"
                style={{ opacity: dragX > 0 || exiting === "smash" ? stampOpacity : 0 }}
              >
                Smash
              </span>

              <img
                src={spriteUrl(current)}
                alt={prettyName(current.name)}
                width={280}
                height={280}
                draggable={false}
                className="pointer-events-none mx-auto h-64 w-64 object-contain pt-4"
              />
              <div className="bg-white/85 px-5 pt-3 pb-5 text-left dark:bg-slate-900/85">
                <div className="flex items-baseline gap-2">
                  <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                    {prettyName(current.name)}
                  </h2>
                  <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {formatDexNumber(current.id)}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {current.types.map((t) => (
                    <span
                      key={t}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {makeHandle(current)}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {makeBio(current)}
                </p>
                <p className="mt-3 text-right text-[11px] font-bold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                  pokésmash
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => vote("pass")}
              disabled={exiting !== null}
              className="flex items-center gap-2 rounded-full bg-red-600 px-7 py-3 text-base font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              ✕ Pass
            </button>
            <button
              type="button"
              onClick={() => vote("smash")}
              disabled={exiting !== null}
              className="flex items-center gap-2 rounded-full bg-green-600 px-7 py-3 text-base font-bold text-white transition hover:bg-green-700 disabled:opacity-60"
            >
              ♥ Smash
            </button>
          </div>

          <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">
            Card {Math.min(index + 1, deckSize)} of {deckSize} in this deck ·{" "}
            <Link
              href={`/know-your-pokemon/${current.slug}`}
              className="font-medium text-blue-600 hover:underline"
            >
              View {prettyName(current.name)} in the Pokédex →
            </Link>
          </p>
          <p className="mt-6 text-right text-xs">
            <Link href="/contact" className="text-slate-500 hover:underline dark:text-slate-400">
              🐛 Report a problem
            </Link>
          </p>
        </div>
      )}

      {tab === "settings" && (
        <div className="mt-6 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Generations
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Only Pokémon from the generations you pick will appear in the deck.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setGens(ALL_GENERATIONS)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                  gens.length === ALL_GENERATIONS.length
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                All generations
              </button>
              {ALL_GENERATIONS.map((gen) => (
                <button
                  key={gen}
                  type="button"
                  onClick={() => toggleGen(gen)}
                  aria-pressed={gens.includes(gen)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                    gens.includes(gen)
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  Gen {gen}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Types</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              A Pokémon joins the deck when at least one of its types is picked.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTypes(ALL_TYPES)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize transition ${
                  types.length === ALL_TYPES.length
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                All types
              </button>
              {ALL_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => toggleType(type)}
                  aria-pressed={types.includes(type)}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize transition ${
                    types.includes(type)
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          <p className="text-center text-sm font-medium text-slate-600 dark:text-slate-300">
            {filteredPool(gens, types).length} Pokémon in this deck. Changing a
            filter shuffles a fresh deck.
          </p>
        </div>
      )}

      {tab === "stats" && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-2xl font-extrabold text-green-600">{stats.totalSmash}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Smashed</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-2xl font-extrabold text-red-600">{stats.totalPass}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Passed</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white">{stats.rows.length}</p>
              <p className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">Pokémon rated</p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <Leaderboard title="💥 Most smashed" rows={stats.mostSmashed} kind="smash" />
            <Leaderboard title="👋 Most passed" rows={stats.mostPassed} kind="pass" />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Your most-smashed types
            </h3>
            {stats.topTypes.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Smash a few Pokémon and your favourite types will show up here.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {stats.topTypes.map(([type, count]) => (
                  <li key={type} className="flex items-center gap-3 text-sm">
                    <span
                      className={`w-20 shrink-0 rounded-full px-2.5 py-0.5 text-center text-xs font-semibold capitalize ${typeBadgeClass(type)}`}
                    >
                      {type}
                    </span>
                    <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                      <span
                        className="block h-full rounded-full bg-green-500"
                        style={{
                          width: `${Math.round((count / Math.max(stats.topTypes[0][1], 1)) * 100)}%`,
                        }}
                      />
                    </span>
                    <span className="w-14 text-right font-semibold text-slate-600 dark:text-slate-300">
                      {count} smash{count === 1 ? "" : "es"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid gap-6 sm:grid-cols-2">
            <VoteList title="Every Pokémon you've smashed" rows={stats.smashedList} kind="smash" />
            <VoteList title="Every Pokémon you've passed" rows={stats.passedList} kind="pass" />
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={clearVotes}
              className="rounded-full border border-red-300 px-5 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
            >
              {confirmClear ? "Sure? Click again to erase all my votes" : "Clear my votes"}
            </button>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Votes live only in this browser — nothing is ever sent to a server.
            </p>
          </div>
        </div>
      )}

      {showHelp && (
        <HowToPlayModal
          instructions={GAME_INSTRUCTIONS["smash-or-pass"]}
          onClose={() => setShowHelp(false)}
        />
      )}

      {showWhatsNew && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="What's new in Pokémon Smash or Pass"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowWhatsNew(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                What&apos;s New in Pokémon Smash or Pass
              </h2>
              <button
                type="button"
                onClick={() => setShowWhatsNew(false)}
                aria-label="Close what's new"
                className="shrink-0 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {WHATS_NEW_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setShowWhatsNew(false)}
              className="mt-6 w-full rounded-full bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Leaderboard({
  title,
  rows,
  kind,
}: {
  title: string;
  rows: { entry: PokemonEntry; smash: number; pass: number }[];
  kind: "smash" | "pass";
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          No votes yet — cast your first vote and the leaderboard will appear
          here.
        </p>
      ) : (
        <ol className="mt-3 space-y-2">
          {rows.map((row, i) => (
            <li key={row.entry.slug} className="flex items-center gap-3 text-sm">
              <span className="w-5 font-bold text-slate-400">#{i + 1}</span>
              <img
                src={row.entry.sprites.front ?? spriteUrl(row.entry)}
                alt=""
                loading="lazy"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <Link
                href={`/know-your-pokemon/${row.entry.slug}`}
                className="flex-1 truncate font-medium text-slate-800 hover:underline dark:text-slate-100"
              >
                {prettyName(row.entry.name)}
              </Link>
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                {kind === "smash" ? row.smash : row.pass} vote
                {(kind === "smash" ? row.smash : row.pass) === 1 ? "" : "s"}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function VoteList({
  title,
  rows,
  kind,
}: {
  title: string;
  rows: { entry: PokemonEntry; smash: number; pass: number }[];
  kind: "smash" | "pass";
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          Nothing here yet.
        </p>
      ) : (
        <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
          {rows.map((row) => (
            <li key={row.entry.slug} className="flex items-center gap-3 text-sm">
              <img
                src={row.entry.sprites.front ?? spriteUrl(row.entry)}
                alt=""
                loading="lazy"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <Link
                href={`/know-your-pokemon/${row.entry.slug}`}
                className="flex-1 truncate font-medium text-slate-800 hover:underline dark:text-slate-100"
              >
                {prettyName(row.entry.name)}
              </Link>
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                ×{kind === "smash" ? row.smash : row.pass}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
