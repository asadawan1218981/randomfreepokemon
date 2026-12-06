import type { PokemonEntry } from "./pokemon-types";

// ---------------------------------------------------------------------------
// Picker filter state. Filter state lives in the URL (query params) and the
// homepage canonicalises to "/" so filter combinations never create
// duplicate indexable pages (see COORDINATOR-NOTES.md).
// ---------------------------------------------------------------------------

export type GenderFilter = "any" | "male" | "female" | "genderless";
export type CountOption = 1 | 3 | 6 | 12 | 24;

export interface MinStats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
}

export interface FilterState {
  /** Pokémon must have ALL of these types (a Pokémon has at most two). */
  types: string[];
  generations: number[];
  regions: string[];
  defaultFormsOnly: boolean;
  includeMega: boolean;
  includeGigantamax: boolean;
  includeRegional: boolean;
  /** Regional variants to include (only applies to regional forms). */
  variants: string[];
  evolutionStages: number[];
  gender: GenderFilter;
  minStats: MinStats;
  /**
   * Natures do NOT filter the pool: a generated Pokémon's nature is drawn
   * at random from the selected natures (or all 25 when none are selected).
   */
  natures: string[];
  /** Ability name, or "" for any ability. */
  ability: string;
  /**
   * Special categories to draw from only: "legendary" and/or "mythical".
   * Empty means no restriction — the whole pool is in play.
   */
  special: string[];
  count: CountOption;
}

export const GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const REGIONS = [
  "Kanto",
  "Johto",
  "Hoenn",
  "Sinnoh",
  "Unova",
  "Kalos",
  "Alola",
  "Galar",
  "Paldea",
];

export const VARIANTS = ["alolan", "galarian", "hisuian", "paldean"];

export const COUNT_OPTIONS: CountOption[] = [1, 3, 6, 12, 24];

export const STAT_FIELDS: {
  key: keyof MinStats;
  label: string;
  param: string;
}[] = [
  { key: "hp", label: "HP", param: "minHp" },
  { key: "attack", label: "Attack", param: "minAtk" },
  { key: "defense", label: "Defense", param: "minDef" },
  { key: "specialAttack", label: "Sp. Atk", param: "minSpA" },
  { key: "specialDefense", label: "Sp. Def", param: "minSpD" },
  { key: "speed", label: "Speed", param: "minSpe" },
];

export const defaultFilters: FilterState = {
  types: [],
  generations: [],
  regions: [],
  defaultFormsOnly: false,
  includeMega: true,
  includeGigantamax: true,
  includeRegional: true,
  variants: [...VARIANTS],
  evolutionStages: [],
  gender: "any",
  minStats: {
    hp: 0,
    attack: 0,
    defense: 0,
    specialAttack: 0,
    specialDefense: 0,
    speed: 0,
  },
  natures: [],
  ability: "",
  special: [],
  count: 6,
};

// ---------------------------------------------------------------------------
// URL parsing / serialisation
// ---------------------------------------------------------------------------

function splitParam(params: URLSearchParams, name: string): string[] {
  const values: string[] = [];
  for (const raw of params.getAll(name)) {
    for (const part of raw.split(",")) {
      const v = part.trim();
      if (v) values.push(v);
    }
  }
  return values;
}

function boolParam(
  params: URLSearchParams,
  name: string,
  fallback: boolean
): boolean {
  const raw = params.get(name);
  if (raw === null) return fallback;
  return raw === "1" || raw.toLowerCase() === "true";
}

