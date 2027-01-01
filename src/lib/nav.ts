// Shared site navigation (Header + Footer). Paths are the replica's own
// routes.

export interface NavLink {
  label: string;
  href: string;
}

export const TOOL_LINKS: NavLink[] = [
  { label: "All Tools", href: "/tools" },
  { label: "Random Pokémon Picker", href: "/" },
  { label: "Pokémon Wheel", href: "/tools/pokemon-wheel" },
  { label: "Team Planner", href: "/tools/team-planner" },
  { label: "Breeding Calculator", href: "/tools/breeding-calculator" },
  { label: "Fusion Generator", href: "/tools/fusion-generator" },
  { label: "Favorite Picker", href: "/tools/favorite-picker" },
  { label: "Nickname Generator", href: "/tools/nickname-generator" },
  { label: "IV Calculator", href: "/tools/iv-calculator" },
  { label: "Compare Pokémon", href: "/tools/compare-pokemon" },
  { label: "Random Type Generator", href: "/tools/random-type-generator" },
  { label: "Learn the ABC with Pokémon", href: "/tools/pokemon-alphabet" },
];

export const GAME_LINKS: NavLink[] = [
  { label: "All Games", href: "/games" },
  { label: "Pokémon Roulette", href: "/games/pokemon-roulette" },
  { label: "Pokémon Wordle", href: "/games/pokemon-wordle" },
  { label: "Who's That Pokémon?", href: "/games/whos-that-pokemon" },
  { label: "Smash or Pass", href: "/games/smash-or-pass" },
  { label: "Football Pokémon Picker", href: "/games/football-pokemon-picker" },
  { label: "Cricket Pokémon Picker", href: "/games/cricket-pokemon-picker" },
  { label: "Basketball Pokémon Picker", href: "/games/basketball-pokemon-picker" },
  { label: "Ice Hockey Pokémon Picker", href: "/games/ice-hockey-pokemon-picker" },
  { label: "School Girl Matching Game", href: "/games/school-girl-game" },
  { label: "Pokémon Picture Puzzle", href: "/games/pokemon-picture-puzzle" },
  { label: "Animal Pokémon Game", href: "/games/animal-pokemon-game" },
  { label: "Daily Pokémon Challenge", href: "/games/daily-pokemon-challenge" },
];

export const MORE_LINKS: NavLink[] = [
  { label: "Know Your Pokémon", href: "/know-your-pokemon" },
  { label: "Type Chart", href: "/type-chart" },
  { label: "Nature Chart", href: "/nature-chart" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Credits", href: "/credits" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

/** Every searchable destination for the header "Find a tool…" box. */
export const SEARCHABLE_LINKS: (NavLink & { kind: "Tool" | "Game" | "Page" })[] = [
  ...TOOL_LINKS.map((l) => ({ ...l, kind: "Tool" as const })),
  ...GAME_LINKS.map((l) => ({ ...l, kind: "Game" as const })),
  { label: "Blog", href: "/blog", kind: "Page" as const },
  ...MORE_LINKS.map((l) => ({ ...l, kind: "Page" as const })),
];
