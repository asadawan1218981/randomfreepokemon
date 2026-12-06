"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { gamePool, spriteUrl } from "@/components/games/game-utils";
import { prettyName, formatDexNumber, formatHeight, formatWeight } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import PokemonResultCard from "@/components/games/PokemonResultCard";
import HowToPlayModal from "@/components/games/HowToPlayModal";
import { GAME_INSTRUCTIONS } from "@/lib/game-instructions";
import Toggle from "@/components/Toggle";
import {
  evaluateGuess,
  romanNumeral,
  dailyNumber,
  formatDailyDate,
  clueEmoji,
  type GuessClues,
  type ClueState,
} from "@/app/games/pokemon-wordle/wordle";

const STATS_KEY = "rpp-wordle-stats";
const COLORBLIND_KEY = "rpp-wordle-colorblind";
const NEWS_KEY = "rpp-wordle-news-read";
const MAX_GUESSES = 8;

type GameStatus = "playing" | "won" | "lost";

interface Stats {
  played: number;
  won: number;
  currentStreak: number;
  bestStreak: number;
  /** Wins by guess count: index 0 = won in 1 guess, …, index 7 = won in 8. */
  distribution: number[];
  /** Daily results by date, for the 7-day streak strip. */
  history: Record<string, "won" | "lost">;
}

interface DailySave {
  guesses: string[];
  status: GameStatus;
}

const EMPTY_STATS: Stats = {
  played: 0,
  won: 0,
  currentStreak: 0,
  bestStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0, 0, 0],
  history: {},
};

const ALL_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

const poolBySlug = new Map(gamePool.map((p) => [p.slug, p]));

function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Days since the Unix epoch for a YYYY-MM-DD date (parsed as UTC). */
function daysFor(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/** Deterministic daily pick: days-since-epoch mod pool size. */
function dailyAnswer(dateStr: string): PokemonEntry {
  const days = daysFor(dateStr);
  const idx = ((days % gamePool.length) + gamePool.length) % gamePool.length;
  return gamePool[idx];
}

function isValidDateStr(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Stats>;
      return {
        ...EMPTY_STATS,
        ...parsed,
        distribution:
          parsed.distribution && parsed.distribution.length === MAX_GUESSES
            ? parsed.distribution
            : [...EMPTY_STATS.distribution],
        history: parsed.history ?? {},
      };
    }
  } catch {
    /* ignore */
  }
  return { ...EMPTY_STATS, distribution: [...EMPTY_STATS.distribution], history: {} };
}

function loadDaily(dateStr: string): DailySave | null {
  try {
    const raw = localStorage.getItem(`rpp-wordle-daily-${dateStr}`);
    if (raw) return JSON.parse(raw) as DailySave;
  } catch {
    /* ignore */
  }
  return null;
}

