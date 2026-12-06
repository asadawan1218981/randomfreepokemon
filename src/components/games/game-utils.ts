import type { PokemonEntry } from "@/lib/pokemon-types";
import { allPokemonIndex } from "@/lib/data";

/** Default-form species only — the pool every game draws from. */
export const gamePool: PokemonEntry[] = allPokemonIndex
  .filter((p) => p.isDefault)
  .sort((a, b) => a.id - b.id);

export function randomEntry(pool: PokemonEntry[] = gamePool): PokemonEntry {
  return pool[Math.floor(Math.random() * pool.length)];
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Best sprite available for a card: official artwork, falling back to front. */
export function spriteUrl(entry: PokemonEntry): string {
  return entry.sprites.official ?? entry.sprites.front ?? "";
}
