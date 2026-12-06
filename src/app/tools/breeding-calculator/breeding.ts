import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";
import hatchCyclesData from "../../../../data/hatch-cycles.json";

/** Egg cycles per species, baked from PokéAPI (species hatch_counter). */
export function getHatchCycles(slug: string): number | null {
  const data = hatchCyclesData as Record<string, number>;
  return data[slug] ?? null;
}

/** Breeding rules and odds for the Breeding Calculator.
 * All rules follow the mainline games; generation-specific differences
 * (Masuda, Destiny Knot, Everstone, ball inheritance) are handled by
 * passing the selected generation into the helpers below.
 */

export const EGG_GROUP_LABELS: Record<string, string> = {
  monster: "Monster",
  water1: "Water 1",
  water2: "Water 2",
  water3: "Water 3",
  bug: "Bug",
  flying: "Flying",
  ground: "Field",
  fairy: "Fairy",
  plant: "Grass",
  humanshape: "Human-Like",
  mineral: "Mineral",
  indeterminate: "Amorphous",
  ditto: "Ditto",
  dragon: "Dragon",
  "no-eggs": "Undiscovered",
};

export function eggGroupLabel(slug: string): string {
  return EGG_GROUP_LABELS[slug] ?? slug;
}

export const GENERATIONS = [
  { gen: 2, label: "Gen. 2 (GS/C)" },
  { gen: 3, label: "Gen. 3 (R/S/E)" },
  { gen: 4, label: "Gen. 4 (D/P/Pt)" },
  { gen: 5, label: "Gen. 5 (B/W)" },
  { gen: 6, label: "Gen. 6 (X/Y)" },
  { gen: 7, label: "Gen. 7 (S/M)" },
  { gen: 8, label: "Gen. 8 (Sw/Sh)" },
  { gen: 9, label: "Gen. 9 (SV)" },
];

export const LANGUAGES = [
  "English",
  "Japanese",
  "French",
  "German",
  "Italian",
  "Spanish",
  "Korean",
  "Chinese (Simplified)",
  "Chinese (Traditional)",
];

export const POKE_BALLS = [
  "poke-ball",
  "great-ball",
  "ultra-ball",
  "premier-ball",
  "luxury-ball",
  "heal-ball",
  "nest-ball",
  "net-ball",
  "dive-ball",
  "dusk-ball",
  "timer-ball",
  "quick-ball",
  "repeat-ball",
  "fast-ball",
  "friend-ball",
  "heavy-ball",
  "level-ball",
  "lure-ball",
  "moon-ball",
  "love-ball",
  "sport-ball",
  "safari-ball",
  "dream-ball",
  "beast-ball",
  "cherish-ball",
];

export const isDitto = (p: PokemonEntry): boolean => p.slug === "ditto";

/** genderRate is the female chance out of 8 (-1 = genderless). */
export function canBeFemale(p: PokemonEntry): boolean {
  return p.genderRate > 0;
}

export function canBeMale(p: PokemonEntry): boolean {
  return p.genderRate !== -1 && p.genderRate < 8;
}

/** Can these two make a male-and-female pair (ignoring egg groups)? */
export function gendersCompatible(a: PokemonEntry, b: PokemonEntry): boolean {
  if (isDitto(a) || isDitto(b)) return true;
  return (
    (canBeMale(a) && canBeFemale(b)) || (canBeMale(b) && canBeFemale(a))
  );
}

export interface Compatibility {
  compatible: boolean;
  reasons: string[];
  /** Egg groups the pair shares (excluding Ditto / Undiscovered). */
  shared: string[];
  dittoPair: boolean;
}

