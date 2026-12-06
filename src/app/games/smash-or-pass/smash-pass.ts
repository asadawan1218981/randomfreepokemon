import type { PokemonEntry } from "@/lib/pokemon-types";
import { formatHeight, formatWeight } from "@/lib/format";
import { gamePool } from "@/components/games/game-utils";

/** localStorage key for votes. Same key and shape as the v1 game
 * ({ slug: { smash, pass } }), so votes cast before this rebuild carry over. */
export const VOTES_KEY = "rpp-smash-pass-votes";

/** localStorage key marking the What's New modal as seen (blue dot). */
export const WHATS_NEW_KEY = "rpp-smash-pass-whats-new-seen-v1";

export const WHATS_NEW_ITEMS: string[] = [
  "Swipe the card left to pass or right to smash — or use the left and right arrow keys.",
  "New Settings tab: filter the deck by generation and type, so you only rate the Pokémon you care about.",
  "New Stats tab: see every Pokémon you've smashed or passed, plus your own most-smashed types.",
  "Every card now has a dating-profile handle and bio, written fresh from that Pokémon's own data.",
];

export interface VoteCount {
  smash: number;
  pass: number;
}

export type Votes = Record<string, VoteCount>;

export function loadVotes(): Votes {
  try {
    const raw = localStorage.getItem(VOTES_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as Votes;
  } catch {
    /* ignore */
  }
  return {};
}

export function saveVotes(votes: Votes): void {
  try {
    localStorage.setItem(VOTES_KEY, JSON.stringify(votes));
  } catch {
    /* ignore */
  }
}

/** Small deterministic hash of a string, used to seed per-species picks. */
function slugHash(slug: string): number {
  let h = 2166136261;
  for (let i = 0; i < slug.length; i++) {
    h ^= slug.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function pick<T>(items: readonly T[], seed: number): T {
  return items[seed % items.length];
}

/** Second word of a dating-profile handle, by primary type. */
const HANDLE_WORDS: Record<string, string[]> = {
  normal: ["Buddy", "Pal", "Chum", "Mate"],
  fire: ["Ember", "Flare", "Blaze", "Cinder"],
  water: ["Splash", "Bubble", "Wave", "Tide"],
  electric: ["Spark", "Volt", "Zap", "Bolt"],
  grass: ["Leaf", "Bloom", "Petal", "Sprout"],
  ice: ["Frost", "Snow", "Glacier", "Chill"],
  fighting: ["Fist", "Champ", "Brawler", "Punch"],
  poison: ["Venom", "Toxin", "Sting", "Fume"],
  ground: ["Dune", "Quake", "Terra", "Mud"],
  flying: ["Wing", "Breeze", "Soar", "Skye"],
  psychic: ["Mind", "Aura", "Dream", "Psy"],
  bug: ["Buzz", "Hive", "Antenna", "Crawl"],
  rock: ["Boulder", "Stone", "Pebble", "Crag"],
  ghost: ["Shade", "Boo", "Wisp", "Haunt"],
  dragon: ["Drake", "Scale", "Fang", "Wyrm"],
  dark: ["Shadow", "Night", "Moon", "Dusk"],
  steel: ["Iron", "Chrome", "Blade", "Alloy"],
  fairy: ["Twinkle", "Glimmer", "Charm", "Pixie"],
};

/**
 * A dating-profile style handle for a species, generated from its own
 * name and primary type (e.g. "@PachiSpark"). Deterministic per species,
 * written fresh — never copied from the original site's bios.
 */
export function makeHandle(entry: PokemonEntry): string {
  const base = entry.name.split("-")[0];
  const frag = base.charAt(0).toUpperCase() + base.slice(1, 5);
  const words = HANDLE_WORDS[entry.types[0]?.toLowerCase() ?? "normal"] ?? ["Pal"];
  return `@${frag}${pick(words, slugHash(entry.slug))}`;
}

const BEST_STAT_LABEL: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  specialAttack: "Sp. Atk",
  specialDefense: "Sp. Def",
  speed: "Speed",
};

function bestStat(entry: PokemonEntry): string {
  const stats = entry.stats;
  let best: keyof typeof stats = "hp";
  (Object.keys(stats) as (keyof typeof stats)[]).forEach((key) => {
    if (stats[key] > stats[best]) best = key;
  });
  return BEST_STAT_LABEL[best] ?? "Speed";
}

function stageWord(entry: PokemonEntry): string {
  return entry.evolutionStage === 0
    ? "first-stage"
    : entry.evolutionStage === 1
      ? "second-stage"
      : "final-stage";
}

/**
 * One short dating-profile bio line for a species, built from its own
 * data (category, types, size, best stat, habitat, stage, rarity).
 * Deterministic per species; wording is original.
 */
export function makeBio(entry: PokemonEntry): string {
  const seed = slugHash(entry.slug);
  const type = entry.types[0] ?? "normal";
  const type2 = entry.types[1];
  const category = entry.category || "Pokémon";
  const habitat = entry.habitat ?? "tall grass";
  const height = formatHeight(entry.height);
  const weight = formatWeight(entry.weight);
  const best = bestStat(entry);
  const typeText = type2 ? `${type}/${type2}` : type;

  if (entry.isLegendary || entry.isMythical) {
    return pick(
      [
        `A legendary ${category} — rare, ${typeText}, and honestly out of your league.`,
        `One of a kind. ${height} of ${typeText} legend, looking for a trainer worthy of the title.`,
        `Mythical status, humble heart. Swipe right if you can handle ${typeText} energy.`,
      ],
      seed,
    );
  }
  if (entry.isBaby) {
    return pick(
      [
        `A baby-faced ${category} — small, ${typeText}, and impossible to say no to.`,
        `Tiny, ${typeText}, and brand new to the world. Be gentle with my heart.`,
      ],
      seed,
    );
  }
  return pick(
    [
      `A ${category} with a soft spot for ${typeText} types and long walks in the ${habitat}.`,
      `${height} tall, ${weight} of pure ${typeText} charm — and my ${best} does most of the talking.`,
      `Looking for a trainer who appreciates a ${category} and isn't scared of ${typeText} energy.`,
      `Part-time ${typeText} type, full-time cuddle buddy. Will steal your snacks.`,
      `A ${stageWord(entry)} ${category} ready to evolve this situationship into something real.`,
      `Swipe right for ${typeText} adventures, ${best} battles, and zero small talk about the weather.`,
    ],
    seed,
  );
}

/** Deck pool: default-form species, filtered by generation and type. */
export function filteredPool(gens: number[], types: string[]): PokemonEntry[] {
  const genSet = new Set(gens);
  const typeSet = new Set(types.map((t) => t.toLowerCase()));
  return gamePool.filter(
    (p) =>
      genSet.has(p.generation) &&
      p.types.some((t) => typeSet.has(t.toLowerCase())),
  );
}

export function shuffleDeck(pool: PokemonEntry[]): PokemonEntry[] {
  const arr = [...pool];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const ALL_GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const ALL_TYPES = [
  "bug",
  "dark",
  "dragon",
  "electric",
  "fairy",
  "fighting",
  "fire",
  "flying",
  "ghost",
  "grass",
  "ground",
  "ice",
  "normal",
  "poison",
  "psychic",
  "rock",
  "steel",
  "water",
];
