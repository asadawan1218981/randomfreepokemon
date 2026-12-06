import { allTypes } from "@/lib/data";

/**
 * Type-chart logic shared by the chart page: canonical type order,
 * effectiveness lookups, the dual-type defensive profile, and the
 * "How to Read the Type Chart" FAQ (original wording for this site).
 */

/** Canonical type order (the order the games list types in), not alphabetical. */
export const TYPE_ORDER = [
  "normal",
  "fighting",
  "flying",
  "poison",
  "ground",
  "rock",
  "bug",
  "ghost",
  "steel",
  "fire",
  "water",
  "grass",
  "electric",
  "psychic",
  "ice",
  "dragon",
  "dark",
  "fairy",
] as const;

export type TypeName = (typeof TYPE_ORDER)[number];

/** Short 3-letter codes shown when "Show Type Names" is off. */
export const TYPE_SHORT: Record<string, string> = {
  normal: "Nor",
  fighting: "Fig",
  flying: "Fly",
  poison: "Poi",
  ground: "Gro",
  rock: "Roc",
  bug: "Bug",
  ghost: "Gho",
  steel: "Ste",
  fire: "Fir",
  water: "Wat",
  grass: "Gra",
  electric: "Ele",
  psychic: "Psy",
  ice: "Ice",
  dragon: "Dra",
  dark: "Dar",
  fairy: "Fai",
};

/** Damage multiplier of an attacking type against a defending type. */
export function multiplier(attacking: string, defending: string): number {
  const info = allTypes.find((t) => t.name === attacking);
  if (!info) return 1;
  if (info.noDamageTo.includes(defending)) return 0;
  if (info.doubleDamageTo.includes(defending)) return 2;
  if (info.halfDamageTo.includes(defending)) return 0.5;
  return 1;
}

export interface DefenseGroup {
  mult: number;
  label: string;
  types: string[];
}

/**
 * Defensive profile for a primary type plus an optional secondary type.
 * Every attacking type lands in exactly one group (4× / 2× / 1× / ½× / ¼× / 0×).
 */
export function defensiveProfile(
  primary: string,
  secondary: string | null,
): DefenseGroup[] {
  const groups: DefenseGroup[] = [
    { mult: 4, label: "4× damage from:", types: [] },
    { mult: 2, label: "2× damage from:", types: [] },
    { mult: 1, label: "1× damage from:", types: [] },
    { mult: 0.5, label: "½× damage from:", types: [] },
    { mult: 0.25, label: "¼× damage from:", types: [] },
    { mult: 0, label: "0× damage from:", types: [] },
  ];
  for (const atk of TYPE_ORDER) {
    const mult = multiplier(atk, primary) * (secondary ? multiplier(atk, secondary) : 1);
    const group = groups.find((g) => g.mult === mult);
    if (group) group.types.push(atk);
  }
  return groups;
}

/** FAQ for the "How to Read the Type Chart" section. */
export const TYPE_CHART_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I read the Pokémon type chart?",
    a: "Find the attacking type in the left-hand column and the defending type along the top row. The square where they meet shows the damage multiplier: 2 means super effective (double damage), ½ means not very effective (half damage), 0 means the attack has no effect at all, and 1 is normal damage.",
  },
  {
    q: "What's the difference between Attacking and Defending?",
    a: "They show the same numbers from opposite sides. In the Attacking view, each row is the type doing the attacking — use it to choose moves that hit hard. Switch to the Defending view and each row is the type being hit — use it to check what your own Pokémon is weak to. The chart itself doesn't change, it just flips.",
  },
  {
    q: "How do weaknesses work for dual-type Pokémon?",
    a: "Both types are multiplied together. If a Pokémon is weak to an attack with both of its types, it takes 4× damage; if one type resists and the other is weak, they cancel out to 1×; and if either type is immune, the attack does 0 damage no matter what the other type says. For example, a Fire/Flying Pokémon takes 4× damage from Rock, but Ground attacks do nothing to it because Flying is immune. Try it in the Dual Type Analysis below the chart.",
  },
  {
    q: "Which types are immune to others?",
    a: "There are eight immunities in the chart: Normal attacks can't touch Ghost, Ghost attacks can't touch Normal, Ground can't hit Flying, Electric can't hit Ground, Fighting can't hit Ghost, Poison can't hit Steel, Psychic can't hit Dark, and Dragon can't hit Fairy. Those matchups always show 0 in the chart.",
  },
  {
    q: "How do I see one type's strengths and weaknesses?",
    a: "Switch the View Mode above the chart to Details — every type gets its own card listing what it hits super effectively, what it resists, and what it can't touch. Or use the Dual Type Analysis: pick one type (or two) and the Defensive Profile lists everything that hits it for 4×, 2×, 1×, ½×, ¼× or 0× damage.",
  },
  {
    q: "Which games does this chart cover?",
    a: "This is the standard 18-type chart used in every main-series Pokémon game from X and Y (Generation 6) through Scarlet and Violet (Generation 9). The matchups haven't changed since the Fairy type was added in Generation 6, so the same chart works for all modern games.",
  },
];
