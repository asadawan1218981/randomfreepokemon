import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";
import { baseKeyOf } from "@/lib/data";

/**
 * Deterministic, rule-based nickname generator.
 *
 * Every nickname is built from the chosen species' own data — its name,
 * types, size, strongest stat, colour, category and special status — so
 * each of the 1,351 entries gets its own list. Generation is seeded by
 * the species slug, so the same Pokémon always gets the same first set;
 * passing a different seedOffset (the "Shuffle names" button) re-rolls
 * the list. Every name is checked against the in-game 12-character
 * nickname limit before it is shown.
 */

export type NicknameTab = "cute" | "cool" | "funny" | "fierce";

export interface NicknameIdea {
  name: string;
  reason: string;
}

export const NICKNAMES_PER_TAB = 8;

export const NICKNAME_TABS: { key: NicknameTab; label: string; hint: string }[] = [
  { key: "cute", label: "Cute", hint: "Sweet and cuddly" },
  { key: "cool", label: "Cool", hint: "Sleek and confident" },
  { key: "funny", label: "Funny", hint: "Silly and memorable" },
  { key: "fierce", label: "Fierce", hint: "Bold and battle-ready" },
];

/** Short evocative words per type. */
const TYPE_WORDS: Record<string, string[]> = {
  normal: ["Paw", "Dash", "Spot", "Buddy", "Scout", "Lucky"],
  fire: ["Ember", "Blaze", "Flare", "Cinder", "Pyro", "Ash"],
  water: ["Splash", "Bubble", "Tide", "Ripple", "Aqua", "Surf"],
  electric: ["Volt", "Spark", "Zap", "Bolt", "Surge", "Static"],
  grass: ["Leaf", "Sprout", "Vine", "Petal", "Fern", "Bloom"],
  ice: ["Frost", "Snow", "Chill", "Hail", "Glacier", "Icicle"],
  fighting: ["Fist", "Kick", "Brawl", "Jab", "Clash", "Punch"],
  poison: ["Venom", "Toxin", "Fume", "Sting", "Sludge", "Toxic"],
  ground: ["Dune", "Quake", "Mud", "Terra", "Rocky", "Sand"],
  flying: ["Wing", "Gale", "Soar", "Sky", "Feather", "Gust"],
  psychic: ["Psy", "Mind", "Hex", "Aura", "Vision", "Mystic"],
  bug: ["Buzz", "Hive", "Web", "Sting", "Crawl", "Antenna"],
  rock: ["Stone", "Pebble", "Crag", "Granite", "Boulder", "Rocky"],
  ghost: ["Boo", "Shade", "Wisp", "Haunt", "Spirit", "Phantom"],
  dragon: ["Drake", "Wyrm", "Scale", "Claw", "Roar", "Draco"],
  dark: ["Shade", "Night", "Umbra", "Gloom", "Hex", "Eclipse"],
  steel: ["Iron", "Blade", "Chrome", "Bolt", "Steel", "Alloy"],
  fairy: ["Pixie", "Charm", "Wisp", "Fae", "Glimmer", "Twinkle"],
};

const TAB_WORDS: Record<NicknameTab, string[]> = {
  cute: ["Puff", "Mochi", "Pip", "Boo", "Peachy", "Snug", "Bubbles", "Muffin", "Pudding", "Waffles", "Cuddles", "Sprinkles"],
  cool: ["Shadow", "Blaze", "Storm", "Night", "Frost", "Ace", "Nova", "Phantom", "Rogue", "Zenith", "Echo", "Vortex"],
  funny: ["Noodle", "Pickles", "Beans", "Wobbles", "Bloop", "Tofu", "Soggy", "Chonk", "Derp", "Wiggles", "Fluff", "Giggles"],
  fierce: ["Crusher", "Titan", "Brutus", "Ironhide", "Rex", "Warlord", "Fang", "Mauler", "Goliath", "Ragnar", "Tank", "Boulder"],
};

