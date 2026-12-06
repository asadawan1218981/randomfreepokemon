export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
}

export interface PokemonAbility {
  name: string;
  isHidden: boolean;
}

export interface PokemonSprites {
  official: string | null;
  front: string | null;
  frontShiny: string | null;
  animated: string | null;
  dreamWorld: string | null;
}

export interface PokemonEntry {
  id: number;
  name: string;
  slug: string;
  types: string[];
  stats: PokemonStats;
  total: number;
  height: number;
  weight: number;
  abilities: PokemonAbility[];
  generation: number;
  region: string;
  isDefault: boolean;
  isMega: boolean;
  isGigantamax: boolean;
  isRegional: boolean;
  variant: "alolan" | "galarian" | "hisuian" | "paldean" | null;
  isLegendary: boolean;
  isMythical: boolean;
  isBaby: boolean;
  evolutionStage: 0 | 1 | 2;
  genderRate: number; // -1 = genderless, 0-8 otherwise
  // Egg groups of the base species, using PokéAPI's own group slugs
  // (e.g. ["monster", "dragon"] for Charizard; "ground" = Field,
  // "plant" = Grass, "humanshape" = Human-Like, "indeterminate" =
  // Amorphous, "no-eggs" = Undiscovered). Forms share their base
  // species' groups.
  eggGroups: string[];
  category: string;
  flavorText: string;
  habitat: string | null;
  shape: string | null;
  color: string | null;
  baseExperience: number;
  sprites: PokemonSprites;
  cryUrl: string | null;
  moves: string[]; // deduped learnset move names
  evolutionChain: string[]; // slugs in chain order, e.g. ["pichu","pikachu","raichu"]
  evolvesFrom: string | null;
}

export interface TypeInfo {
  name: string;
  doubleDamageTo: string[];
  halfDamageTo: string[];
  noDamageTo: string[];
  doubleDamageFrom: string[];
  halfDamageFrom: string[];
  noDamageFrom: string[];
}

export interface NatureInfo {
  name: string;
  increasedStat: string | null;
  decreasedStat: string | null;
}

export interface MoveInfo {
  name: string;
  type: string;
  power: number | null;
  accuracy: number | null;
  damageClass: string;
  pp: number;
}

export interface SearchIndexEntry {
  slug: string;
  name: string;
  types: string[];
  generation: number;
}

export interface ItemInfo {
  name: string;
  effect: string;
}
