"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import HowToPlayModal from "./HowToPlayModal";
import { GAME_INSTRUCTIONS } from "@/lib/game-instructions";
import { shuffle } from "./game-utils";
import { playPuzzleSound } from "@/lib/puzzle-sounds";
import animalData from "../../../data/animal-pokemon.json";

/**
 * Animal Pokémon Game — a tap-to-place jigsaw game with cute animals.
 *
 * Same tap-tap mechanic as the Pokémon Picture Puzzle, but the target
 * is one of 100 local animal pictures (no remote images). Every level
 * brings a brand-new animal: the game walks through a shuffled
 * rotation of all 100 animals and never repeats one until the whole
 * pool has been shown, then reshuffles for a new cycle. Difficulty
 * grows with the level automatically — Levels 1–2 are Easy (3×3),
 * Levels 3–4 are Medium (4×4), Level 5 and up are Hard (6×6). The
 * picture's colours shift every level (a CSS hue-rotate), so the same
 * animal looks fresh again later in the cycle. 90 seconds on the
 * clock for every difficulty, 3 hints per round, and sounds made with
 * WebAudio (no audio files). The level, rotation, best times and win
 * streak are saved in the browser forever — no account, no server.
 *
 * Render safety: the animal, level and all saved settings are picked
 * inside effects, never during render. The timer is a useEffect +
 * setInterval with cleanup; the win/fail switch lives in its own
 * effect so no state update ever happens inside another state's
 * updater.
 */

const ROUND_SECONDS = 90;
const BEST_KEY = "rpp-animal-pokemon-best";
const SOUND_KEY = "rpp-animal-pokemon-sound";
const LEVEL_KEY = "rpp-animal-pokemon-level";
const ROTATION_KEY = "rpp-animal-pokemon-rotation";
const STREAK_KEY = "rpp-animal-pokemon-streak";

type Difficulty = "easy" | "medium" | "hard";
type Status = "playing" | "won" | "lost";

const DIFFICULTIES: Record<Difficulty, { grid: number }> = {
  easy: { grid: 3 },
  medium: { grid: 4 },
  hard: { grid: 6 },
};

function difficultyLabel(diff: Difficulty): string {
  return diff === "easy" ? "Easy" : diff === "medium" ? "Medium" : "Hard";
}

/** Difficulty is automatic: it grows with the level, never chosen. */
function difficultyForLevel(level: number): Difficulty {
  if (level <= 2) return "easy";
  if (level <= 4) return "medium";
  return "hard";
}

interface BestTimes {
  easy: number | null;
  medium: number | null;
  hard: number | null;
}

const EMPTY_BEST: BestTimes = { easy: null, medium: null, hard: null };

interface AnimalEntry {
  slug: string;
  name: string;
  image: string;
}

const ANIMALS: AnimalEntry[] = animalData as AnimalEntry[];
const ALL_SLUGS = ANIMALS.map((a) => a.slug);

function animalBySlug(slug: string): AnimalEntry {
  return ANIMALS.find((a) => a.slug === slug) ?? ANIMALS[0];
}

function formatTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** A fresh shuffled walk through all 100 animals. */
function freshRotation(): { order: string[]; index: number } {
  return { order: shuffle(ALL_SLUGS), index: 0 };
}

function isValidRotation(
  value: unknown,
): value is { order: string[]; index: number } {
  if (!value || typeof value !== "object") return false;
  const v = value as { order?: unknown; index?: unknown };
  if (!Array.isArray(v.order) || v.order.length !== ALL_SLUGS.length) {
    return false;
  }
  if (typeof v.index !== "number" || !Number.isInteger(v.index)) {
    return false;
  }
  if (v.index < 0 || v.index >= ALL_SLUGS.length) return false;
  const seen = new Set<string>();
  for (const slug of v.order) {
    if (typeof slug !== "string" || seen.has(slug)) return false;
    if (!ALL_SLUGS.includes(slug)) return false;
    seen.add(slug);
  }
  return true;
}