const TAB_REASON: Record<NicknameTab, (pretty: string) => string> = {
  cute: (pretty) => `Soft and sweet — a cuddly name for ${pretty}.`,
  cool: (pretty) => `Sleek and confident — a cool name for ${pretty}.`,
  funny: (pretty) => `Silly and hard to forget — a joke name for ${pretty}.`,
  fierce: (pretty) => `Bold and intimidating — a battler's name for ${pretty}.`,
};

const STAT_WORDS: Record<string, { words: string[]; label: string }> = {
  speed: { words: ["Swift", "Dash", "Zoom", "Blitz"], label: "Speed" },
  attack: { words: ["Slash", "Fang", "Claw", "Strike"], label: "Attack" },
  defense: { words: ["Shield", "Wall", "Guard", "Aegis"], label: "Defense" },
  specialAttack: { words: ["Hex", "Arcane", "Mystic", "Psy"], label: "Special Attack" },
  specialDefense: { words: ["Ward", "Veil", "Bulwark", "Aegis"], label: "Special Defense" },
  hp: { words: ["Tank", "Sturdy", "Anchor", "Bulwark"], label: "HP" },
};

const COLOR_WORDS: Record<string, string[]> = {
  red: ["Rosy", "Ruby", "Scarlet"],
  blue: ["Azure", "Blue", "Sky"],
  yellow: ["Sunny", "Gold", "Lemon"],
  green: ["Leafy", "Jade", "Moss"],
  black: ["Onyx", "Shadow", "Midnight"],
  white: ["Snowy", "Pearl", "Ivory"],
  brown: ["Cocoa", "Mocha", "Nutty"],
  purple: ["Violet", "Plum", "Lilac"],
  pink: ["Rosy", "Bubbly", "Petal"],
  gray: ["Ash", "Slate", "Smoky"],
};

function cap(word: string): string {
  return word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word;
}

function uncap(word: string): string {
  return word ? word[0].toLowerCase() + word.slice(1) : word;
}

/** Prefix/suffix fragments of the base species name, e.g. "Bulb", "Saur".
 * Kept pronounceable on purpose: prefixes of 3+ letters, suffixes of
 * only 3–4 letters (a longer suffix like "lbasaur" reads as gibberish),
 * and the full name when it is short enough. */
function fragments(p: PokemonEntry): string[] {
  const clean = baseKeyOf(p.slug).replace(/[^a-z]/gi, "").toLowerCase();
  const set = new Set<string>();
  if (clean.length >= 3 && clean.length <= 8) set.add(clean);
  const maxPrefix = Math.min(8, clean.length - 2);
  for (let i = 3; i <= maxPrefix; i++) set.add(clean.slice(0, i));
  for (let i = 3; i <= 4 && i <= clean.length - 2; i++) set.add(clean.slice(-i));
  return [...set].map(cap);
}

/** Tiny deterministic PRNG (mulberry32) over a string seed. */
function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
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

