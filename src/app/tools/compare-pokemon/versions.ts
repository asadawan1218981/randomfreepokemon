/** Game versions for the Compare tool, grouped by generation the way the
 * original's Game version dropdown groups them. The site stores each
 * Pokémon's full learnset but not which version each move was learned in,
 * so picking a version changes the comparison's version label (and the
 * shared link) rather than filtering the moveset — the FAQ says so plainly.
 */
export interface GameVersion {
  id: string;
  label: string;
}

export interface GameVersionGroup {
  generation: string;
  versions: GameVersion[];
}

export const GAME_VERSION_GROUPS: GameVersionGroup[] = [
  {
    generation: "Generation I",
    versions: [
      { id: "red-blue", label: "Red / Blue" },
      { id: "yellow", label: "Yellow" },
    ],
  },
  {
    generation: "Generation II",
    versions: [
      { id: "gold-silver", label: "Gold / Silver" },
      { id: "crystal", label: "Crystal" },
    ],
  },
  {
    generation: "Generation III",
    versions: [
      { id: "ruby-sapphire", label: "Ruby / Sapphire" },
      { id: "emerald", label: "Emerald" },
      { id: "firered-leafgreen", label: "FireRed / LeafGreen" },
    ],
  },
  {
    generation: "Generation IV",
    versions: [
      { id: "diamond-pearl", label: "Diamond / Pearl" },
      { id: "platinum", label: "Platinum" },
      { id: "heartgold-soulsilver", label: "HeartGold / SoulSilver" },
    ],
  },
  {
    generation: "Generation V",
    versions: [
      { id: "black-white", label: "Black / White" },
      { id: "black-2-white-2", label: "Black 2 / White 2" },
    ],
  },
  {
    generation: "Generation VI",
    versions: [
      { id: "x-y", label: "X / Y" },
      { id: "omega-ruby-alpha-sapphire", label: "Omega Ruby / Alpha Sapphire" },
    ],
  },
  {
    generation: "Generation VII",
    versions: [
      { id: "sun-moon", label: "Sun / Moon" },
      { id: "ultra-sun-ultra-moon", label: "Ultra Sun / Ultra Moon" },
      { id: "lets-go-pikachu-eevee", label: "Let's Go Pikachu / Eevee" },
    ],
  },
  {
    generation: "Generation VIII",
    versions: [
      { id: "sword-shield", label: "Sword / Shield" },
      { id: "brilliant-diamond-shining-pearl", label: "Brilliant Diamond / Shining Pearl" },
      { id: "legends-arceus", label: "Legends: Arceus" },
    ],
  },
  {
    generation: "Generation IX",
    versions: [{ id: "scarlet-violet", label: "Scarlet / Violet" }],
  },
];

export const DEFAULT_VERSION_ID = "scarlet-violet";

export const ALL_VERSION_IDS = new Set(
  GAME_VERSION_GROUPS.flatMap((g) => g.versions.map((v) => v.id)),
);

export function versionLabel(id: string): string {
  for (const group of GAME_VERSION_GROUPS) {
    const found = group.versions.find((v) => v.id === id);
    if (found) return found.label;
  }
  return "Scarlet / Violet";
}
