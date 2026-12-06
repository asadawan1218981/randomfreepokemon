/**
 * Shared engine for the Football and Cricket Pokémon Picker games.
 *
 * Both games share one mechanic: a 12 x 15 grid of hidden character
 * images, one target player shown at the top, and a win when 3 images of
 * that target are revealed in the same row or column.
 *
 * Everything here is pure and deterministic: the board for a given
 * (level, attempt, target) is always the same, so the layout never
 * reshuffles on re-render or on click. The only browser touch points are
 * the level-cache helpers, which take plain values — the caller reads
 * localStorage / Date.now() inside effects and event handlers, never
 * during render (Next.js 16 Cache Components rule).
 */

export interface SportPlayer {
  slug: string;
  name: string;
  team: string;
  era: string;
  /** Public path to the character image, e.g. "/football-pokemon/....webp". */
  image: string;
  /** True when the image is an original generic character, not a likeness. */
  generic?: boolean;
}

export const BOARD_ROWS = 12;
export const BOARD_COLS = 15;
export const BOARD_SIZE = BOARD_ROWS * BOARD_COLS; // 180

export interface BoardLine {
  type: "row" | "col";
  /** Row index (0-11) or column index (0-14). */
  index: number;
  /** Cell indices (0-179) that make up the line. */
  cells: number[];
}

export interface GeneratedBoard {
  /** 180 slugs, row-major: index = row * BOARD_COLS + col. */
  cells: string[];
  /** The lines the target was deliberately placed on. */
  winningLines: BoardLine[];
}