function shuffled<T>(items: T[], seed: string): T[] {
  const rand = mulberry32(hashSeed(seed));
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface WordSource {
  word: string;
  reason: string;
}

/** All word sources for a species, each carrying its "why it fits" note. */
function wordSources(p: PokemonEntry, tab: NicknameTab): WordSource[] {
  const pretty = prettyName(p.name);
  const sources: WordSource[] = [];

  for (const word of TAB_WORDS[tab]) {
    sources.push({ word, reason: TAB_REASON[tab](pretty) });
  }
  for (const type of p.types) {
    const typeName = cap(type);
    for (const word of TYPE_WORDS[type] ?? []) {
      sources.push({ word, reason: `Plays on ${pretty}'s ${typeName} typing.` });
    }
  }

  // Strongest stat (ties prefer the flashier stat).
  const stats: [string, number][] = [
    ["speed", p.stats.speed],
    ["attack", p.stats.attack],
    ["specialAttack", p.stats.specialAttack],
    ["defense", p.stats.defense],
    ["specialDefense", p.stats.specialDefense],
    ["hp", p.stats.hp],
  ];
  const best = stats.reduce((a, b) => (b[1] > a[1] ? b : a));
  const statInfo = STAT_WORDS[best[0]];
  if (statInfo) {
    for (const word of statInfo.words) {
      sources.push({
        word,
        reason: `${pretty}'s strongest stat is ${statInfo.label}, so this one suits a battler.`,
      });
    }
  }

  if (p.height <= 4) {
    for (const word of ["Tiny", "Mini", "Pip", "Tot"]) {
      sources.push({ word, reason: `${pretty} is one of the smallest Pokémon around — a tiny name fits.` });
    }
  }
  if (p.height >= 20) {
    for (const word of ["Titan", "Giant", "Big", "Huge"]) {
      sources.push({ word, reason: `${pretty} is huge, so a big name fits.` });
    }
  }
  if (p.weight >= 2000) {
    for (const word of ["Heavy", "Sumo", "Boulder"]) {
      sources.push({ word, reason: `${pretty} weighs a lot — a heavy name for a heavy Pokémon.` });
    }
  }
  if (p.isBaby) {
    for (const word of ["Baby", "Pip", "Tot", "Kid"]) {
      sources.push({ word, reason: `${pretty} is a baby Pokémon, so a little name suits it.` });
    }
  }
  if (p.isLegendary) {
    for (const word of ["Royal", "Myth", "Crown", "Regal"]) {
      sources.push({ word, reason: `A grand name for a Legendary Pokémon.` });
    }
  }
  if (p.isMythical) {
    for (const word of ["Myth", "Fae", "Crown", "Divine"]) {
      sources.push({ word, reason: `A rare name for a Mythical Pokémon.` });
    }
  }
  if (p.color) {
    for (const word of COLOR_WORDS[p.color.toLowerCase()] ?? []) {
      sources.push({ word, reason: `Matches ${pretty}'s ${p.color.toLowerCase()} colouring.` });
    }
  }
  const categoryWord = p.category.replace(/ pokémon$/i, "").split(" ")[0];
  if (/^[A-Za-z]{2,7}$/.test(categoryWord)) {
    sources.push({
      word: cap(categoryWord),
      reason: `${pretty} is the ${p.category} — this name plays on that.`,
    });
  }

  return sources;
}

/** Build one tab's nickname pool for a species. */
function buildTabPool(p: PokemonEntry, tab: NicknameTab): NicknameIdea[] {
  const pretty = prettyName(p.name);
  const frags = fragments(p);
  const pool: NicknameIdea[] = [];
  const seen = new Set<string>();

  function add(name: string, reason: string) {
    const clean = name.replace(/\s+/g, " ").trim();
    if (clean.length === 0 || clean.length > 12) return; // in-game limit
    if (clean.toLowerCase() === pretty.toLowerCase()) return; // not its own name
    if (!/^[A-Za-z ]+$/.test(clean)) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    pool.push({ name: clean, reason });
  }

  for (const { word, reason } of wordSources(p, tab)) {
    add(word, reason); // the word on its own
    for (const frag of frags) {
      add(`${word}${uncap(frag)}`, reason); // Puffsaur
      add(`${frag}${word.toLowerCase()}`, reason); // Saurpuff
      add(`${word} ${frag}`, reason); // Puff Saur
    }
  }
  if (tab === "cute") {
    for (const frag of frags) {
      add(`${frag}y`, `A sweet little twist on ${pretty}'s name.`);
      add(`${frag}ie`, `A sweet little twist on ${pretty}'s name.`);
    }
  }
  return pool;
}

/**
 * All four tabs for a species: 8 nicknames each, no name repeated across
 * tabs. Deterministic for a given species + seedOffset.
 */
export function generateNicknameSet(
  p: PokemonEntry,
  seedOffset = 0,
): Record<NicknameTab, NicknameIdea[]> {
  const used = new Set<string>();
  const result = {} as Record<NicknameTab, NicknameIdea[]>;
  for (const { key: tab } of NICKNAME_TABS) {
    const pool = shuffled(buildTabPool(p, tab), `${p.slug}:${tab}:${seedOffset}`);
    const picked: NicknameIdea[] = [];
    for (const idea of pool) {
      if (picked.length >= NICKNAMES_PER_TAB) break;
      if (used.has(idea.name.toLowerCase())) continue;
      used.add(idea.name.toLowerCase());
      picked.push(idea);
    }
    result[tab] = picked;
  }
  return result;
}