export function checkCompatibility(a: PokemonEntry, b: PokemonEntry): Compatibility {
  const reasons: string[] = [];
  const dittoPair = isDitto(a) || isDitto(b);
  const baby = a.isBaby || b.isBaby;
  const undiscovered =
    a.eggGroups.includes("no-eggs") || b.eggGroups.includes("no-eggs");

  if (baby) reasons.push("Baby Pokémon cannot breed.");
  // Babies are also in the Undiscovered group; the baby reason already
  // covers those, so only mention Undiscovered for non-babies.
  if (!baby && undiscovered) {
    reasons.push("Pokémon in the Undiscovered egg group cannot breed.");
  }
  if (isDitto(a) && isDitto(b)) {
    reasons.push("Ditto cannot breed with another Ditto.");
  }
  // A genderless Pokémon that CAN breed (e.g. Magnemite) only breeds with
  // Ditto; an Undiscovered one is already explained above.
  if (!dittoPair && !undiscovered) {
    if (a.genderRate === -1) {
      reasons.push(
        `${prettyName(a.name)} is genderless and cannot breed — only Ditto can breed with genderless Pokémon.`
      );
    }
    if (b.genderRate === -1) {
      reasons.push(
        `${prettyName(b.name)} is genderless and cannot breed — only Ditto can breed with genderless Pokémon.`
      );
    }
    if (reasons.length === 0 && !gendersCompatible(a, b)) {
      reasons.push(
        "They cannot make a male-and-female pair, so they cannot breed."
      );
    }
  }

  const shared = a.eggGroups.filter(
    (g) => g !== "ditto" && g !== "no-eggs" && b.eggGroups.includes(g)
  );

  if (reasons.length === 0 && !dittoPair && shared.length === 0) {
    reasons.push("They share no egg group, so they cannot breed together.");
  }

  return {
    compatible: reasons.length === 0,
    reasons,
    shared,
    dittoPair,
  };
}

/**
 * Shortest chain of breedable Pokémon linking A to B through shared egg
 * groups (Ditto is never used as a link — it would trivially connect
 * everything). Returns the full chain including A and B, or null.
 */
export function findBreedingPath(
  a: PokemonEntry,
  b: PokemonEntry,
  pool: PokemonEntry[]
): PokemonEntry[] | null {
  if (a.isBaby || b.isBaby) return null;
  if (a.eggGroups.includes("no-eggs") || b.eggGroups.includes("no-eggs"))
    return null;
  if (isDitto(a) && isDitto(b)) return null;

  const bySlug = new Map<string, PokemonEntry>();
  for (const p of pool) bySlug.set(p.slug, p);
  bySlug.set(a.slug, a);
  bySlug.set(b.slug, b);

  // Species that can breed with a given one (shared group + genders).
  const links = (p: PokemonEntry): PokemonEntry[] => {
    const out: PokemonEntry[] = [];
    for (const g of p.eggGroups) {
      if (g === "ditto" || g === "no-eggs") continue;
      for (const q of pool) {
        if (q.slug === p.slug) continue;
        if (!q.eggGroups.includes(g)) continue;
        if (!gendersCompatible(p, q)) continue;
        out.push(q);
      }
    }
    return out;
  };

  const prev = new Map<string, string | null>();
  const queue: PokemonEntry[] = [a];
  prev.set(a.slug, null);
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.slug === b.slug) break;
    // B itself is a valid target even if it is not in the pool.
    if (cur.slug !== a.slug && gendersCompatible(cur, b)) {
      const shared = cur.eggGroups.filter(
        (g) => g !== "ditto" && g !== "no-eggs" && b.eggGroups.includes(g)
      );
      if (shared.length > 0) {
        prev.set(b.slug, cur.slug);
        break;
      }
    }
    for (const next of links(cur)) {
      if (prev.has(next.slug)) continue;
      prev.set(next.slug, cur.slug);
      queue.push(next);
    }
  }

  if (!prev.has(b.slug)) return null;
  const path: PokemonEntry[] = [];
  let slug: string | null = b.slug;
  while (slug) {
    const entry = bySlug.get(slug);
    if (!entry) return null;
    path.unshift(entry);
    slug = prev.get(slug) ?? null;
  }
  return path;
}

/** Egg cycles × steps per cycle (256 in Gen 2–5, 255 from Gen 6). */
export function hatchSteps(
  cycles: number,
  gen: number
): { steps: number; withFlameBody: number } {
  const perCycle = gen <= 5 ? 256 : 255;
  const steps = cycles * perCycle;
  return { steps, withFlameBody: Math.ceil(steps / 2) };
}

/** Shiny odds as denominators (1 in N). `possible` is the Masuda odds when
 * the method exists in that generation; `active` is the Masuda odds when
 * the parents are actually from games in different languages. */
