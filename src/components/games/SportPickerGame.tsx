"use client";

import { useEffect, useMemo, useState } from "react";
import HowToPlayModal from "./HowToPlayModal";
import type { GameInstructions } from "@/lib/game-instructions";
import {
  BOARD_COLS,
  BOARD_ROWS,
  BOARD_SIZE,
  checkWin,
  generateBoard,
  parseSavedLevel,
  pickTarget,
  serializeLevel,
  type SportPlayer,
} from "@/lib/sport-picker";

/**
 * The playable Football / Cricket Pokémon Picker board.
 *
 * Generic over the sport: the page passes its 351-player roster, a
 * localStorage key and the sport's How to Play text. Everything else —
 * the 12 x 15 grid, the target at the top, the difficulty curve and the
 * permanent level save — lives here and in src/lib/sport-picker.ts.
 *
 * Render safety: the board is a pure function of (level, attempt), so
 * the first paint is deterministic. The saved level is only read inside
 * an effect (never during render), and the game area renders after
 * mount so a resumed level never flashes a different board.
 */
export default function SportPickerGame({
  players,
  storageKey,
  coverEmoji,
  instructions,
}: {
  players: SportPlayer[];
  storageKey: string;
  coverEmoji: string;
  instructions: GameInstructions;
}) {
  const [mounted, setMounted] = useState(false);
  const [level, setLevel] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [revealed, setRevealed] = useState<ReadonlySet<number>>(new Set());
  const [clicks, setClicks] = useState(0);
  const [won, setWon] = useState<number[] | null>(null);
  const [showHelp, setShowHelp] = useState(true);

  useEffect(() => {
    try {
      const saved = parseSavedLevel(
        window.localStorage.getItem(storageKey),
        Date.now(),
      );
      if (saved !== 1) setLevel(saved);
    } catch {
      // No saved level (or storage blocked) — start at level 1.
    }
    setMounted(true);
  }, [storageKey]);

  const target = useMemo(
    () => pickTarget(players, level, attempt),
    [players, level, attempt],
  );
  const board = useMemo(
    () => generateBoard(players, target.slug, level, attempt),
    [players, target, level, attempt],
  );
  const bySlug = useMemo(
    () => new Map(players.map((p) => [p.slug, p])),
    [players],
  );

  const resetRound = () => {
    setRevealed(new Set());
    setClicks(0);
    setWon(null);
  };

  const handleCellClick = (idx: number) => {
    if (won || revealed.has(idx)) return;
    const next = new Set(revealed);
    next.add(idx);
    setRevealed(next);
    setClicks((c) => c + 1);
    const win = checkWin(board.cells, next, target.slug);
    if (win) setWon(win);
  };

  const handleNextLevel = () => {
    const nextLevel = level + 1;
    setLevel(nextLevel);
    setAttempt(0);
    resetRound();
    try {
      window.localStorage.setItem(
        storageKey,
        serializeLevel(nextLevel, Date.now()),
      );
    } catch {
      // Storage blocked — the level just won't resume later.
    }
  };

  const handleRestart = () => {
    setAttempt((a) => a + 1);
    resetRound();
  };

  const revealedTargetCount = useMemo(() => {
    let n = 0;
    for (const idx of revealed) {
      if (board.cells[idx] === target.slug) n++;
    }
    return n;
  }, [revealed, board, target]);

  const wonInRow =
    won !== null &&
    won.length >= 2 &&
    Math.floor(won[0] / BOARD_COLS) === Math.floor(won[1] / BOARD_COLS);

  if (!mounted) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Loading your level…
        </p>
      </div>
    );
  }

  return (
    <div>
      {showHelp && (
        <HowToPlayModal
          instructions={instructions}
          onClose={() => setShowHelp(false)}
        />
      )}

      {/* Target card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <img
            src={target.image}
            alt={`${target.name} — your target player`}
            width={160}
            height={160}
            className="h-36 w-36 shrink-0 rounded-2xl bg-white object-contain ring-2 ring-blue-600"
          />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Your target — find 3 in a row or column
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
              {target.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {target.team} · {target.era}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Click the boxes to reveal who is hiding inside. Every box you
              open stays open — find three {target.name} in the same row or
              the same column to clear this level.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                Level {level}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {clicks} clicks
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {revealed.size} / {BOARD_SIZE} revealed
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {revealedTargetCount} {target.name} found
              </span>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              ? How to play
            </button>
            <button
              type="button"
              onClick={handleRestart}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              ↻ New board
            </button>
          </div>
        </div>
      </div>

      {/* Win panel */}
      {won && (
        <div className="mt-4 rounded-2xl border-2 border-green-500 bg-green-50 p-5 text-center dark:bg-green-950">
          <p className="text-xl font-extrabold text-green-800 dark:text-green-200">
            🎉 Level {level} complete!
          </p>
          <p className="mt-1 text-sm text-green-700 dark:text-green-300">
            You found three {target.name} in a {wonInRow ? "row" : "column"}{" "}
            — in {clicks} clicks. The next level hides them better.
          </p>
          <button
            type="button"
            onClick={handleNextLevel}
            className="mt-4 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
          >
            Next level →
          </button>
        </div>
      )}

      {/* Board */}
      <div
        role="grid"
        aria-label={`${BOARD_ROWS} by ${BOARD_COLS} picker board`}
        className="mt-4 grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1 sm:gap-1.5"
      >
        {board.cells.map((slug, idx) => {
          const isRevealed = revealed.has(idx);
          const isWinning = won !== null && won.includes(idx);
          const player = bySlug.get(slug);
          const row = Math.floor(idx / BOARD_COLS) + 1;
          const col = (idx % BOARD_COLS) + 1;
          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              aria-label={
                isRevealed
                  ? `${player?.name ?? "Player"}, row ${row}, column ${col}`
                  : `Hidden box, row ${row}, column ${col}`
              }
              onClick={() => handleCellClick(idx)}
              disabled={won !== null}
              className={[
                "relative aspect-square overflow-hidden rounded-md transition",
                isRevealed
                  ? "bg-white ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700"
                  : "bg-blue-600 text-lg font-bold text-white hover:bg-blue-500 sm:text-xl",
                isWinning
                  ? "ring-4 ring-green-500"
                  : "",
              ].join(" ")}
            >
              {isRevealed && player ? (
                <img
                  src={player.image}
                  alt={player.name}
                  title={player.name}
                  loading="lazy"
                  draggable={false}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span aria-hidden="true">{coverEmoji}</span>
              )}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
        The board stays the same until you press “New board” or clear the
        level — your level is saved in this browser permanently, until you
        clear your browser data.
      </p>
    </div>
  );
}
