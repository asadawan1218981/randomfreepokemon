import pokemonData from "../../data/pokemon.json";
import { baseKeyOf } from "./data";
import type { PokemonEntry } from "./pokemon-types";

/**
 * SERVER-ONLY full Pokémon dataset (data/pokemon.json, ~2.8 MB).
 *
 * DO NOT import this module from any client component — it would bundle
 * the full dataset into the client JavaScript. Only server components
 * (Pokédex pages, generation pages, breeding calculator, sitemap) may
 * import it. Client components use the lightweight index in
 * `src/lib/data.ts` instead.
 *
 * `baseKeyOf` comes from `./data` (index-based); the index and the full
 * dataset share the same 1,351 slugs in the same order with the same
 * `isDefault` flags, so `baseKeyOf`/`getForms` results are identical
 * (verified by `scripts/verify-basekeyof.cjs`).
 */

export const allPokemon = pokemonData as PokemonEntry[];

export const pokemonBySlug: Map<string, PokemonEntry> = new Map(
  allPokemon.map((p) => [p.slug, p])
);

const pokemonById: Map<number, PokemonEntry> = new Map(
  allPokemon.map((p) => [p.id, p])
);

export function getPokemonBySlug(slug: string): PokemonEntry | undefined {
  return pokemonBySlug.get(slug);
}

export function getPokemonById(id: number): PokemonEntry | undefined {
  return pokemonById.get(id);
}

const formsByBase: Map<string, PokemonEntry[]> = new Map();
for (const entry of allPokemon) {
  const key = baseKeyOf(entry.slug);
  const list = formsByBase.get(key);
  if (list) list.push(entry);
  else formsByBase.set(key, [entry]);
}

/**
 * All entries sharing the same base species as `entry` (the default form
 * plus its Mega / Gigantamax / regional / cosmetic forms), default form
 * first, then by id. Used by the Pokédex page's form chips.
 */
export function getForms(entry: PokemonEntry): PokemonEntry[] {
  const forms = formsByBase.get(baseKeyOf(entry.slug)) ?? [entry];
  return [...forms].sort(
    (a, b) => Number(b.isDefault) - Number(a.isDefault) || a.id - b.id
  );
}