export function shinyOdds(
  gen: number,
  masuda: boolean
): { base: number; possible: number | null; active: number | null } {
  const base = gen <= 5 ? 8192 : 4096;
  if (gen <= 3) return { base, possible: null, active: null };
  const possible = gen <= 5 ? 1638 : 683;
  return { base, possible, active: masuda ? possible : null };
}

/** All k-sized subsets of an array (for exact IV odds). */
function combinations<T>(items: T[], k: number): T[][] {
  if (k === 0) return [[]];
  if (items.length < k) return [];
  const [first, ...rest] = items;
  return [
    ...combinations(rest, k - 1).map((c) => [first, ...c]),
    ...combinations(rest, k),
  ];
}

/**
 * Exact odds that the egg has at least 5 perfect IVs, and that it has all 6,
 * given the parents' IV arrays (0–31 per stat), the generation and whether
 * a parent holds a Destiny Knot (5 inherited IVs from Gen 6, otherwise 3).
 */
export function ivOdds(
  aIvs: number[],
  bIvs: number[],
  gen: number,
  destinyKnot: boolean
): { five: number; six: number } {
  const inheritedCount = destinyKnot && gen >= 6 ? 5 : 3;
  const stats = [0, 1, 2, 3, 4, 5];
  const subsets = combinations(stats, inheritedCount);
  let pFive = 0;
  let pSix = 0;
  for (const inherited of subsets) {
    const pSubset = 1 / subsets.length;
    const p31 = stats.map((s) =>
      inherited.includes(s)
        ? (aIvs[s] === 31 ? 0.5 : 0) + (bIvs[s] === 31 ? 0.5 : 0)
        : 1 / 32
    );
    let pAll = 1;
    for (const v of p31) pAll *= v;
    let pAtLeast5 = 0;
    for (let mask = 0; mask < 64; mask++) {
      let bits = 0;
      let prob = 1;
      for (let s = 0; s < 6; s++) {
        if (mask & (1 << s)) {
          bits++;
          prob *= p31[s];
        } else {
          prob *= 1 - p31[s];
        }
      }
      if (bits >= 5) pAtLeast5 += prob;
    }
    pSix += pSubset * pAll;
    pFive += pSubset * pAtLeast5;
  }
  return { five: pFive, six: pSix };
}

/** Chance the egg inherits the Everstone holder's Nature. */
export function natureChance(gen: number, everstone: boolean): string {
  if (!everstone) return "1 in 25 (random)";
  if (gen <= 3) return "1 in 25 — the Everstone doesn't pass Natures before Gen 4";
  if (gen === 4) return "50%";
  return "100%";
}

export function formatOdds(p: number): string {
  if (p >= 1) return "Guaranteed";
  if (p <= 0) return "Impossible";
  if (p >= 0.5) return `${(p * 100).toFixed(1)}%`;
  return `1 in ${Math.round(1 / p).toLocaleString()}`;
}

/** Which parent's species the egg takes: the mother, or the non-Ditto parent. */
export function speciesParent(
  a: PokemonEntry,
  b: PokemonEntry,
  female: "a" | "b"
): PokemonEntry {
  if (isDitto(a)) return b;
  if (isDitto(b)) return a;
  if (canBeFemale(a) && canBeFemale(b)) return female === "a" ? a : b;
  if (canBeFemale(a)) return a;
  return b;
}

/**
 * The offspring species slug for a compatible pair, plus a note about its
 * form. Special case: Manaphy bred with Ditto hatches Phione.
 */
export function offspringSpecies(
  mother: PokemonEntry,
  babyBySlug: Record<string, string>,
  gen: number,
  bdsp: boolean,
  terarium: boolean
): { slug: string; formNote: string | null } {
  if (mother.slug === "manaphy") {
    return {
      slug: "phione",
      formNote: "Manaphy bred with Ditto always hatches Phione.",
    };
  }
  const slug = babyBySlug[mother.slug] ?? mother.slug;
  let formNote: string | null = null;
  if (mother.isRegional) {
    if (bdsp) {
      formNote =
        "Brilliant Diamond / Shining Pearl have no regional forms, so the egg hatches into the base form.";
    } else if (terarium && mother.variant === "paldean") {
      formNote =
        "In the Terarium the egg is treated as if it were in Unova, so the base form hatches.";
    } else if (gen >= 7) {
      formNote = "The egg hatches into the mother's regional form.";
    }
  }
  return { slug, formNote };
}
