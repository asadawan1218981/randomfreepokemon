/**
 * Pure Pokémon Wordle clue logic — no imports, so it can be unit-tested
 * with plain Node. The client component feeds it real Pokémon entries
 * (PokemonEntry satisfies ClueInput).
 *
 * Clue rules (matching the original's grid):
 * - Type 1 / Type 2: ✓ when the guessed type sits in the same slot as the
 *   answer's, ≈ when it sits in the answer's other slot, × otherwise.
 *   A missing second type matches only when the answer has none either.
 * - Generation / Evolution stage: ✓ when equal, otherwise ↑ (answer is
 *   higher) or ↓ (answer is lower). Never "close".
 * - Colour: ✓ when equal, × otherwise.
 * - Height / Weight / stat Total: ✓ when equal, ≈ when within 10% of the
 *   answer's value (plus the ↑/↓ direction), otherwise just ↑ or ↓.
 */

export type ClueState =
  | "match"
  | "close"
  | "close-higher"
  | "close-lower"
  | "higher"
  | "lower"
  | "wrong";

/** The fields a clue comparison needs — PokemonEntry satisfies this. */
export interface ClueInput {
  types: string[];
  generation: number;
  evolutionStage: number;
  color: string | null;
  height: number;
  weight: number;
  total: number;
}

export interface GuessClues {
  type1: ClueState;
  type2: ClueState;
  gen: ClueState;
  stage: ClueState;
  colour: ClueState;
  height: ClueState;
  weight: ClueState;
  total: ClueState;
}

/** Within 10% of the answer's value (the original's "close" rule). */
export function withinTenPercent(guess: number, answer: number): boolean {
  if (answer === 0) return guess === 0;
  return Math.abs(guess - answer) / answer <= 0.1;
}

function typeCell(
  guessType: string | undefined,
  answerTypes: string[],
  slot: 0 | 1
): ClueState {
  if (guessType === undefined) {
    // No second type on the guess: a match only when the answer has none either.
    return answerTypes[slot] === undefined ? "match" : "wrong";
  }
  if (guessType === answerTypes[slot]) return "match";
  if (answerTypes.includes(guessType)) return "close";
  return "wrong";
}

function numberCell(guess: number, answer: number): ClueState {
  if (guess === answer) return "match";
  if (withinTenPercent(guess, answer)) {
    return answer > guess ? "close-higher" : "close-lower";
  }
  return answer > guess ? "higher" : "lower";
}

function orderedCell(guess: number, answer: number): ClueState {
  if (guess === answer) return "match";
  return answer > guess ? "higher" : "lower";
}

export function evaluateGuess(guess: ClueInput, answer: ClueInput): GuessClues {
  const guessColour = (guess.color ?? "").toLowerCase();
  const answerColour = (answer.color ?? "").toLowerCase();
  return {
    type1: typeCell(guess.types[0], answer.types, 0),
    type2: typeCell(guess.types[1], answer.types, 1),
    gen: orderedCell(guess.generation, answer.generation),
    // Display stage is 1-based (stage 1 = unevolved, 2 = evolved once,
    // 3 = evolved twice); evolutionStage itself is 0-based.
    stage: orderedCell(guess.evolutionStage + 1, answer.evolutionStage + 1),
    colour:
      guessColour !== "" && guessColour === answerColour ? "match" : "wrong",
    height: numberCell(guess.height, answer.height),
    weight: numberCell(guess.weight, answer.weight),
    total: numberCell(guess.total, answer.total),
  };
}

/** Emoji for one clue cell in the shared result grid. */
export function clueEmoji(state: ClueState): string {
  switch (state) {
    case "match":
      return "🟩";
    case "close":
    case "close-higher":
    case "close-lower":
      return "🟨";
    default:
      return "⬜";
  }
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"];

export function romanNumeral(n: number): string {
  return ROMAN[n - 1] ?? String(n);
}

/** Days since the Unix epoch for a YYYY-MM-DD date (parsed as UTC). */
export function daysFor(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/**
 * Daily puzzle number. The original's puzzle was "Daily #4" on Sunday
 * 8 November 2026, so day 1 is Thursday 5 November 2026.
 */
export function dailyNumber(dateStr: string): number {
  return Math.max(1, daysFor(dateStr) - daysFor("2026-11-05") + 1);
}

/** "Sunday 8 November" for a YYYY-MM-DD date (formatted in UTC so the
 * weekday never shifts with the visitor's timezone). */
export function formatDailyDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}