function loadRotation(): { order: string[]; index: number } {
  try {
    const raw = window.localStorage.getItem(ROTATION_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isValidRotation(parsed)) return parsed;
    }
  } catch {
    // Storage blocked or corrupt — a fresh rotation is dealt below.
  }
  const fresh = freshRotation();
  try {
    window.localStorage.setItem(ROTATION_KEY, JSON.stringify(fresh));
  } catch {
    // Storage blocked — the rotation just won't be remembered.
  }
  return fresh;
}

function saveRotation(rotation: { order: string[]; index: number }): void {
  try {
    window.localStorage.setItem(ROTATION_KEY, JSON.stringify(rotation));
  } catch {
    // Storage blocked — the rotation just won't be remembered.
  }
}

export default function AnimalPuzzleGame() {
  const [animal, setAnimal] = useState<AnimalEntry | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [level, setLevel] = useState(1);
  const [gridSize, setGridSize] = useState(3);
  const [rotation, setRotation] = useState<{ order: string[]; index: number }>(
    { order: [], index: 0 },
  );
  const [tray, setTray] = useState<number[]>([]);
  const [board, setBoard] = useState<(number | null)[]>([]);
  const [locked, setLocked] = useState<boolean[]>([]);
  const [selectedTray, setSelectedTray] = useState<number | null>(null);
  const [hintSlot, setHintSlot] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [status, setStatus] = useState<Status>("playing");
  const [hintsLeft, setHintsLeft] = useState(3);
  const [soundOn, setSoundOn] = useState(true);
  const [showHelp, setShowHelp] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [best, setBest] = useState<BestTimes>(EMPTY_BEST);
  const [streak, setStreak] = useState(0);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);

  // Mirror of secondsLeft for the win handler (always the freshest value).
  const secondsLeftRef = useRef(ROUND_SECONDS);
  useEffect(() => {
    secondsLeftRef.current = secondsLeft;
  }, [secondsLeft]);

  const startRound = (entry: AnimalEntry, roundLevel: number) => {
    const diff = difficultyForLevel(roundLevel);
    const n = DIFFICULTIES[diff].grid;
    const total = n * n;
    setAnimal(entry);
    setDifficulty(diff);
    setGridSize(n);
    setTray(shuffle(Array.from({ length: total }, (_, i) => i)));
    setBoard(Array<number | null>(total).fill(null));
    setLocked(Array<boolean>(total).fill(false));
    setSelectedTray(null);
    setHintSlot(null);
    setMoves(0);
    setHintsLeft(3);
    setSecondsLeft(ROUND_SECONDS);
    setStatus("playing");
    setTimeTaken(null);
    setShowPreview(false);
  };

  // First round + saved settings, once after mount.
  useEffect(() => {
    let savedLevel = 1;
    try {
      const savedSound = window.localStorage.getItem(SOUND_KEY);
      if (savedSound === "off") setSoundOn(false);
      const savedBest = window.localStorage.getItem(BEST_KEY);
      if (savedBest) {
        const parsed = JSON.parse(savedBest) as Partial<BestTimes>;
        setBest({
          easy: parsed.easy ?? null,
          medium: parsed.medium ?? null,
          hard: parsed.hard ?? null,
        });
      }
      const savedLevelRaw = window.localStorage.getItem(LEVEL_KEY);
      if (savedLevelRaw) {
        const parsedLevel = parseInt(savedLevelRaw, 10);
        if (Number.isFinite(parsedLevel) && parsedLevel >= 1) {
          savedLevel = parsedLevel;
          setLevel(parsedLevel);
        }
      }
      const savedStreak = window.localStorage.getItem(STREAK_KEY);
      if (savedStreak) {
        const parsedStreak = parseInt(savedStreak, 10);
        if (Number.isFinite(parsedStreak) && parsedStreak >= 0) {
          setStreak(parsedStreak);
        }
      }
    } catch {
      // Storage blocked (e.g. private mode) — defaults stand.
    }
    const loaded = loadRotation();
    setRotation(loaded);
    startRound(animalBySlug(loaded.order[loaded.index]), savedLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 90-second countdown, only while a round is being played.
  useEffect(() => {
    if (status !== "playing" || !animal) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [status, animal]);

  // Time runs out — only fires once, because status flips to "lost".
  useEffect(() => {
    if (status === "playing" && secondsLeft === 0 && animal) {
      setStatus("lost");
      setStreak(0);
      try {
        window.localStorage.setItem(STREAK_KEY, "0");
      } catch {
        // Storage blocked — the streak just won't be remembered.
      }
      playPuzzleSound("wrong", soundOn);
    }
  }, [secondsLeft, status, animal, soundOn]);

  const art = animal ? animal.image : "";
  /** The picture's colours shift every level so it always looks fresh. */
  const hue = (level * 47) % 360;
  const hueFilter = `hue-rotate(${hue}deg)`;

  /** CSS that shows one slice of the artwork: tile id = its correct slot. */
  const tileStyle = (tileId: number): CSSProperties => {
    const col = tileId % gridSize;
    const row = Math.floor(tileId / gridSize);
    const pos = (v: number) =>
      gridSize <= 1 ? "0%" : `${(v / (gridSize - 1)) * 100}%`;
    return {
      backgroundImage: `url(${art})`,
      backgroundSize: `${gridSize * 100}% ${gridSize * 100}%`,
      backgroundPosition: `${pos(col)} ${pos(row)}`,
      filter: hueFilter,
    };
  };

  const placeTile = (slot: number) => {
    if (status !== "playing" || selectedTray === null) return;
    if (board[slot] !== null) return; // Occupied — take the tile back first.
    const tileId = selectedTray;
    const correct = tileId === slot;
    const newBoard = [...board];
    newBoard[slot] = tileId;
    const newLocked = [...locked];
    if (correct) newLocked[slot] = true;
    setBoard(newBoard);
    setTray((t) => t.filter((tId) => tId !== tileId));
    setLocked(newLocked);
    setMoves((m) => m + 1);
    setSelectedTray(null);
    setHintSlot(null);
    playPuzzleSound(correct ? "correct" : "wrong", soundOn);

    if (correct && newLocked.every(Boolean)) {
      const taken = ROUND_SECONDS - secondsLeftRef.current;
      setTimeTaken(taken);
      setStatus("won");
      playPuzzleSound("win", soundOn);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      try {
        window.localStorage.setItem(STREAK_KEY, String(nextStreak));
      } catch {
        // Storage blocked — the streak just won't be remembered.
      }
      const currentBest = best[difficulty];
      if (currentBest === null || taken < currentBest) {
        const next = { ...best, [difficulty]: taken };
        setBest(next);
        try {
          window.localStorage.setItem(BEST_KEY, JSON.stringify(next));
        } catch {
          // Storage blocked — the best time just won't be remembered.
        }
      }
    }
  };

  /** Tap a placed (not locked) tile to send it back to the tray. */
  const returnTile = (slot: number) => {
    if (status !== "playing" || locked[slot]) return;
    const tileId = board[slot];
    if (tileId === null) return;
    const newBoard = [...board];
    newBoard[slot] = null;
    setBoard(newBoard);
    setTray((t) => [...t, tileId]);
    setHintSlot(null);
    playPuzzleSound("click", soundOn);
  };

  const selectTrayTile = (tileId: number) => {
    if (status !== "playing") return;
    setSelectedTray((prev) => (prev === tileId ? null : tileId));
    setHintSlot(null);
    playPuzzleSound("click", soundOn);
  };

  const useHint = () => {
    if (status !== "playing" || hintsLeft <= 0) return;
    let targetTile: number | null = null;
    if (selectedTray !== null) {
      targetTile = selectedTray;
    } else if (tray.length > 0) {
      targetTile = tray[Math.floor(Math.random() * tray.length)];
    }
    if (targetTile === null) return;
    // A tile's id is its correct slot, so highlight that slot.
    setHintSlot(targetTile);
    setHintsLeft((h) => h - 1);
    playPuzzleSound("click", soundOn);
  };

  /**
   * Move to the next animal in the rotation. When the whole pool of 100
   * has been shown, reshuffle into a brand-new cycle. The rotation is
   * saved so an animal never repeats until the cycle is finished.
   */
  const advanceRotation = (): { order: string[]; index: number } => {
    let next: { order: string[]; index: number };
    if (rotation.index + 1 < rotation.order.length) {
      next = { order: rotation.order, index: rotation.index + 1 };
    } else {
      next = freshRotation();
    }
    setRotation(next);
    saveRotation(next);
    return next;
  };

  /** Shuffle: a different animal from the rotation, same level. */
  const shufflePuzzle = () => {
    playPuzzleSound("click", soundOn);
    const next = advanceRotation();
    startRound(animalBySlug(next.order[next.index]), level);
  };

  const replaySameAnimal = () => {
    if (!animal) return;
    playPuzzleSound("click", soundOn);
    startRound(animal, level);
  };

  /** Win → next level: level up, save it forever, and deal a new animal. */
  const nextLevel = () => {
    if (!animal) return;
    playPuzzleSound("click", soundOn);
    const newLevel = level + 1;
    setLevel(newLevel);
    try {
      window.localStorage.setItem(LEVEL_KEY, String(newLevel));
    } catch {
      // Storage blocked — the level just won't be remembered.
    }
    const next = advanceRotation();
    startRound(animalBySlug(next.order[next.index]), newLevel);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    try {
      window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      // Storage blocked — the choice just won't be remembered.
    }
    if (next) playPuzzleSound("click", true);
  };

  const total = gridSize * gridSize;
  const lockedCount = locked.filter(Boolean).length;
  const lowTime = status === "playing" && secondsLeft <= 10;
  const bestForDifficulty = best[difficulty];
  const modeBadge =
    "rounded-full bg-blue-100 px-3 py-1 text-xs font-bold whitespace-nowrap text-blue-700 dark:bg-blue-950 dark:text-blue-300";

  if (!animal) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <p className="text-slate-600 dark:text-slate-300">
          Picking an animal for your puzzle…
        </p>
      </div>
    );
  }

  const displayName = animal.name;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
      {showHelp && (
        <HowToPlayModal
          instructions={GAME_INSTRUCTIONS["animal-pokemon"]}
          onClose={() => setShowHelp(false)}
        />
      )}

      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of the ${displayName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {displayName}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              This is the picture you are building. The timer keeps running
              while you peek!
            </p>
            <img
              src={art}
              alt={displayName}
              width={400}
              height={400}
              style={{ filter: hueFilter }}
              className="mx-auto mt-4 h-64 w-64 object-contain"
            />
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="mt-5 w-full rounded-full bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Back to the puzzle
            </button>
          </div>
        </div>
      )}

      {/* Header: title + level badge */}
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          🐾 Animal Puzzle
        </h2>
        <span className="flex items-center gap-2">
          {streak > 0 && (
            <span className={modeBadge}>🔥 {streak} in a row</span>
          )}
          <span className={modeBadge}>
            Level {String(level).padStart(2, "0")}
          </span>
        </span>
      </div>

      {/* Stat cards: Time / Moves / Pieces — sticky so the countdown stays
          visible while the player scrolls down to the board. */}
      <div className="sticky top-16 z-30 mt-4 grid grid-cols-3 gap-2 bg-white/95 py-2 backdrop-blur sm:gap-3 dark:bg-[#0a0a0a]/95">
        <div
          className={`rounded-xl px-2 py-3 text-center ${
            lowTime
              ? "animate-pulse bg-red-50 dark:bg-red-950"
              : "bg-blue-50 dark:bg-blue-950"
          }`}
        >
          <p aria-hidden="true" className="text-lg leading-none">
            ⏱
          </p>
          <p
            className={`mt-1 text-2xl font-extrabold tabular-nums ${
              lowTime
                ? "text-red-600 dark:text-red-400"
                : "text-blue-600 dark:text-blue-400"
            }`}
          >
            {formatTime(secondsLeft)}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Time
          </p>
        </div>
        <div className="rounded-xl bg-blue-50 px-2 py-3 text-center dark:bg-blue-950">
          <p aria-hidden="true" className="text-lg leading-none">
            👆
          </p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-blue-600 dark:text-blue-400">
            {moves}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Moves
          </p>
        </div>
        <div className="rounded-xl bg-blue-50 px-2 py-3 text-center dark:bg-blue-950">
          <p aria-hidden="true" className="text-lg leading-none">
            🧩
          </p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-blue-600 dark:text-blue-400">
            {lockedCount}/{total}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Pieces
          </p>
        </div>
      </div>

      {/* Target Image */}
      <div className="mt-6">
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          Target Image
        </p>
        <div className="mt-2 flex items-center gap-3">
          <img
            src={art}
            alt={displayName}
            width={112}
            height={112}
            style={{ filter: hueFilter }}
            className="h-24 w-24 shrink-0 rounded-xl border border-slate-200 bg-white object-contain sm:h-28 sm:w-28 dark:border-slate-700"
          />
          <div>
            <p className="text-xl font-bold text-slate-900 dark:text-white">
              {displayName}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {difficultyLabel(difficulty)} · {gridSize} × {gridSize}
            </p>
            {bestForDifficulty !== null && (
              <p className="mt-1 text-sm font-semibold text-green-600 dark:text-green-400">
                🏆 Best time ({difficultyLabel(difficulty)}):{" "}
                {formatTime(bestForDifficulty)}
              </p>
            )}
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              🎨 Level colors keep changing — this animal looks different on
              every level!
            </p>
          </div>
        </div>
      </div>

      {/* Sound / help */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
          {difficultyLabel(difficulty)} · {gridSize * gridSize} pieces
        </span>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          {soundOn ? "🔊 Sound on" : "🔇 Sound off"}
        </button>
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          ? How to play
        </button>
      </div>

      {status === "playing" && (
        <>
          {/* Board header */}
          <div className="mt-6 flex items-center justify-between gap-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Puzzle Board - {gridSize} × {gridSize}
            </h3>
            <span className={modeBadge}>
              {difficultyLabel(difficulty)} Mode
            </span>
          </div>

          {/* Board */}
          <div
            className="mx-auto mt-3 grid w-full max-w-[480px] gap-1.5"
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
            role="grid"
            aria-label="Puzzle board"
          >
            {Array.from({ length: total }, (_, slot) => {
              const placed = board[slot];
              const isHinted = hintSlot === slot && placed === null;
              if (placed === null) {
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => placeTile(slot)}
                    aria-label={
                      selectedTray === null
                        ? `Empty slot ${slot + 1} — pick a piece first`
                        : `Place piece in slot ${slot + 1}`
                    }
                    className={`aspect-square rounded-lg border-2 border-dashed transition ${
                      isHinted
                        ? "animate-pulse border-amber-400 bg-amber-100 dark:bg-amber-900/40"
                        : selectedTray !== null
                          ? "border-blue-300 bg-blue-50 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-950/40 dark:hover:bg-blue-900/40"
                          : "border-slate-300 bg-slate-100 dark:border-slate-600 dark:bg-slate-800"
                    }`}
                  />
                );
              }
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => returnTile(slot)}
                  aria-label={
                    locked[slot]
                      ? `Correct piece, slot ${slot + 1}, locked in place`
                      : `Piece in slot ${slot + 1} — tap to send it back to the tray`
                  }
                  style={tileStyle(placed)}
                  className={`aspect-square rounded-lg border bg-white transition ${
                    locked[slot]
                      ? "cursor-default border-green-500 ring-2 ring-green-500"
                      : "border-slate-300 hover:opacity-80 dark:border-slate-600"
                  }`}
                />
              );
            })}
          </div>

          {/* Buttons row: Hint / Preview / Shuffle */}
          <div className="mx-auto mt-4 grid w-full max-w-[480px] grid-cols-3 gap-2">
            <button
              type="button"
              onClick={useHint}
              disabled={hintsLeft <= 0}
              className="rounded-xl bg-blue-50 px-2 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
            >
              💡 Hint ({hintsLeft} left)
            </button>
            <button
              type="button"
              onClick={() => {
                setShowPreview(true);
                playPuzzleSound("click", soundOn);
              }}
              className="rounded-xl bg-blue-50 px-2 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
            >
              👁 Preview
            </button>
            <button
              type="button"
              onClick={shufflePuzzle}
              className="rounded-xl bg-blue-50 px-2 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
            >
              🔀 Shuffle
            </button>
          </div>

          {/* Tray */}
          <p className="mt-6 text-center text-sm font-semibold text-slate-700 dark:text-slate-200">
            Pieces — tap one, then tap an empty board slot
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {tray.map((tileId) => (
              <button
                key={tileId}
                type="button"
                onClick={() => selectTrayTile(tileId)}
                aria-label={`Puzzle piece ${tileId + 1}`}
                aria-pressed={selectedTray === tileId}
                style={tileStyle(tileId)}
                className={`rounded-lg border bg-white transition ${
                  gridSize === 6
                    ? "h-12 w-12 sm:h-14 sm:w-14"
                    : "h-20 w-20 sm:h-24 sm:w-24"
                } ${
                  selectedTray === tileId
                    ? "scale-105 border-blue-600 ring-4 ring-blue-500"
                    : "border-slate-300 hover:scale-105 hover:border-blue-400 dark:border-slate-600"
                }`}
              />
            ))}
            {tray.length === 0 && (
              <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
                All pieces are on the board — tap a wrong piece to take it
                back.
              </p>
            )}
          </div>
        </>
      )}

      {status === "won" && (
        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-green-300 bg-green-50 p-6 text-center dark:border-green-800 dark:bg-green-950">
          <p className="text-4xl" aria-hidden="true">
            🐾
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            Level {level} Complete!
          </h2>
          <p className="mt-2 text-slate-700 dark:text-slate-200">
            You built the {displayName} in{" "}
            <strong>{formatTime(timeTaken ?? 0)}</strong> with{" "}
            <strong>{moves}</strong> moves.
          </p>
          {bestForDifficulty !== null && (
            <p className="mt-1 text-sm font-semibold text-green-700 dark:text-green-400">
              🏆 Best time ({difficultyLabel(difficulty)}):{" "}
              {formatTime(bestForDifficulty)}
              {timeTaken !== null && timeTaken <= bestForDifficulty
                ? " — a new best!"
                : ""}
            </p>
          )}
          {streak > 0 && (
            <p className="mt-1 text-sm font-semibold text-orange-600 dark:text-orange-400">
              🔥 Streak: {streak} {streak === 1 ? "level" : "levels"} in a
              row — keep going!
            </p>
          )}
          <img
            src={art}
            alt={displayName}
            width={160}
            height={160}
            style={{ filter: hueFilter }}
            className="mx-auto mt-4 h-40 w-40 object-contain"
          />
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={nextLevel}
              className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Next Level →
            </button>
            <button
              type="button"
              onClick={replaySameAnimal}
              className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Replay Level
            </button>
          </div>
        </div>
      )}

      {status === "lost" && (
        <div className="mx-auto mt-6 max-w-md rounded-2xl border border-red-300 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-950">
          <p className="text-4xl" aria-hidden="true">
            ⏰
          </p>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            Time&apos;s Up!
          </h2>
          <p className="mt-2 text-slate-700 dark:text-slate-200">
            The 90 seconds ran out. Here is the picture you were building —
            the <strong>{displayName}</strong>.
          </p>
          <img
            src={art}
            alt={displayName}
            width={200}
            height={200}
            style={{ filter: hueFilter }}
            className="mx-auto mt-4 h-48 w-48 object-contain"
          />
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={replaySameAnimal}
              className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={shufflePuzzle}
              className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              New Animal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
