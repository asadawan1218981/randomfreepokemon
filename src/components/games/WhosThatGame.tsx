"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName, formatDexNumber } from "@/lib/format";
import { gamePool, randomEntry, shuffle, spriteUrl } from "@/components/games/game-utils";
import { playCry } from "@/components/PokemonCard";
import HowToPlayModal from "@/components/games/HowToPlayModal";
import { GAME_INSTRUCTIONS } from "@/lib/game-instructions";
import Toggle from "@/components/Toggle";

const SETTINGS_KEY = "rpp-wtp-settings-v2";
const STATS_KEY = "rpp-wtp-stats-v2";
const BEST_KEY = "rpp-wtp-best";

type Mode = "quick" | "timed" | "endless";
type Difficulty = "normal" | "hard";
type AnswerStyle = "type" | "pick";
type Phase = "playing" | "revealed" | "finished";

interface Settings {
  difficulty: Difficulty;
  generation: number; // 0 = all gens
  answerStyle: AnswerStyle;
  sound: boolean;
}

interface Stats {
  games: number;
  correct: number;
  guesses: number;
  bestStreak: number;
  totalCorrectTimeMs: number;
  bestQuick: number | null;
}

const DEFAULT_SETTINGS: Settings = {
  difficulty: "normal",
  generation: 0,
  answerStyle: "type",
  sound: true,
};

const DEFAULT_STATS: Stats = {
  games: 0,
  correct: 0,
  guesses: 0,
  bestStreak: 0,
  totalCorrectTimeMs: 0,
  bestQuick: null,
};

const QUICK_TOTAL = 10;
const TIMED_SECONDS = 60;
const ATTEMPTS = 3;

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return DEFAULT_SETTINGS;
}

function loadStats(): Stats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (raw) return { ...DEFAULT_STATS, ...JSON.parse(raw) };
    // Migrate the old best-streak key from the first version of the game.
    const legacy = Number(localStorage.getItem(BEST_KEY));
    if (Number.isFinite(legacy) && legacy > 0) {
      return { ...DEFAULT_STATS, bestStreak: legacy };
    }
  } catch {
    /* ignore */
  }
  return DEFAULT_STATS;
}

/** Deterministic first round: Math.random() during prerender would make
    the production build fail (non-deterministic output). The real first
    round is picked client-side after mount instead (see effect below). */
function initialRound(): PokemonEntry {
  return gamePool[0]; // Bulbasaur, replaced on mount
}

