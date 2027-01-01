"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { gamePool, spriteUrl } from "./game-utils";

/**
 * Daily Pokémon Challenge — original daily game.
 *
 * Five condition questions a day ("Pick a Fire-type Pokémon", "Pick a
 * Generation 3 Pokémon", ...). The day's questions are derived from a
 * seeded RNG keyed by the player's local calendar date, so everyone
 * playing on the same date gets the same five questions in the same
 * order. One scored play per day; a Snapchat-style streak rewards
 * coming back every day and resets after a missed day.
 *
 * Everything (streak, best streak, best score, today's result) lives in
 * localStorage only — no account, nothing sent to a server.
 */

const STORAGE_KEY = "rpp-daily-pokemon-challenge";
const QUESTION_COUNT = 5;
const CHOICE_COUNT = 4;
const BASE_POINTS = 100;
const MAX_SPEED_BONUS = 50;

interface SavedState {
  streak: number;
  bestStreak: number;
  bestScore: number;
  /** Local date key (YYYY-MM-DD) of the last finished challenge. */
  lastPlayed: string | null;
  lastScore: number | null;
  /** Per-question correct flags for the last finished challenge. */
  lastAnswers: boolean[] | null;
}

const EMPTY_SAVE: SavedState = {
  streak: 0,
  bestStreak: 0,
  bestScore: 0,
  lastPlayed: null,
  lastScore: null,
  lastAnswers: null,
};

interface Question {
  prompt: string;
  hint: string;
  choices: PokemonEntry[];
  answerSlug: string;
}

/* ------------------------------------------------------------------ */
/* Date helpers (local calendar day)                                   */
/* ------------------------------------------------------------------ */

function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function shiftKey(key: string, days: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  return dateKey(date);
}

function hoursUntilMidnight(now: Date): number {
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return Math.max(0, Math.ceil((midnight.getTime() - now.getTime()) / 3_600_000));
}

/* ------------------------------------------------------------------ */
/* Seeded RNG — same date, same challenge                              */
/* ------------------------------------------------------------------ */

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/* ------------------------------------------------------------------ */
/* Question building                                                   */
/* ------------------------------------------------------------------ */

interface Condition {
  prompt: string;
  hint: string;
  matches: (p: PokemonEntry) => boolean;
}

const TYPES = [
  "normal", "fire", "water", "electric", "grass", "ice", "fighting",
  "poison", "ground", "flying", "psychic", "bug", "rock", "ghost",
  "dragon", "dark", "steel", "fairy",
];

