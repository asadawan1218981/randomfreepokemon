// Tailwind badge classes per Pokémon type. Shared by the picker cards,
// Pokédex pages, Team Planner and games so every type looks the same
// everywhere on the site.

const TYPE_BADGE: Record<string, string> = {
  normal: "bg-stone-400 text-white",
  fire: "bg-orange-500 text-white",
  water: "bg-blue-500 text-white",
  electric: "bg-yellow-400 text-slate-900",
  grass: "bg-green-500 text-white",
  ice: "bg-cyan-300 text-slate-900",
  fighting: "bg-red-700 text-white",
  poison: "bg-purple-500 text-white",
  ground: "bg-amber-600 text-white",
  flying: "bg-sky-400 text-white",
  psychic: "bg-pink-500 text-white",
  bug: "bg-lime-500 text-white",
  rock: "bg-stone-500 text-white",
  ghost: "bg-violet-600 text-white",
  dragon: "bg-indigo-600 text-white",
  dark: "bg-stone-700 text-white",
  steel: "bg-slate-400 text-white",
  fairy: "bg-pink-300 text-slate-900",
};

export function typeBadgeClass(type: string): string {
  return TYPE_BADGE[type.toLowerCase()] ?? "bg-slate-400 text-white";
}

// Solid background used for stat bars and large type blocks.
const TYPE_BG: Record<string, string> = {
  normal: "bg-stone-400",
  fire: "bg-orange-500",
  water: "bg-blue-500",
  electric: "bg-yellow-400",
  grass: "bg-green-500",
  ice: "bg-cyan-300",
  fighting: "bg-red-700",
  poison: "bg-purple-500",
  ground: "bg-amber-600",
  flying: "bg-sky-400",
  psychic: "bg-pink-500",
  bug: "bg-lime-500",
  rock: "bg-stone-500",
  ghost: "bg-violet-600",
  dragon: "bg-indigo-600",
  dark: "bg-stone-700",
  steel: "bg-slate-400",
  fairy: "bg-pink-300",
};

export function typeBgClass(type: string): string {
  return TYPE_BG[type.toLowerCase()] ?? "bg-slate-400";
}

// Pastel card background from a Pokémon's PokéAPI species colour
// (yellow for Pikachu, green for Meowscarada, blue for Tangela …).
// Used by the picker cards so each card is tinted like its Pokémon.
const CARD_BG_BY_COLOR: Record<string, string> = {
  black: "bg-stone-200 dark:bg-stone-700/60",
  blue: "bg-sky-100 dark:bg-sky-900/40",
  brown: "bg-amber-100 dark:bg-amber-900/40",
  gray: "bg-slate-200 dark:bg-slate-700/60",
  green: "bg-green-100 dark:bg-green-900/40",
  pink: "bg-pink-100 dark:bg-pink-900/40",
  purple: "bg-violet-100 dark:bg-violet-900/40",
  red: "bg-red-100 dark:bg-red-900/40",
  white: "bg-slate-50 dark:bg-slate-800/60",
  yellow: "bg-yellow-100 dark:bg-yellow-900/40",
};

export function pokemonCardBgClass(color: string | null): string {
  if (!color) return "bg-slate-100 dark:bg-slate-800/60";
  return CARD_BG_BY_COLOR[color.toLowerCase()] ?? "bg-slate-100 dark:bg-slate-800/60";
}