function normalizeName(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findByName(pool: PokemonEntry[], value: string): PokemonEntry | null {
  const typed = value.trim().toLowerCase();
  if (!typed) return null;
  const exact = pool.find((p) => p.name.toLowerCase() === typed);
  if (exact) return exact;
  const slug = typed.replace(/\s+/g, "-");
  const bySlug = pool.find((p) => p.slug === slug);
  if (bySlug) return bySlug;
  const norm = normalizeName(typed);
  const matches = pool.filter((p) => normalizeName(p.name) === norm);
  return matches[0] ?? null;
}

function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatClock(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${String(s).padStart(2, "0")}s` : `${s}s`;
}

export default function WhosThatGame() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS);
  const [mode, setMode] = useState<Mode>("quick");
  const [phase, setPhase] = useState<Phase>("playing");

  const [answer, setAnswer] = useState<PokemonEntry>(() => initialRound());
  const [choices, setChoices] = useState<PokemonEntry[]>([]);
  const [attemptsLeft, setAttemptsLeft] = useState(ATTEMPTS);
  const [tried, setTried] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [suggestions, setSuggestions] = useState<PokemonEntry[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [revealedByGiveUp, setRevealedByGiveUp] = useState(false);

  const [roundNumber, setRoundNumber] = useState(1);
  const [correctCount, setCorrectCount] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const [streak, setStreak] = useState(0);
  const [roundStartMs, setRoundStartMs] = useState(() => Date.now());
  const [roundTimeMs, setRoundTimeMs] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [timedEndMs, setTimedEndMs] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [challengeLabel, setChallengeLabel] = useState<string | null>(null);

  const [showHelp, setShowHelp] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const pool = useMemo(
    () =>
      settings.generation === 0
        ? gamePool
        : gamePool.filter((p) => p.generation === settings.generation),
    [settings.generation],
  );

  // The fixed queue for a Quick 10 run (or a shared challenge run).
  const queueRef = useRef<PokemonEntry[]>([]);
  const recentRef = useRef<string[]>([]);
  const finishedRef = useRef(false);

  const revealed = phase !== "playing";
  const isFinished = phase === "finished";

  // Live timer: ticks every 100 ms while a round is live. In Timed mode
  // it also keeps ticking while an answer is revealed, so the 60 s
  // countdown never pauses between rounds. It pauses while the
  // How to Play modal is open, so reading the instructions costs nothing.
  const timerRunning =
    !showHelp && (phase === "playing" || (mode === "timed" && phase === "revealed"));
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Shift the round clock forward by however long the modal was open,
  // so the timer effectively pauses while the player reads the rules.
  const pausedAtRef = useRef<number | null>(null);
  useEffect(() => {
    if (showHelp) {
      pausedAtRef.current = Date.now();
    } else if (pausedAtRef.current !== null) {
      const pausedMs = Date.now() - pausedAtRef.current;
      pausedAtRef.current = null;
      setRoundStartMs((t) => t + pausedMs);
      setTimedEndMs((t) => (t > 0 ? t + pausedMs : t));
      setNowMs(Date.now());
    }
  }, [showHelp]);

  // Elapsed time for the current round (frozen once revealed).
  const elapsedMs = phase === "playing" ? Math.max(0, nowMs - roundStartMs) : roundTimeMs;
  // Remaining time in Timed mode.
  const timedLeftMs = Math.max(0, timedEndMs - nowMs);

  function poolFor(s: Settings): PokemonEntry[] {
    return s.generation === 0
      ? gamePool
      : gamePool.filter((p) => p.generation === s.generation);
  }

  function drawAnswer(activePool: PokemonEntry[], exclude: string[]): PokemonEntry {
    const candidates = activePool.filter((p) => !exclude.includes(p.slug));
    const entry = randomEntry(candidates.length > 0 ? candidates : activePool);
    recentRef.current = [...recentRef.current, entry.slug].slice(-5);
    return entry;
  }

  function buildChoices(activePool: PokemonEntry[], forAnswer: PokemonEntry): PokemonEntry[] {
    const sameGen = activePool.filter(
      (p) => p.generation === forAnswer.generation && p.slug !== forAnswer.slug,
    );
    const distractors = shuffle(
      sameGen.length >= 3 ? sameGen : activePool.filter((p) => p.slug !== forAnswer.slug),
    ).slice(0, 3);
    return shuffle([forAnswer, ...distractors]);
  }

  function dealRound(activePool: PokemonEntry[], nextAnswer: PokemonEntry, nextRoundNumber: number) {
    setAnswer(nextAnswer);
    setChoices(buildChoices(activePool, nextAnswer));
    setAttemptsLeft(ATTEMPTS);
    setTried([]);
    setInput("");
    setSuggestions([]);
    setSuggestOpen(false);
    setFeedback(null);
    setWasCorrect(false);
    setRevealedByGiveUp(false);
    setRoundNumber(nextRoundNumber);
    setRoundStartMs(Date.now());
    setNowMs(Date.now());
    setRoundTimeMs(0);
    setPhase("playing");
  }

  function startRun(nextMode: Mode, opts?: { settings?: Settings; challengeQueue?: PokemonEntry[] }) {
    const activeSettings = opts?.settings ?? settings;
    const activePool = poolFor(activeSettings);
    finishedRef.current = false;
    setMode(nextMode);
    setCorrectCount(0);
    setResults([]);
    setStreak(0);
    setTotalTimeMs(0);
    if (nextMode === "quick") {
      queueRef.current = opts?.challengeQueue ?? shuffle(activePool).slice(0, QUICK_TOTAL);
    } else {
      queueRef.current = [];
      recentRef.current = [];
    }
    const first =
      nextMode === "quick" ? queueRef.current[0] : drawAnswer(activePool, []);
    if (nextMode === "timed") {
      setTimedEndMs(Date.now() + TIMED_SECONDS * 1000);
    }
    dealRound(activePool, first, 1);
  }

  // First real round + stored settings/stats, client-side only.
  useEffect(() => {
    const loadedSettings = loadSettings();
    setSettings(loadedSettings);
    setStats(loadStats());
    const params = new URLSearchParams(window.location.search);
    const challenge = params.get("challenge");
    const activePool =
      loadedSettings.generation === 0
        ? gamePool
        : gamePool.filter((p) => p.generation === loadedSettings.generation);
    if (challenge) {
      const slugs = challenge.split(",").map((s) => s.trim()).filter(Boolean);
      const entries = slugs
        .map((slug) => activePool.find((p) => p.slug === slug))
        .filter((p): p is PokemonEntry => Boolean(p));
      if (entries.length > 0) {
        setChallengeLabel("Challenge run — the same Pokémon as your friend's link.");
        startRun("quick", { settings: loadedSettings, challengeQueue: entries.slice(0, QUICK_TOTAL) });
        return;
      }
    }
    startRun("quick", { settings: loadedSettings });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Timed mode: the 60 s countdown ends the game wherever the player is.
  useEffect(() => {
    if (mode !== "timed" || finishedRef.current) return;
    if (timedEndMs > 0 && nowMs >= timedEndMs && phase !== "finished") {
      finishRun();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nowMs, mode, phase, timedEndMs]);

  function recordGuess(correct: boolean, timeMs: number) {
    setStats((prev) => {
      const next: Stats = {
        ...prev,
        guesses: prev.guesses + 1,
        correct: prev.correct + (correct ? 1 : 0),
        totalCorrectTimeMs: prev.totalCorrectTimeMs + (correct ? timeMs : 0),
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  function finishRun() {
    if (finishedRef.current) return;
    finishedRef.current = true;
    // Reveal the current answer if the clock ran out mid-round.
    if (phase === "playing") {
      setRoundTimeMs(Math.max(0, nowMs - roundStartMs));
      setPhase("finished");
    } else {
      setPhase("finished");
    }
    setStats((prev) => {
      const next: Stats = {
        ...prev,
        games: prev.games + 1,
        bestStreak: Math.max(prev.bestStreak, streak),
        bestQuick:
          mode === "quick" && queueRef.current.length === QUICK_TOTAL
            ? Math.max(prev.bestQuick ?? 0, correctCount)
            : prev.bestQuick,
      };
      try {
        localStorage.setItem(STATS_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }

  function reveal(correct: boolean, timeMs: number) {
    setRoundTimeMs(timeMs);
    setWasCorrect(correct);
    setPhase("revealed");
    setTotalTimeMs((t) => t + timeMs);
    setResults((r) => [...r, correct]);
    const nextStreak = correct ? streak + 1 : 0;
    setStreak(nextStreak);
    if (correct) setCorrectCount((c) => c + 1);
    recordGuess(correct, timeMs);
    if (correct) {
      setStats((prev) => {
        const updated = { ...prev, bestStreak: Math.max(prev.bestStreak, nextStreak) };
        try {
          localStorage.setItem(STATS_KEY, JSON.stringify(updated));
        } catch {
          /* ignore */
        }
        return updated;
      });
    }
  }

  function submitGuess(entry: PokemonEntry) {
    if (phase !== "playing") return;
    if (tried.includes(entry.slug)) {
      setFeedback(`You already tried ${prettyName(entry.name)} — pick another one.`);
      return;
    }
    const timeMs = Math.max(0, nowMs - roundStartMs);
    const correct = entry.slug === answer.slug;
    setTried((t) => [...t, entry.slug]);
    if (correct) {
      setFeedback(null);
      reveal(true, timeMs);
    } else {
      const left = attemptsLeft - 1;
      setAttemptsLeft(left);
      if (left <= 0) {
        setFeedback(`Out of attempts — it was ${prettyName(answer.name)}.`);
        reveal(false, timeMs);
      } else {
        setFeedback(
          `Not ${prettyName(entry.name)} — ${left} ${left === 1 ? "attempt" : "attempts"} left.`,
        );
      }
    }
  }

  function submitTypedGuess() {
    const entry = findByName(pool, input);
    if (!entry) {
      setFeedback("That doesn't match a Pokémon — pick one from the suggestions.");
      return;
    }
    setSuggestOpen(false);
    submitGuess(entry);
  }

  function giveUp() {
    if (phase !== "playing") return;
    const timeMs = Math.max(0, nowMs - roundStartMs);
    setRevealedByGiveUp(true);
    setFeedback(`It was ${prettyName(answer.name)}.`);
    reveal(false, timeMs);
  }

  function nextRound() {
    if (mode === "quick") {
      if (roundNumber >= queueRef.current.length) {
        finishRun();
        return;
      }
      dealRound(pool, queueRef.current[roundNumber], roundNumber + 1);
      return;
    }
    dealRound(pool, drawAnswer(pool, recentRef.current), roundNumber + 1);
  }

  function quitRun() {
    finishRun();
  }

  function switchMode(nextMode: Mode) {
    if (nextMode === mode && phase !== "finished") return;
    setChallengeLabel(null);
    startRun(nextMode);
  }

  function applySettings(next: Settings) {
    setSettings(next);
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    // A settings change starts a fresh run with the new rules.
    startRun(mode, { settings: next });
  }

  function updateStats(next: Stats) {
    setStats(next);
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
    } catch {
      setCopied(`${label} — copy failed, long-press the link below.`);
    }
    window.setTimeout(() => setCopied(null), 3000);
  }

  function challengeUrl(queue: PokemonEntry[]): string {
    const slugs = queue.map((p) => p.slug).join(",");
    return `${window.location.origin}/games/whos-that-pokemon?challenge=${slugs}`;
  }

  function shareChallenge() {
    const queue =
      mode === "quick" && queueRef.current.length > 0
        ? queueRef.current
        : shuffle(pool).slice(0, QUICK_TOTAL);
    void copyText(challengeUrl(queue), "Challenge link copied!");
  }

  function shareResult() {
    const text = `Who's That Pokémon? I got ${correctCount}/${mode === "quick" ? QUICK_TOTAL : results.length} right in ${formatClock(totalTimeMs)} — can you beat it? ${window.location.origin}/games/whos-that-pokemon`;
    void copyText(text, "Result copied!");
  }

  // Suggestions appear after two letters, from the active pool.
  function onInputChange(value: string) {
    setInput(value);
    setFeedback(null);
    if (value.trim().length >= 2) {
      const q = value.trim().toLowerCase();
      const matches = pool
        .filter((p) => p.name.toLowerCase().includes(q))
        .sort((a, b) => {
          const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
          const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
          return aStarts - bStarts || a.id - b.id;
        })
        .slice(0, 8);
      setSuggestions(matches);
      setSuggestOpen(true);
    } else {
      setSuggestions([]);
      setSuggestOpen(false);
    }
  }

  const accuracy = stats.guesses > 0 ? Math.round((stats.correct / stats.guesses) * 100) : 0;
  const avgTime =
    stats.correct > 0 ? stats.totalCorrectTimeMs / stats.correct : 0;

  // Dots show the most recent rounds (the last 10 in Endless/Timed).
  const displayResults = results.slice(-10);
  const dotsTotal =
    mode === "quick"
      ? queueRef.current.length
      : Math.min(10, Math.max(displayResults.length, 1));
  const dots = Array.from({ length: dotsTotal }, (_, i) => {
    if (i < displayResults.length) return displayResults[i] ? "correct" : "wrong";
    if (i === displayResults.length && phase === "playing") return "current";
    return "todo";
  });

  const progressLabel =
    mode === "quick"
      ? `${Math.min(roundNumber, queueRef.current.length)}/${queueRef.current.length}`
      : mode === "timed"
        ? `${results.length} answered`
        : `Round ${roundNumber}`;

  const modeTabs: { id: Mode; label: string; sub: string }[] = [
    { id: "quick", label: "Quick 10", sub: "10 Pokémon" },
    { id: "timed", label: "Timed 60s", sub: "One minute" },
    { id: "endless", label: "Endless", sub: "No end" },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* How to Play / What's New */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ⓘ How to Play
        </button>
        <button
          type="button"
          onClick={() => setShowWhatsNew(true)}
          className="relative rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ✨ What&apos;s New
          <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-blue-600" aria-hidden="true" />
        </button>
      </div>

      {/* Mode tabs */}
      <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {modeTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchMode(tab.id)}
            aria-pressed={mode === tab.id}
            className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              mode === tab.id
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            {tab.id === "quick" && "☰ "}
            {tab.id === "timed" && "⏱ "}
            {tab.id === "endless" && "∞ "}
            {tab.label}
            <span className="ml-1 hidden font-normal text-slate-400 sm:inline">· {tab.sub}</span>
          </button>
        ))}
      </div>

      {/* Difficulty + generation line, Settings, Stats */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {settings.difficulty === "hard" ? "Hard" : "Normal"}
          {" · "}
          {settings.generation === 0 ? "All gens" : `Gen ${settings.generation}`}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            ⚙ Settings
          </button>
          <button
            type="button"
            onClick={() => setShowStats(true)}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            📊 Stats
          </button>
        </div>
      </div>

      {challengeLabel && (
        <p className="mt-3 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-200">
          {challengeLabel}
        </p>
      )}

      {isFinished ? (
        /* ---------- Results ---------- */
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            {mode === "timed" ? "Time's up!" : "Run complete!"}
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            You named{" "}
            <strong className="text-slate-900 dark:text-white">
              {correctCount} of {results.length}
            </strong>{" "}
            Pokémon correctly
            {mode === "quick" && correctCount === QUICK_TOTAL ? " — a perfect run!" : "."}
          </p>
          <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <p className="text-xl font-bold text-slate-900 dark:text-white">{accuracy}%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <p className="text-xl font-bold text-slate-900 dark:text-white">{formatClock(totalTimeMs)}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Total time</p>
            </div>
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800">
              <p className="text-xl font-bold text-slate-900 dark:text-white">{stats.bestStreak}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Best streak</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startRun(mode)}
              className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Play again
            </button>
            <button
              type="button"
              onClick={shareChallenge}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Challenge a friend
            </button>
            <button
              type="button"
              onClick={shareResult}
              className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Copy result
            </button>
          </div>
          {copied && (
            <p className="mt-3 text-sm font-medium text-green-600 dark:text-green-400">{copied}</p>
          )}
        </div>
      ) : (
        /* ---------- Game card ---------- */
        <div className="mt-6">
          {/* Progress dots + live timer + quit */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5" aria-label={`Progress: ${progressLabel}`}>
                {dots.map((dot, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 rounded-full ${
                      dot === "correct"
                        ? "bg-green-500"
                        : dot === "wrong"
                          ? "bg-red-400"
                          : dot === "current"
                            ? "bg-blue-600 ring-2 ring-blue-300"
                            : "bg-slate-300 dark:bg-slate-600"
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
                {progressLabel}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold tabular-nums ${
                  mode === "timed" && timedLeftMs <= 10000
                    ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                    : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                }`}
                aria-live="off"
              >
                ⏱ {mode === "timed" ? formatSeconds(timedLeftMs) : formatSeconds(elapsedMs)}
              </span>
              <button
                type="button"
                onClick={quitRun}
                aria-label="Quit this run"
                className="rounded-full border border-slate-300 px-2.5 py-1 text-sm font-bold text-slate-500 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Silhouette card */}
          <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
              <img
                src={settings.difficulty === "hard" ? (answer.sprites.front ?? spriteUrl(answer)) : spriteUrl(answer)}
                alt={revealed ? prettyName(answer.name) : "Mystery Pokémon silhouette"}
                width={224}
                height={224}
                draggable={false}
                className={`h-56 w-56 object-contain transition-all duration-700 ${
                  revealed ? "brightness-100" : "brightness-0"
                } ${settings.difficulty === "hard" && !revealed ? "[image-rendering:pixelated]" : ""}`}
              />
            </div>

            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => playCry(answer.cryUrl, settings.sound)}
                disabled={!settings.sound || !answer.cryUrl}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                🔊 Play Cry
              </button>
              {revealed && (
                <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {prettyName(answer.name)} {formatDexNumber(answer.id)}
                </span>
              )}
            </div>

            {revealed ? (
              <div className="mt-4">
                <p
                  className={`text-lg font-bold ${
                    wasCorrect
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {wasCorrect
                    ? `Correct! It's ${prettyName(answer.name)}!`
                    : revealedByGiveUp
                      ? `It was ${prettyName(answer.name)}.`
                      : `Not quite — it's ${prettyName(answer.name)}.`}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {wasCorrect
                    ? `Guessed in ${formatSeconds(roundTimeMs)} · streak ${streak}`
                    : "Better luck on the next one."}
                </p>
                <button
                  type="button"
                  onClick={nextRound}
                  className="mt-4 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  {mode === "quick" && roundNumber >= queueRef.current.length
                    ? "See results →"
                    : "Next →"}
                </button>
                <Link
                  href={`/know-your-pokemon/${answer.slug}`}
                  className="ml-3 inline-block rounded-full border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  View in Pokédex
                </Link>
              </div>
            ) : (
              <div className="mt-4 text-left">
                {settings.answerStyle === "type" ? (
                  <div className="relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => onInputChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") submitTypedGuess();
                      }}
                      onFocus={() => {
                        if (suggestions.length > 0) setSuggestOpen(true);
                      }}
                      onBlur={() => {
                        // Let a suggestion click land before closing.
                        window.setTimeout(() => setSuggestOpen(false), 150);
                      }}
                      placeholder="Who's that Pokémon?"
                      autoComplete="off"
                      aria-label="Guess the Pokémon"
                      className="w-full rounded-xl border-2 border-blue-500 px-4 py-3 text-base outline-none dark:border-blue-400 dark:bg-slate-800 dark:text-white"
                    />
                    {suggestOpen && suggestions.length > 0 && (
                      <ul className="absolute z-10 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800">
                        {suggestions.map((s) => (
                          <li key={s.slug}>
                            <button
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setInput(prettyName(s.name));
                                setSuggestOpen(false);
                                submitGuess(s);
                              }}
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-slate-800 transition hover:bg-blue-50 dark:text-slate-100 dark:hover:bg-slate-700"
                            >
                              <img
                                src={s.sprites.front ?? spriteUrl(s)}
                                alt=""
                                width={32}
                                height={32}
                                className="h-8 w-8 object-contain"
                              />
                              {prettyName(s.name)}
                              <span className="ml-auto text-xs text-slate-400">
                                {formatDexNumber(s.id)}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={submitTypedGuess}
                        className="flex-1 rounded-xl bg-blue-600 py-3 text-base font-bold text-white transition hover:bg-blue-700 disabled:opacity-40"
                      >
                        Guess! ({attemptsLeft}/{ATTEMPTS})
                      </button>
                      <button
                        type="button"
                        onClick={giveUp}
                        className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        I don&apos;t know
                      </button>
                    </div>
                  </div>
                ) : (
                  <div>
                    <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
                      Pick the name — {attemptsLeft} {attemptsLeft === 1 ? "attempt" : "attempts"} left.
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {choices.map((choice) => {
                        const wasTried = tried.includes(choice.slug);
                        return (
                          <button
                            key={choice.slug}
                            type="button"
                            onClick={() => submitGuess(choice)}
                            disabled={wasTried}
                            className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition disabled:cursor-default disabled:opacity-40 ${
                              wasTried
                                ? "border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800/50"
                                : "border-slate-300 bg-white text-slate-800 hover:border-blue-400 hover:bg-blue-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-blue-500 dark:hover:bg-slate-700"
                            }`}
                          >
                            {prettyName(choice.name)}
                            {wasTried && " ✗"}
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={giveUp}
                        className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        I don&apos;t know
                      </button>
                    </div>
                  </div>
                )}
                {feedback && (
                  <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300" role="status">
                    {feedback}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <p className="mt-6 text-right text-sm">
        <Link href="/contact" className="text-slate-500 underline-offset-2 hover:underline dark:text-slate-400">
          🐞 Report a problem
        </Link>
      </p>

      {/* How to Play modal — opens on every visit */}
      {showHelp && (
        <HowToPlayModal
          instructions={GAME_INSTRUCTIONS["whos-that-pokemon"]}
          onClose={() => setShowHelp(false)}
        />
      )}

      {/* What's New modal */}
      {showWhatsNew && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="What's new"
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
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              <li>
                <strong className="text-slate-900 dark:text-white">Timed 60s mode</strong> — how many
                Pokémon can you name in one minute?
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Play Cry</strong> — guess the mystery
                Pokémon by its cry as well as its shape.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Challenge a friend</strong> — send
                someone the exact same ten Pokémon to beat your score.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Hard mode</strong> — a pixelated
                silhouette for a tougher read.
              </li>
              <li>
                <strong className="text-slate-900 dark:text-white">Stats that stick</strong> — your best
                streak, accuracy and fastest guesses are saved in your browser.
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

      {/* Settings modal */}
      {showSettings && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Settings"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h2>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                aria-label="Close settings"
                className="shrink-0 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Changing a setting starts a fresh run with the new rules.
            </p>

            <h3 className="mt-5 font-bold text-slate-900 dark:text-white">Difficulty</h3>
            <div className="mt-2 flex gap-2">
              {(["normal", "hard"] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => applySettings({ ...settings, difficulty: d })}
                  aria-pressed={settings.difficulty === d}
                  className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    settings.difficulty === d
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {d === "normal" ? "Normal" : "Hard"}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {settings.difficulty === "hard"
                ? "Hard shows a pixelated silhouette, which is tougher to read."
                : "Normal shows a clean black silhouette of the official artwork."}
            </p>

            <h3 className="mt-5 font-bold text-slate-900 dark:text-white">Generation</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => applySettings({ ...settings, generation: g })}
                  aria-pressed={settings.generation === g}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                    settings.generation === g
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {g === 0 ? "All gens" : `Gen ${g}`}
                </button>
              ))}
            </div>

            <h3 className="mt-5 font-bold text-slate-900 dark:text-white">Answer style</h3>
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => applySettings({ ...settings, answerStyle: "type" })}
                aria-pressed={settings.answerStyle === "type"}
                className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  settings.answerStyle === "type"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Type the name
              </button>
              <button
                type="button"
                onClick={() => applySettings({ ...settings, answerStyle: "pick" })}
                aria-pressed={settings.answerStyle === "pick"}
                className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  settings.answerStyle === "pick"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                Pick from names
              </button>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">Sound effects</span>
              <Toggle
                checked={settings.sound}
                onChange={(next) => applySettings({ ...settings, sound: next })}
                label="Sound effects"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowSettings(false)}
              className="mt-6 w-full rounded-full bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Stats modal */}
      {showStats && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Statistics"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowStats(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Your stats</h2>
              <button
                type="button"
                onClick={() => setShowStats(false)}
                aria-label="Close statistics"
                className="shrink-0 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-600 dark:text-slate-300">Games played</dt>
                <dd className="font-bold text-slate-900 dark:text-white">{stats.games}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-600 dark:text-slate-300">Correct guesses</dt>
                <dd className="font-bold text-slate-900 dark:text-white">{stats.correct}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-600 dark:text-slate-300">Accuracy</dt>
                <dd className="font-bold text-slate-900 dark:text-white">{accuracy}%</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-600 dark:text-slate-300">Best streak</dt>
                <dd className="font-bold text-slate-900 dark:text-white">{stats.bestStreak}</dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-600 dark:text-slate-300">Best Quick 10 score</dt>
                <dd className="font-bold text-slate-900 dark:text-white">
                  {stats.bestQuick === null ? "—" : `${stats.bestQuick}/10`}
                </dd>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                <dt className="text-slate-600 dark:text-slate-300">Average time per correct guess</dt>
                <dd className="font-bold text-slate-900 dark:text-white">
                  {stats.correct > 0 ? formatSeconds(avgTime) : "—"}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              Stats live only in this browser — nothing is sent to a server.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => updateStats(DEFAULT_STATS)}
                className="flex-1 rounded-full border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Reset stats
              </button>
              <button
                type="button"
                onClick={() => setShowStats(false)}
                className="flex-1 rounded-full bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