function capitalize(s: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** One clue cell: the mark on top, the guessed value below. */
function ClueCell({
  state,
  value,
  colorblind,
}: {
  state: ClueState;
  value: string;
  colorblind: boolean;
}) {
  const mark =
    state === "match"
      ? "✓"
      : state === "close"
        ? "≈"
        : state === "close-higher"
          ? "≈ ↑"
          : state === "close-lower"
            ? "≈ ↓"
            : state === "higher"
              ? "↑"
              : state === "lower"
                ? "↓"
                : "×";
  const palette =
    state === "match"
      ? colorblind
        ? "bg-blue-600 text-white"
        : "bg-green-500 text-white"
      : state === "close" || state === "close-higher" || state === "close-lower"
        ? colorblind
          ? "bg-orange-500 text-white"
          : "bg-amber-400 text-slate-900"
        : "bg-slate-50 text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700";
  return (
    <div className={`rounded-lg px-1 py-1.5 ${palette}`}>
      <div className="text-xs font-bold leading-none" aria-hidden="true">
        {mark}
      </div>
      <div className="mt-1 truncate text-xs font-semibold leading-tight">{value}</div>
    </div>
  );
}

function clueCells(g: PokemonEntry, clues: GuessClues, colorblind: boolean) {
  return [
    { key: "type1", state: clues.type1, value: capitalize(g.types[0]) },
    { key: "type2", state: clues.type2, value: g.types[1] ? capitalize(g.types[1]) : "—" },
    { key: "gen", state: clues.gen, value: romanNumeral(g.generation) },
    { key: "stage", state: clues.stage, value: String(g.evolutionStage + 1) },
    { key: "colour", state: clues.colour, value: g.color ? capitalize(g.color) : "—" },
    { key: "height", state: clues.height, value: formatHeight(g.height) },
    { key: "weight", state: clues.weight, value: formatWeight(g.weight) },
    { key: "total", state: clues.total, value: String(g.total) },
  ];
}

export default function WordleGame({ challengeDate }: { challengeDate?: string }) {
  const today = useMemo(() => dateKey(new Date()), []);
  const activeDate = challengeDate && isValidDateStr(challengeDate) ? challengeDate : today;
  const isChallenge = activeDate !== today;

  const [mode, setMode] = useState<"daily" | "free" | "stats">("daily");
  const [dailyGuesses, setDailyGuesses] = useState<string[]>([]);
  const [dailyStatus, setDailyStatus] = useState<GameStatus>("playing");
  const [dailyGaveUp, setDailyGaveUp] = useState(false);
  // Deterministic initial answer: Math.random() during prerender would make
  // the production build fail (non-deterministic output). The random free
  // answer is picked client-side after mount instead (see effect below).
  const [freeAnswer, setFreeAnswer] = useState<PokemonEntry>(() => gamePool[0]);
  const [freeGuesses, setFreeGuesses] = useState<string[]>([]);
  const [freeStatus, setFreeStatus] = useState<GameStatus>("playing");
  const [freeGaveUp, setFreeGaveUp] = useState(false);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [colorblind, setColorblind] = useState(false);
  const [showHelp, setShowHelp] = useState(true);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [newsRead, setNewsRead] = useState(true);
  const [hintShown, setHintShown] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const answer = mode === "free" ? freeAnswer : dailyAnswer(activeDate);
  const guesses = mode === "free" ? freeGuesses : dailyGuesses;
  const status = mode === "free" ? freeStatus : dailyStatus;
  const gaveUp = mode === "free" ? freeGaveUp : dailyGaveUp;

  // Load persisted state on mount.
  useEffect(() => {
    setStats(loadStats());
    setFreeAnswer(gamePool[Math.floor(Math.random() * gamePool.length)]);
    try {
      setColorblind(localStorage.getItem(COLORBLIND_KEY) === "1");
      setNewsRead(localStorage.getItem(NEWS_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);

  // Load the daily save whenever the active date changes.
  useEffect(() => {
    const saved = loadDaily(activeDate);
    if (saved) {
      setDailyGuesses(saved.guesses.filter((s) => poolBySlug.has(s)));
      setDailyStatus(saved.status);
    } else {
      setDailyGuesses([]);
      setDailyStatus("playing");
    }
    setDailyGaveUp(false);
    setHintShown(false);
    setInput("");
    setMessage("");
  }, [activeDate]);

  const persistDaily = (nextGuesses: string[], nextStatus: GameStatus) => {
    setDailyGuesses(nextGuesses);
    setDailyStatus(nextStatus);
    try {
      localStorage.setItem(
        `rpp-wordle-daily-${activeDate}`,
        JSON.stringify({ guesses: nextGuesses, status: nextStatus } satisfies DailySave)
      );
    } catch {
      /* ignore */
    }
  };

  const recordResult = useCallback(
    (won: boolean, guessCount: number) => {
      setStats((prev) => {
        const distribution = [...prev.distribution];
        if (won && guessCount >= 1 && guessCount <= MAX_GUESSES) {
          distribution[guessCount - 1] += 1;
        }
        const next: Stats = {
          played: prev.played + 1,
          won: prev.won + (won ? 1 : 0),
          currentStreak: won ? prev.currentStreak + 1 : 0,
          bestStreak: Math.max(prev.bestStreak, won ? prev.currentStreak + 1 : prev.currentStreak),
          distribution,
          history: { ...prev.history, [activeDate]: won ? "won" : "lost" },
        };
        try {
          localStorage.setItem(STATS_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    },
    [activeDate]
  );

  const suggestions = useMemo(() => {
    const q = input.trim().toLowerCase();
    if (q.length < 2) return [];
    return gamePool
      .filter(
        (p) =>
          (p.name.toLowerCase().includes(q) || String(p.id) === q) &&
          !guesses.includes(p.slug)
      )
      .slice(0, 8);
  }, [input, guesses]);

  const submitGuess = (slug: string) => {
    if (status !== "playing") return;
    const entry = poolBySlug.get(slug);
    if (!entry) {
      setMessage("That Pokémon isn't in the Pokédex — pick a name from the suggestions.");
      return;
    }
    if (guesses.includes(slug)) {
      setMessage(`You already guessed ${prettyName(entry.name)}.`);
      return;
    }
    setMessage("");
    setInput("");
    const nextGuesses = [...guesses, slug];
    const won = slug === answer.slug;
    const lost = !won && nextGuesses.length >= MAX_GUESSES;
    if (mode === "free") {
      setFreeGuesses(nextGuesses);
      if (won) setFreeStatus("won");
      else if (lost) setFreeStatus("lost");
    } else {
      const nextStatus: GameStatus = won ? "won" : lost ? "lost" : "playing";
      persistDaily(nextGuesses, nextStatus);
      if (nextStatus !== "playing") recordResult(won, nextGuesses.length);
    }
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim().toLowerCase();
    const exact = gamePool.find((p) => p.name.toLowerCase() === q);
    if (exact) submitGuess(exact.slug);
    else if (suggestions.length > 0) submitGuess(suggestions[0].slug);
    else setMessage("No matching Pokémon — try another name.");
  };

  const giveUp = () => {
    if (status !== "playing" || guesses.length < 3) return;
    if (mode === "free") {
      setFreeStatus("lost");
      setFreeGaveUp(true);
    } else {
      persistDaily(guesses, "lost");
      setDailyGaveUp(true);
      recordResult(false, guesses.length);
    }
  };

  const newFreeGame = () => {
    let next = gamePool[Math.floor(Math.random() * gamePool.length)];
    while (next.slug === freeAnswer.slug) next = gamePool[Math.floor(Math.random() * gamePool.length)];
    setFreeAnswer(next);
    setFreeGuesses([]);
    setFreeStatus("playing");
    setFreeGaveUp(false);
    setHintShown(false);
    setInput("");
    setMessage("");
  };

  const setColorblindPersist = (next: boolean) => {
    setColorblind(next);
    try {
      localStorage.setItem(COLORBLIND_KEY, next ? "1" : "0");
    } catch {
      /* ignore */
    }
  };

  const openWhatsNew = () => {
    setShowWhatsNew(true);
    setNewsRead(true);
    try {
      localStorage.setItem(NEWS_KEY, "1");
    } catch {
      /* ignore */
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  };

  const shareResult = async () => {
    const rows = guesses
      .map((slug) => {
        const g = poolBySlug.get(slug);
        if (!g) return "";
        const clues = evaluateGuess(g, answer);
        return [
          clues.type1,
          clues.type2,
          clues.gen,
          clues.stage,
          clues.colour,
          clues.height,
          clues.weight,
          clues.total,
        ]
          .map(clueEmoji)
          .join("");
      })
      .join("\n");
    const title =
      mode === "daily"
        ? `Pokémon Wordle — Daily #${dailyNumber(activeDate)}`
        : "Pokémon Wordle — Free Play";
    const score = status === "won" ? `${guesses.length}/8` : "X/8";
    const text = `${title}\n${score}\n${rows}\nPlay today's puzzle: ${window.location.origin}/games/pokemon-wordle?date=${activeDate}`;
    await copyText(text);
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 2500);
  };

  const shareChallenge = async () => {
    const url = `${window.location.origin}/games/pokemon-wordle?date=${activeDate}`;
    await copyText(url);
    setLinkCopied(true);
    window.setTimeout(() => setLinkCopied(false), 2500);
  };

  // Types panel: which of the answer's types have been found, and which
  // guessed types are ruled out. A type in the answer's other slot still
  // counts as found — it is one of the answer's types.
  const typeStatus = useMemo(() => {
    const found = new Set<string>();
    const ruledOut = new Set<string>();
    for (const slug of guesses) {
      const g = poolBySlug.get(slug);
      if (!g) continue;
      for (const t of g.types) {
        if (answer.types.includes(t)) found.add(t);
        else ruledOut.add(t);
      }
    }
    return { found, ruledOut };
  }, [guesses, answer]);

  // Last 7 days ending today, for the streak strip.
  const lastSevenDays = useMemo(() => {
    const days: { key: string; result: "won" | "lost" | null; isToday: boolean }[] = [];
    const base = new Date(today + "T12:00:00");
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(d.getDate() - i);
      const key = dateKey(d);
      days.push({ key, result: stats.history[key] ?? null, isToday: i === 0 });
    }
    return days;
  }, [stats.history, today]);

  const winRate = stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDistribution = Math.max(1, ...stats.distribution);
  const displayGuess = status === "playing" ? guesses.length + 1 : Math.max(guesses.length, 1);
  const hintAvailable = guesses.length >= 4;

  return (
    <div className="mx-auto w-full max-w-6xl">
      {/* Top row: How to Play / What's New + Colour-blind mode */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowHelp(true)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            ⓘ How to Play
          </button>
          <button
            type="button"
            onClick={openWhatsNew}
            className="relative rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            ✨ What&apos;s New
            {!newsRead && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-blue-600"
              />
            )}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <Toggle checked={colorblind} onChange={setColorblindPersist} label="Colour-blind mode" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Colour-blind mode
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
        role="tablist"
        aria-label="Wordle modes"
      >
        {(
          [
            { id: "daily", label: "Daily Challenge", icon: "📅" },
            { id: "free", label: "Free Play", icon: "🎮" },
            { id: "stats", label: "Stats", icon: "📊" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={mode === t.id}
            onClick={() => setMode(t.id)}
            className={`rounded-lg py-2.5 text-sm transition ${
              mode === t.id
                ? "bg-white font-bold text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            <span aria-hidden="true">{t.icon}</span> {t.label}
          </button>
        ))}
      </div>

      {mode === "stats" ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">your stats</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Daily Challenge games only — Free Play doesn&apos;t count. Stats are
            saved in your browser.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: "Played", value: stats.played },
              { label: "Won", value: stats.won },
              { label: "Win rate", value: `${winRate}%` },
              { label: "Current streak", value: stats.currentStreak },
              { label: "Best streak", value: stats.bestStreak },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl bg-slate-100 p-4 text-center dark:bg-slate-800"
              >
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{s.value}</p>
                <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-8 font-bold text-slate-900 dark:text-white">Guess distribution</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            How many guesses your wins took.
          </p>
          <div className="mt-4 space-y-2">
            {stats.distribution.map((count, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <span className="w-4 text-right font-semibold text-slate-700 dark:text-slate-200">
                  {i + 1}
                </span>
                <div className="h-5 flex-1 overflow-hidden rounded bg-slate-100 dark:bg-slate-800">
                  <div
                    className="flex h-full items-center justify-end rounded bg-blue-600 pr-1.5 text-[11px] font-bold text-white"
                    style={{ width: `${Math.max(count > 0 ? 6 : 0, (count / maxDistribution) * 100)}%` }}
                  >
                    {count > 0 ? count : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const fresh = { ...EMPTY_STATS, distribution: [...EMPTY_STATS.distribution], history: {} };
              setStats(fresh);
              try {
                localStorage.removeItem(STATS_KEY);
              } catch {
                /* ignore */
              }
            }}
            className="mt-6 text-sm font-medium text-red-600 hover:underline dark:text-red-400"
          >
            Reset stats
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* Board */}
          <div className="min-w-0">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                {mode === "daily" ? (
                  <>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      Daily #{dailyNumber(activeDate)}
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {isChallenge
                        ? `Friend's challenge — ${formatDailyDate(activeDate)}`
                        : formatDailyDate(activeDate)}
                    </p>
                  </>
                ) : (
                  <>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Free Play</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      A fresh random Pokémon every game
                    </p>
                  </>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Guess {displayGuess} of {MAX_GUESSES}
                </p>
                <div className="mt-2 flex justify-end gap-1.5" aria-label={`${guesses.length} of ${MAX_GUESSES} guesses used`}>
                  {Array.from({ length: MAX_GUESSES }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2.5 w-2.5 rounded-full ${
                        i < guesses.length
                          ? "bg-slate-700 dark:bg-slate-300"
                          : i === guesses.length && status === "playing"
                            ? "bg-white ring-2 ring-blue-500 dark:bg-slate-900"
                            : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Guess input */}
            {status === "playing" && (
              <form onSubmit={handleSubmit} className="relative">
                <div className="relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      setMessage("");
                    }}
                    placeholder="Guess a Pokémon…"
                    autoComplete="off"
                    aria-label="Guess a Pokémon"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-11 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:ring-blue-900"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  >
                    ⌕
                  </span>
                </div>
                {suggestions.length > 0 && (
                  <ul className="absolute inset-x-0 top-full z-10 mt-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                    {suggestions.map((s) => (
                      <li key={s.slug}>
                        <button
                          type="button"
                          onClick={() => submitGuess(s.slug)}
                          className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-slate-800 transition hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800"
                        >
                          <img
                            src={s.sprites.front ?? spriteUrl(s)}
                            alt=""
                            width={32}
                            height={32}
                            className="h-8 w-8 object-contain"
                          />
                          {prettyName(s.name)}
                          <span className="ml-auto flex gap-1">
                            {s.types.map((t) => (
                              <span
                                key={t}
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${typeBadgeClass(t)}`}
                              >
                                {t}
                              </span>
                            ))}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {message && (
                  <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {message}
                  </p>
                )}
                <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                  Start typing and pick from the list. No exact spelling needed.
                </p>
              </form>
            )}

            {/* Guess grid */}
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full min-w-[760px] border-collapse text-center">
                <thead>
                  <tr className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <th scope="col" className="px-3 py-3 text-left">
                      Pokémon
                    </th>
                    {["Type 1", "Type 2", "Gen", "Stage", "Colour", "Height", "Weight", "Total"].map(
                      (h) => (
                        <th key={h} scope="col" className="px-1 py-3">
                          {h}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: MAX_GUESSES }).map((_, i) => {
                    const slug = guesses[i];
                    const g = slug ? poolBySlug.get(slug) : undefined;
                    const isNext = status === "playing" && i === guesses.length;
                    return (
                      <tr key={i} className="border-t border-slate-100 dark:border-slate-800">
                        <td className="px-3 py-2 text-left">
                          {g ? (
                            <div className="flex items-center gap-2">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                                {i + 1}
                              </span>
                              <img
                                src={spriteUrl(g)}
                                alt={prettyName(g.name)}
                                loading="lazy"
                                width={40}
                                height={40}
                                className="h-10 w-10 shrink-0 object-contain"
                              />
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                                  {prettyName(g.name)}
                                </span>
                                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                  Guess {i + 1}
                                </span>
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-dashed border-slate-300 text-xs font-bold text-slate-400 dark:border-slate-700">
                                {i + 1}
                              </span>
                              {isNext && (
                                <span className="text-sm text-slate-500 dark:text-slate-400">
                                  Your next guess
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        {g
                          ? clueCells(g, evaluateGuess(g, answer), colorblind).map((cell) => (
                              <td key={cell.key} className="px-1 py-2">
                                <ClueCell state={cell.state} value={cell.value} colorblind={colorblind} />
                              </td>
                            ))
                          : Array.from({ length: 8 }).map((_, j) => (
                              <td key={j} className="px-1 py-2">
                                <div className="rounded-lg border border-dashed border-slate-200 py-4 dark:border-slate-700" />
                              </td>
                            ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Guesses left / give up */}
            {status === "playing" && (
              <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                {MAX_GUESSES - guesses.length} guess{MAX_GUESSES - guesses.length === 1 ? "" : "es"} left
                {guesses.length >= 3 && (
                  <>
                    {" · "}
                    <button
                      type="button"
                      onClick={giveUp}
                      className="font-medium text-red-600 hover:underline dark:text-red-400"
                    >
                      Give up
                    </button>
                  </>
                )}
              </p>
            )}

            {/* End state */}
            {status !== "playing" && (
              <div className="mt-5">
                <div
                  className={`rounded-2xl border p-5 text-center ${
                    status === "won"
                      ? "border-green-300 bg-green-50 dark:border-green-800 dark:bg-green-950/40"
                      : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900"
                  }`}
                >
                  <p className="text-lg font-bold text-slate-900 dark:text-white">
                    {status === "won"
                      ? `🎉 You got it in ${guesses.length} ${guesses.length === 1 ? "guess" : "guesses"}!`
                      : gaveUp
                        ? "You gave up — better luck next time!"
                        : "Out of guesses — better luck next time!"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    The answer was <strong>{prettyName(answer.name)}</strong>
                    {formatDexNumber(answer.id)}.
                    {mode === "daily" && " Come back tomorrow for a new daily puzzle."}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                    {mode === "free" ? (
                      <button
                        type="button"
                        onClick={newFreeGame}
                        className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                      >
                        New random Pokémon →
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={shareResult}
                          className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                        >
                          {shareCopied ? "✓ Result copied!" : "Share result"}
                        </button>
                        <button
                          type="button"
                          onClick={shareChallenge}
                          className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          {linkCopied ? "✓ Link copied!" : "Challenge a friend"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode("free")}
                          className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          Keep playing in Free Play
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <div className="mt-4">
                  <PokemonResultCard entry={answer} showCry />
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white">Types</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {guesses.length === 0
                    ? "Your guesses fill this in"
                    : `${typeStatus.found.size} found · ${typeStatus.ruledOut.size} ruled out`}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {ALL_TYPES.map((t) => {
                  const isFound = typeStatus.found.has(t);
                  const isOut = typeStatus.ruledOut.has(t);
                  return (
                    <span
                      key={t}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${typeBadgeClass(t)} ${
                        isOut ? "opacity-40" : ""
                      } ${
                        isFound
                          ? "ring-2 ring-green-600 ring-offset-1 dark:ring-offset-slate-900"
                          : ""
                      }`}
                    >
                      {t}
                      {isFound ? " ✓" : isOut ? " ×" : ""}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-bold text-slate-900 dark:text-white">Key</h3>
              <ul className="mt-3 space-y-3 text-sm text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-xs font-bold text-white ${
                      colorblind ? "bg-blue-600" : "bg-green-500"
                    }`}
                  >
                    ✓
                  </span>
                  <span>
                    <strong className="text-slate-900 dark:text-white">Match</strong> — the clue
                    is exactly right.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded text-xs font-bold ${
                      colorblind ? "bg-orange-500 text-white" : "bg-amber-400 text-slate-900"
                    }`}
                  >
                    ≈
                  </span>
                  <span>
                    <strong className="text-slate-900 dark:text-white">Close</strong> — the type
                    sits in the answer&apos;s other slot, or the height, weight or total is within
                    10% of the answer&apos;s.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-bold text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                    ×
                  </span>
                  <span>
                    <strong className="text-slate-900 dark:text-white">No</strong> — that type
                    isn&apos;t in the answer. Number clues show just the arrow.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-bold text-slate-700 ring-1 ring-inset ring-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                    ↑
                  </span>
                  <span>
                    The answer is <strong className="text-slate-900 dark:text-white">higher (↑)</strong> or{" "}
                    <strong className="text-slate-900 dark:text-white">lower (↓)</strong> than your
                    guess.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {guesses.length < 4 ? (
                <p className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <span aria-hidden="true">🔒</span> A hint unlocks after guess 4.
                </p>
              ) : hintShown ? (
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <span aria-hidden="true">💡 </span>
                  Hint: the mystery Pokémon is a{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {capitalize(answer.types[0])}
                  </strong>{" "}
                  type from Generation{" "}
                  <strong className="text-slate-900 dark:text-white">
                    {romanNumeral(answer.generation)}
                  </strong>
                  .
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => setHintShown(true)}
                  className="w-full rounded-full bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  💡 Show a hint
                </button>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-baseline justify-between">
                <h3 className="font-bold text-slate-900 dark:text-white">Your streak</h3>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {stats.currentStreak} days
                </span>
              </div>
              <div className="mt-3 flex gap-1.5">
                {lastSevenDays.map((d) => (
                  <span
                    key={d.key}
                    title={`${d.key}: ${d.result ?? "not played"}`}
                    className={`h-6 flex-1 rounded ${
                      d.result === "won"
                        ? colorblind
                          ? "bg-blue-600"
                          : "bg-green-500"
                        : d.result === "lost"
                          ? "bg-slate-400 dark:bg-slate-600"
                          : "bg-slate-200 dark:bg-slate-700"
                    }`}
                  />
                ))}
              </div>
              <p className="mt-1.5 text-right text-[11px] text-slate-500 dark:text-slate-400">
                Today
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* What's New dialog */}
      {showWhatsNew && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="What's new in Pokémon Wordle"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowWhatsNew(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">What&apos;s New</h2>
              <button
                type="button"
                onClick={() => setShowWhatsNew(false)}
                aria-label="Close"
                className="shrink-0 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <li>
                <strong className="text-slate-900 dark:text-white">Eight guesses.</strong> You
                now get eight guesses per puzzle instead of six.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">A full clue grid.</strong>{" "}
                Every guess now shows Type 1, Type 2, Generation, Evolution stage, Colour, Height,
                Weight and stat Total — with ≈ for close calls.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Hints.</strong> A hint unlocks
                after your fourth guess.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Streak tracker.</strong> The
                sidebar shows your last seven days at a glance.
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setShowWhatsNew(false)}
              className="mt-6 w-full rounded-full bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* How to Play modal — opens on every visit, same as the other games. */}
      {showHelp && (
        <HowToPlayModal instructions={GAME_INSTRUCTIONS.wordle} onClose={() => setShowHelp(false)} />
      )}
    </div>
  );
}