/** Small deterministic PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a hash: any string -> a stable 32-bit seed. */
export function hashSeed(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface Difficulty {
  /** How many triples (3-in-a-row/column) the target is placed on. */
  winningLines: number;
  /** [min, max] total copies of the target on the board. */
  targetCopies: [number, number];
  /** Row range the row-triples are picked from (inclusive). */
  rowRange: [number, number];
  /** Row range the column-triples' cells are picked from (inclusive). */
  colRowRange: [number, number];
}

/**
 * Difficulty by level. Level 1 is an easy win: three triples right at
 * the top, so a player scanning row by row (like a word search) finds a
 * match after about a dozen clicks. Level 2 is tighter; level 3+ is a
 * single triple anywhere on the board. Each level is harder than the
 * last, but a fresh board on retry keeps every level passable in a few
 * tries.
 */
export function difficultyForLevel(level: number): Difficulty {
  if (level <= 1)
    return {
      winningLines: 3,
      targetCopies: [9, 12],
      rowRange: [0, 1],
      colRowRange: [0, 5],
    };
  if (level === 2)
    return {
      winningLines: 2,
      targetCopies: [6, 8],
      rowRange: [0, 3],
      colRowRange: [0, 8],
    };
  return {
    winningLines: 1,
    targetCopies: [3, 4],
    rowRange: [0, BOARD_ROWS - 1],
    colRowRange: [0, BOARD_ROWS - 1],
  };
}

/** Pick the target player deterministically for a (level, attempt). */
export function pickTarget(
  players: SportPlayer[],
  level: number,
  attempt: number,
): SportPlayer {
  const rng = mulberry32(hashSeed(`sport-picker-target:${level}:${attempt}`));
  return players[Math.floor(rng() * players.length)];
}

function rowCells(row: number): number[] {
  const out: number[] = [];
  for (let c = 0; c < BOARD_COLS; c++) out.push(row * BOARD_COLS + c);
  return out;
}

function colCells(col: number): number[] {
  const out: number[] = [];
  for (let r = 0; r < BOARD_ROWS; r++) out.push(r * BOARD_COLS + col);
  return out;
}

function shuffled<T>(rng: () => number, items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Count, per line, how many times each slug appears. */
/**
 * One repair step: find a line where a non-target player appears 3+
 * times and swap one of those cells with a random cell from elsewhere.
 * Returns true when a swap was made.
 */
function repairOnce(
  cells: string[],
  targetSlug: string,
  rng: () => number,
): boolean {
  const tryLine = (line: number[]): boolean => {
    const counts = new Map<string, number[]>();
    for (const idx of line) {
      const slug = cells[idx];
      if (slug === targetSlug) continue;
      const list = counts.get(slug) ?? [];
      list.push(idx);
      counts.set(slug, list);
    }
    for (const [, idxs] of counts) {
      if (idxs.length < 3) continue;
      const victim = idxs[2];
      for (let t = 0; t < 50; t++) {
        const swap = Math.floor(rng() * BOARD_SIZE);
        if (line.includes(swap) || cells[swap] === targetSlug) continue;
        [cells[victim], cells[swap]] = [cells[swap], cells[victim]];
        return true;
      }
    }
    return false;
  };
  for (let r = 0; r < BOARD_ROWS; r++) {
    if (tryLine(rowCells(r))) return true;
  }
  for (let c = 0; c < BOARD_COLS; c++) {
    if (tryLine(colCells(c))) return true;
  }
  return false;
}

/** Count lines where a non-target player appears 3+ times. */
function lineViolations(cells: string[], targetSlug: string): number {
  let violations = 0;
  const scan = (line: number[]) => {
    const counts = new Map<string, number>();
    for (const idx of line) {
      const slug = cells[idx];
      if (slug === targetSlug) continue;
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
    for (const n of counts.values()) if (n >= 3) violations++;
  };
  for (let r = 0; r < BOARD_ROWS; r++) scan(rowCells(r));
  for (let c = 0; c < BOARD_COLS; c++) scan(colCells(c));
  return violations;
}

/**
 * Build a board for one level attempt.
 *
 * - The target is placed on `difficulty.winningLines` triples: 3 copies
 *   inside one row or column each.
 * - ~50-60 other players fill the rest, each appearing 3-4 times.
 * - No other player ever has 3 copies in a single row or column, so a
 *   revealed run of 3 can only ever be the target.
 * - Seeded on (level, attempt, target): the same attempt always builds
 *   the same board.
 */
export function generateBoard(
  players: SportPlayer[],
  targetSlug: string,
  level: number,
  attempt: number,
): GeneratedBoard {
  const diff = difficultyForLevel(level);

  for (let regen = 0; regen < 25; regen++) {
    const rng = mulberry32(
      hashSeed(`sport-picker-board:${level}:${attempt}:${targetSlug}:${regen}`),
    );

    // --- choose the winning lines -------------------------------------
    // A "line" is a triple: 3 target copies inside one row or column.
    // (The win is 3 in a row/column, not a whole row of 15.)
    const rowCount =
      diff.winningLines === 3 ? 2 : diff.winningLines === 2 ? 1 : rng() < 0.5 ? 1 : 0;
    const colCount = diff.winningLines - rowCount;
    const rows = shuffled(
      rng,
      Array.from(
        { length: diff.rowRange[1] - diff.rowRange[0] + 1 },
        (_, i) => diff.rowRange[0] + i,
      ),
    ).slice(0, rowCount);
    const cols = shuffled(
      rng,
      Array.from({ length: BOARD_COLS }, (_, i) => i),
    ).slice(0, colCount);
    const winningLines: BoardLine[] = [
      ...rows.map((r) => {
        const picked = shuffled(
          rng,
          Array.from({ length: BOARD_COLS }, (_, i) => i),
        ).slice(0, 3);
        return {
          type: "row" as const,
          index: r,
          cells: picked.map((c) => r * BOARD_COLS + c),
        };
      }),
      ...cols.map((c) => {
        const picked = shuffled(
          rng,
          Array.from(
            { length: diff.colRowRange[1] - diff.colRowRange[0] + 1 },
            (_, i) => diff.colRowRange[0] + i,
          ),
        ).slice(0, 3);
        return {
          type: "col" as const,
          index: c,
          cells: picked.map((r) => r * BOARD_COLS + c),
        };
      }),
    ];

    const cells: (string | null)[] = new Array(BOARD_SIZE).fill(null);
    const targetCells = new Set<number>();
    for (const line of winningLines) {
      for (const idx of line.cells) {
        cells[idx] = targetSlug;
        targetCells.add(idx);
      }
    }

    // --- top the target up to its copy range --------------------------
    // Extra copies must not complete a second line (level 3+ must keep
    // exactly one), so only use cells whose row and column each hold at
    // most one target copy already.
    const [minCopies, maxCopies] = diff.targetCopies;
    const want = minCopies + Math.floor(rng() * (maxCopies - minCopies + 1));
    let guard = 0;
    while (targetCells.size < want && guard++ < 500) {
      const idx = Math.floor(rng() * BOARD_SIZE);
      if (cells[idx] !== null) continue;
      const row = Math.floor(idx / BOARD_COLS);
      const col = idx % BOARD_COLS;
      const inRow = rowCells(row).filter((i) => cells[i] === targetSlug).length;
      const inCol = colCells(col).filter((i) => cells[i] === targetSlug).length;
      if (inRow >= 2 || inCol >= 2) continue;
      cells[idx] = targetSlug;
      targetCells.add(idx);
    }

    // --- fill the rest with distractors, 3-4 copies each --------------
    const others = players.filter((p) => p.slug !== targetSlug);
    const pool = shuffled(rng, others).slice(0, 55);
    const needed = BOARD_SIZE - targetCells.size;
    const copies: string[] = [];
    for (const p of pool) copies.push(p.slug, p.slug, p.slug);
    let i = 0;
    while (copies.length < needed) {
      copies.push(pool[i % pool.length].slug);
      i++;
    }
    const shuffledCopies = shuffled(rng, copies.slice(0, needed));
    let k = 0;
    for (let idx = 0; idx < BOARD_SIZE; idx++) {
      if (cells[idx] === null) cells[idx] = shuffledCopies[k++];
    }

    const filled = cells as string[];

    // --- repair: no non-target player may hold 3 in a line ------------
    let fixed = false;
    for (let pass = 0; pass < 100 && !fixed; pass++) {
      if (lineViolations(filled, targetSlug) === 0) {
        fixed = true;
        break;
      }
      // One repair step per pass; give up the pass if nothing could swap.
      if (!repairOnce(filled, targetSlug, rng)) break;
    }
    if (lineViolations(filled, targetSlug) === 0) {
      return { cells: filled, winningLines };
    }
    // Otherwise regenerate with the next seed salt.
  }
  // Extremely unlikely fallback: a board is still better than no board.
  // (25 regenerations x 100 repair passes never exhausted in testing.)
  throw new Error("Could not build a valid picker board");
}

/**
 * Check revealed cells for a win: 3+ revealed copies of the target in
 * one row or column. Returns the winning cell indices, or null.
 */
export function checkWin(
  cells: string[],
  revealed: ReadonlySet<number>,
  targetSlug: string,
): number[] | null {
  const scan = (line: number[]): number[] | null => {
    const hits = line.filter(
      (idx) => revealed.has(idx) && cells[idx] === targetSlug,
    );
    return hits.length >= 3 ? hits : null;
  };
  for (let r = 0; r < BOARD_ROWS; r++) {
    const win = scan(rowCells(r));
    if (win) return win;
  }
  for (let c = 0; c < BOARD_COLS; c++) {
    const win = scan(colCells(c));
    if (win) return win;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Level persistence (permanent, no login).
//
// The stored value is { level, savedAt }. localStorage never expires on
// its own, so a saved level stays in the browser until the user clears
// their browser data — returning any time later resumes at that level.
// These helpers are pure — callers do the localStorage / Date.now() work
// inside effects and event handlers, never during render.
// ---------------------------------------------------------------------------

export function parseSavedLevel(raw: string | null, nowMs: number): number {
  if (!raw) return 1;
  try {
    const data = JSON.parse(raw) as { level?: unknown; savedAt?: unknown };
    if (typeof data.level !== "number" || typeof data.savedAt !== "number") {
      return 1;
    }
    if (!Number.isFinite(data.level) || data.level < 1) return 1;
    return Math.floor(data.level);
  } catch {
    return 1;
  }
}

export function serializeLevel(level: number, nowMs: number): string {
  return JSON.stringify({ level, savedAt: nowMs });
}