function clampInt(value: number, min: number, max: number): number {
  if (Number.isNaN(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function parseFilters(params: URLSearchParams): FilterState {
  const generations = splitParam(params, "gen")
    .map((v) => parseInt(v, 10))
    .filter((n) => GENERATIONS.includes(n));
  const regions = splitParam(params, "region").map(
    (r) => r.charAt(0).toUpperCase() + r.slice(1).toLowerCase()
  );
  const stages = splitParam(params, "stage")
    .map((v) => parseInt(v, 10))
    .filter((n) => n === 0 || n === 1 || n === 2);
  const genderRaw = params.get("gender") ?? "any";
  const gender: GenderFilter =
    genderRaw === "male" ||
    genderRaw === "female" ||
    genderRaw === "genderless"
      ? genderRaw
      : "any";
  // New param: special=legendary,mythical. Old shared links used
  // legendary=only — honoured as both categories on. legendary=exclude
  // has no equivalent in the new model and is ignored.
  const special = [...new Set(splitParam(params, "special").map((s) => s.toLowerCase()))].filter(
    (s) => s === "legendary" || s === "mythical"
  );
  if (special.length === 0 && params.get("legendary") === "only") {
    special.push("legendary", "mythical");
  }
  const countRaw = parseInt(params.get("count") ?? "6", 10);
  const count: CountOption = (
    COUNT_OPTIONS.includes(countRaw as CountOption) ? countRaw : 6
  ) as CountOption;

  const minStats: MinStats = { ...defaultFilters.minStats };
  for (const field of STAT_FIELDS) {
    const raw = params.get(field.param);
    if (raw !== null) {
      minStats[field.key] = clampInt(parseInt(raw, 10), 0, 255);
    }
  }

  return {
    types: [...new Set(splitParam(params, "type").map((t) => t.toLowerCase()))],
    generations: [...new Set(generations)],
    regions: [...new Set(regions)],
    defaultFormsOnly: boolParam(params, "defaultOnly", false),
    includeMega: boolParam(params, "mega", true),
    includeGigantamax: boolParam(params, "gmax", true),
    includeRegional: boolParam(params, "regional", true),
    variants: [...new Set(splitParam(params, "variant").map((v) => v.toLowerCase()))].filter((v) =>
      VARIANTS.includes(v)
    ),
    evolutionStages: [...new Set(stages)],
    gender,
    minStats,
    natures: [...new Set(splitParam(params, "nature").map((n) => n.toLowerCase()))],
    ability: params.get("ability") ?? "",
    special,
    count,
  };
}

/** Serialise filters to query params, omitting anything at its default. */
export function filtersToQuery(filters: FilterState): URLSearchParams {
  const q = new URLSearchParams();
  if (filters.types.length) q.set("type", filters.types.join(","));
  if (filters.generations.length)
    q.set("gen", filters.generations.join(","));
  if (filters.regions.length) q.set("region", filters.regions.join(","));
  if (filters.defaultFormsOnly) q.set("defaultOnly", "1");
  if (!filters.includeMega) q.set("mega", "0");
  if (!filters.includeGigantamax) q.set("gmax", "0");
  if (!filters.includeRegional) q.set("regional", "0");
  if (filters.variants.length !== VARIANTS.length)
    q.set("variant", filters.variants.join(","));
  if (filters.evolutionStages.length)
    q.set("stage", filters.evolutionStages.join(","));
  if (filters.gender !== "any") q.set("gender", filters.gender);
  for (const field of STAT_FIELDS) {
    if (filters.minStats[field.key] > 0)
      q.set(field.param, String(filters.minStats[field.key]));
  }
  if (filters.natures.length) q.set("nature", filters.natures.join(","));
  if (filters.ability) q.set("ability", filters.ability);
  if (filters.special.length) q.set("special", filters.special.join(","));
  if (filters.count !== 6) q.set("count", String(filters.count));
  return q;
}

/** Number of active filter groups, for the "N active" badge. */
export function countActiveFilters(filters: FilterState): number {
  let n = 0;
  if (filters.types.length) n++;
  if (filters.generations.length) n++;
  if (filters.regions.length) n++;
  if (filters.defaultFormsOnly) n++;
  if (!filters.includeMega) n++;
  if (!filters.includeGigantamax) n++;
  if (!filters.includeRegional) n++;
  if (filters.variants.length !== VARIANTS.length) n++;
  if (filters.evolutionStages.length) n++;
  if (filters.gender !== "any") n++;
  if (Object.values(filters.minStats).some((v) => v > 0)) n++;
  if (filters.natures.length) n++;
  if (filters.ability) n++;
  if (filters.special.length) n++;
  return n;
}

// ---------------------------------------------------------------------------
// Filtering — every active filter is AND-combined.
// ---------------------------------------------------------------------------

export function applyFilters(
  entries: PokemonEntry[],
  filters: FilterState
): PokemonEntry[] {
  return entries.filter((entry) => {
    // Types: the Pokémon must have every selected type.
    if (
      filters.types.length &&
      !filters.types.every((t) => entry.types.includes(t))
    ) {
      return false;
    }
    if (
      filters.generations.length &&
      !filters.generations.includes(entry.generation)
    ) {
      return false;
    }
    if (filters.regions.length && !filters.regions.includes(entry.region)) {
      return false;
    }
    if (filters.defaultFormsOnly && !entry.isDefault) return false;
    if (!filters.includeMega && entry.isMega) return false;
    if (!filters.includeGigantamax && entry.isGigantamax) return false;
    if (!filters.includeRegional && entry.isRegional) return false;
    // Regional variant checkboxes: a regional form only passes when its
    // variant (alolan / galarian / hisuian / paldean) is checked.
    if (
      entry.isRegional &&
      entry.variant &&
      !filters.variants.includes(entry.variant)
    ) {
      return false;
    }
    if (
      filters.evolutionStages.length &&
      !filters.evolutionStages.includes(entry.evolutionStage)
    ) {
      return false;
    }
    // genderRate is the female chance out of 8 (-1 = genderless).
    if (filters.gender === "male" && (entry.genderRate === -1 || entry.genderRate === 8))
      return false;
    if (filters.gender === "female" && entry.genderRate <= 0) return false;
    if (filters.gender === "genderless" && entry.genderRate !== -1)
      return false;
    for (const field of STAT_FIELDS) {
      if (entry.stats[field.key] < filters.minStats[field.key]) return false;
    }
    // Natures intentionally do NOT filter the pool (see FilterState above).
    if (
      filters.ability &&
      !entry.abilities.some((a) => a.name === filters.ability)
    ) {
      return false;
    }
    // Special: when one or both categories are picked, only Pokémon from
    // those categories pass. Empty means no restriction.
    if (filters.special.length) {
      const ok =
        (filters.special.includes("legendary") && entry.isLegendary) ||
        (filters.special.includes("mythical") && entry.isMythical);
      if (!ok) return false;
    }
    return true;
  });
}