function cap(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function buildConditions(rng: () => number, hardDay: boolean): Condition[] {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
  const typeA = pick(TYPES);
  // Only pair typeA with a type that actually co-occurs with it in the
  // default-form pool (some pairs, e.g. Normal/Ghost, have no species).
  const partners = TYPES.filter(
    (t) =>
      t !== typeA &&
      gamePool.filter((p) => p.types.includes(typeA) && p.types.includes(t)).length >= 4,
  );
  const typeB = pick(partners);
  const generation = 1 + Math.floor(rng() * 9);
  const region = pick(["Kanto", "Johto", "Hoenn", "Sinnoh", "Unova", "Kalos", "Alola", "Galar", "Paldea"]);
  const statName = pick(["speed", "attack", "defense"] as const);
  const statFloor = hardDay ? 110 : 95;
  const color = pick(["red", "blue", "green", "yellow", "purple", "pink", "brown", "gray", "black", "white"]);

  const conditions: Condition[] = [
    {
      prompt: `Pick a ${cap(typeA)}-type Pokémon`,
      hint: "One of the four carries this type — the others do not.",
      matches: (p) => p.types.includes(typeA),
    },
    {
      prompt: `Pick a Generation ${generation} Pokémon`,
      hint: "Think about which games introduced each of these four.",
      matches: (p) => p.generation === generation,
    },
    {
      prompt: `Pick a Pokémon from the ${region} region`,
      hint: "Only one of the four is native to this region.",
      matches: (p) => p.region === region,
    },
    {
      prompt: `Pick a Pokémon with ${cap(statName)} of ${statFloor} or more`,
      hint: "Base stats only — no training, no items.",
      matches: (p) => p.stats[statName] >= statFloor,
    },
    hardDay
      ? {
          prompt: `Pick a ${cap(typeA)}/${cap(typeB)} dual-type Pokémon`,
          hint: "Both types, on the same Pokémon. The hardest question of the day.",
          matches: (p) => p.types.includes(typeA) && p.types.includes(typeB),
        }
      : {
          prompt: `Pick a mostly ${color} Pokémon`,
          hint: "Judge by the artwork — only one is mainly this colour.",
          matches: (p) => p.color === color,
        },
  ];
  return conditions;
}

function buildQuestions(todayKey: string): Question[] {
  const rng = mulberry32(hashSeed(`daily-pokemon-challenge:${todayKey}`));
  const [y, m, d] = todayKey.split("-").map(Number);
  const weekday = new Date(y, m - 1, d).getDay();
  // Weekends run a harder final question; weekdays stay friendlier.
  const hardDay = weekday === 0 || weekday === 6;
  const conditions = buildConditions(rng, hardDay);
  const usedSlugs = new Set<string>();

  return conditions.map((condition) => {
    let matching = gamePool.filter((p) => condition.matches(p) && !usedSlugs.has(p.slug));
    // Safety net: never leave a question without an answer, even if earlier
    // questions happened to use every matching species.
    if (matching.length === 0) matching = gamePool.filter((p) => condition.matches(p));
    const others = gamePool.filter((p) => !condition.matches(p) && !usedSlugs.has(p.slug));
    const answer = matching[Math.floor(rng() * matching.length)];
    const distractors = seededShuffle(others, rng).slice(0, CHOICE_COUNT - 1);
    const choices = seededShuffle([answer, ...distractors], rng);
    choices.forEach((c) => usedSlugs.add(c.slug));
    return { prompt: condition.prompt, hint: condition.hint, choices, answerSlug: answer.slug };
  });
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

type Phase = "loading" | "ready" | "playing" | "finished" | "already-played";

export default function DailyChallengeGame() {
  const [todayKey, setTodayKey] = useState<string>("");
  const [hoursLeft, setHoursLeft] = useState(0);
  const questions = useMemo(
    () => (todayKey ? buildQuestions(todayKey) : []),
    [todayKey],
  );

  const [phase, setPhase] = useState<Phase>("loading");
  const [save, setSave] = useState<SavedState>(EMPTY_SAVE);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [score, setScore] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);
  const questionStart = useRef<number>(0);

  // Load saved streak/result once, on the client.
  useEffect(() => {
    const key = dateKey(new Date());
    setTodayKey(key);
    setHoursLeft(hoursUntilMidnight(new Date()));
    let loaded = EMPTY_SAVE;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = { ...EMPTY_SAVE, ...(JSON.parse(raw) as Partial<SavedState>) };
    } catch {
      loaded = EMPTY_SAVE;
    }
    setSave(loaded);
    setPhase(loaded.lastPlayed === key ? "already-played" : "ready");
  }, []);

  // Tick the per-question timer while a question is open.
  useEffect(() => {
    if (phase !== "playing" || picked !== null) return;
    const id = window.setInterval(() => {
      setElapsed(Math.floor((Date.now() - questionStart.current) / 1000));
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, picked, index]);

  const yesterdayKey = todayKey ? shiftKey(todayKey, -1) : "";
  const playedToday = save.lastPlayed === todayKey;
  const streakAlive = save.lastPlayed === todayKey || save.lastPlayed === yesterdayKey;
  const displayStreak = streakAlive ? save.streak : 0;
  const streakAtRisk = !playedToday && save.lastPlayed === yesterdayKey && save.streak > 0;

  function persist(next: SavedState) {
    setSave(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage unavailable (private mode): the game still works for today.
    }
  }

  function start() {
    setIndex(0);
    setAnswers([]);
    setScore(0);
    setPicked(null);
    setElapsed(0);
    questionStart.current = Date.now();
    setPhase("playing");
  }

  function choose(choice: PokemonEntry) {
    if (picked !== null) return;
    const question = questions[index];
    const correct = choice.slug === question.answerSlug;
    const seconds = (Date.now() - questionStart.current) / 1000;
    const bonus = correct ? Math.max(0, MAX_SPEED_BONUS - Math.floor(seconds) * 2) : 0;
    setPicked(choice.slug);
    setAnswers((prev) => [...prev, correct]);
    if (correct) setScore((prev) => prev + BASE_POINTS + bonus);
  }

  function next() {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setPicked(null);
      setElapsed(0);
      questionStart.current = Date.now();
      return;
    }
    // Finish: update the streak Snapchat-style.
    const newStreak = save.lastPlayed === yesterdayKey ? save.streak + 1 : 1;
    persist({
      streak: newStreak,
      bestStreak: Math.max(save.bestStreak, newStreak),
      bestScore: Math.max(save.bestScore, score),
      lastPlayed: todayKey,
      lastScore: score,
      lastAnswers: answers,
    });
    setPhase("finished");
  }

  async function share(resultScore: number, resultAnswers: boolean[], streak: number) {
    const squares = resultAnswers.map((ok) => (ok ? "🟩" : "⬜")).join("");
    const text =
      `Daily Pokémon Challenge ${todayKey}\n${squares} ${resultScore} points\n` +
      `🔥 ${streak} day streak\nhttps://randomfreepokemon.com/games/daily-pokemon-challenge`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Daily Pokémon Challenge", text });
        return;
      }
      throw new Error("no share api");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      } catch {
        // Clipboard blocked too — nothing else sensible to do.
      }
    }
  }

  const question = questions[index];
  const finalScore = phase === "already-played" ? save.lastScore ?? 0 : score;
  const finalAnswers = phase === "already-played" ? save.lastAnswers ?? [] : answers;

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* Streak banner — always visible */}
      <div
        className={`flex items-center justify-between rounded-2xl border p-4 shadow-sm ${
          streakAtRisk
            ? "border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
            : "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className={`text-4xl ${streakAtRisk || displayStreak === 0 ? "opacity-40 grayscale" : ""}`} aria-hidden>
            🔥
          </span>
          <div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {displayStreak} day streak
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {playedToday
                ? "Today's challenge is done — come back tomorrow to grow it."
                : streakAtRisk
                  ? `Your streak ends in ${hoursLeft} ${hoursLeft === 1 ? "hour" : "hours"}! Play today to keep it alive.`
                  : displayStreak > 0
                    ? "Play today's challenge to keep your streak going."
                    : "Play today to start your streak."}
            </p>
          </div>
        </div>
        <div className="text-right text-sm text-slate-600 dark:text-slate-300">
          <p>
            Best streak <strong className="text-slate-900 dark:text-white">{save.bestStreak}</strong>
          </p>
          <p>
            Best score <strong className="text-slate-900 dark:text-white">{save.bestScore}</strong>
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {phase === "loading" && (
          <p className="text-center text-slate-600 dark:text-slate-300">Loading today&apos;s challenge…</p>
        )}

        {phase === "ready" && (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Today&apos;s challenge is ready</h2>
            <p className="mx-auto mt-2 max-w-md text-slate-600 dark:text-slate-300">
              Five questions, four Pokémon each. Pick the one that fits the condition —
              faster correct answers earn a speed bonus. Everyone gets the same five
              questions today, and you get one scored play.
            </p>
            <button
              type="button"
              onClick={start}
              className="mt-6 rounded-full bg-orange-500 px-8 py-3 text-lg font-bold text-white shadow transition hover:bg-orange-600"
            >
              ▶ Play today&apos;s challenge
            </button>
          </div>
        )}

        {phase === "playing" && question && (
          <div>
            <div className="flex items-center justify-between text-sm font-semibold text-slate-500 dark:text-slate-400">
              <span>
                Question {index + 1} of {QUESTION_COUNT}
              </span>
              <span>⏱ {elapsed}s</span>
              <span>{score} points</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full bg-orange-500 transition-all"
                style={{ width: `${((index + (picked ? 1 : 0)) / QUESTION_COUNT) * 100}%` }}
              />
            </div>
            <h2 className="mt-5 text-center text-2xl font-bold text-slate-900 dark:text-white">
              {question.prompt}
            </h2>
            <p className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">{question.hint}</p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              {question.choices.map((choice) => {
                const isAnswer = choice.slug === question.answerSlug;
                const isPicked = picked === choice.slug;
                const revealed = picked !== null;
                const stateClass = !revealed
                  ? "border-slate-200 hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md dark:border-slate-700"
                  : isAnswer
                    ? "border-green-500 bg-green-50 dark:bg-green-950"
                    : isPicked
                      ? "border-red-500 bg-red-50 dark:bg-red-950"
                      : "border-slate-200 opacity-60 dark:border-slate-700";
                return (
                  <button
                    key={choice.slug}
                    type="button"
                    disabled={revealed}
                    onClick={() => choose(choice)}
                    className={`rounded-2xl border-2 bg-white p-4 text-center shadow-sm transition dark:bg-slate-900 ${stateClass}`}
                  >
                    {/* Local sprite from public/pokemon-sprites — plain img matches other games */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={spriteUrl(choice)}
                      alt={choice.name}
                      width={120}
                      height={120}
                      className="mx-auto h-28 w-28 object-contain"
                      loading="lazy"
                    />
                    <span className="mt-2 block font-bold capitalize text-slate-900 dark:text-white">
                      {choice.name.replace(/-/g, " ")}
                    </span>
                    {revealed && (
                      <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                        {choice.types.map(cap).join(" / ")} · Gen {choice.generation} · {choice.region}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {picked !== null && (
              <div className="mt-6 text-center">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {picked === question.answerSlug
                    ? "✅ Correct! Speed bonus added."
                    : `❌ Not that one — the answer was ${question.choices
                        .find((c) => c.slug === question.answerSlug)
                        ?.name.replace(/-/g, " ")}.`}
                </p>
                <button
                  type="button"
                  onClick={next}
                  className="mt-4 rounded-full bg-orange-500 px-8 py-3 font-bold text-white shadow transition hover:bg-orange-600"
                >
                  {index + 1 < QUESTION_COUNT ? "Next question →" : "See my result"}
                </button>
              </div>
            )}
          </div>
        )}

        {(phase === "finished" || phase === "already-played") && (
          <div className="text-center">
            <p className="text-5xl" aria-hidden>
              {finalAnswers.filter(Boolean).length >= 4 ? "🏆" : finalAnswers.filter(Boolean).length >= 2 ? "🎉" : "💪"}
            </p>
            <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
              {phase === "finished" ? "Challenge complete!" : "You already played today"}
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              You scored <strong className="text-slate-900 dark:text-white">{finalScore} points</strong> —{" "}
              {finalAnswers.filter(Boolean).length} of {QUESTION_COUNT} correct.
            </p>
            <p className="mt-3 text-2xl tracking-widest" aria-label="Your answers">
              {finalAnswers.map((ok) => (ok ? "🟩" : "⬜")).join("")}
            </p>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              🔥 {displayStreak} day streak · New challenge in {hoursLeft}{" "}
              {hoursLeft === 1 ? "hour" : "hours"} (at midnight).
            </p>
            <button
              type="button"
              onClick={() => share(finalScore, finalAnswers, displayStreak)}
              className="mt-6 rounded-full bg-orange-500 px-8 py-3 font-bold text-white shadow transition hover:bg-orange-600"
            >
              {copied ? "✅ Copied!" : "📣 Share my result"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
