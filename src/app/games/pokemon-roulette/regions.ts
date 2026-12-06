/**
 * The nine regions and the trainers you face in each one.
 *
 * Gym leaders, Elite Four members and Champions are the real trainers
 * from the games, with their signature type. The `power` numbers are
 * this site's own difficulty scale (see journey.ts for how battles use
 * them) — they are not the original site's numbers.
 *
 * Two regions break the usual pattern, and the game says so honestly:
 *  - Alola has no gyms: you face its four Island Kahunas instead.
 *  - Galar has no Elite Four: its final stage is the Champion Cup
 *    (three rounds) before Champion Leon.
 */

export interface Opponent {
  name: string;
  /** Signature type, used for the type badge. */
  type: string;
  /** This site's own difficulty number for this opponent. */
  power: number;
}

export type RegionVariant = "alolan" | "galarian" | "paldean" | null;

export interface RegionDef {
  id: string;
  gen: number;
  name: string;
  starters: [string, string, string];
  /** Regional forms that belong to this region (Alola -> alolan, …). */
  variant: RegionVariant;
  /** Label for the first battle stage: "Gym Leader" or "Island Kahuna". */
  gymLabel: string;
  /** Adventures before each gym/kahuna (3 everywhere except Alola, which has 5 — it has half as many battles, so its road between them is longer). */
  adventuresPerGym?: number;
  gyms: Opponent[];
  /** Label for the second battle stage: "Elite Four" or "Champion Cup". */
  eliteLabel: string;
  elite: Opponent[];
  champion: Opponent;
  rivalBoy: string;
  rivalGirl: string;
}

export const REGIONS: RegionDef[] = [
  {
    id: "kanto",
    gen: 1,
    name: "Kanto",
    starters: ["bulbasaur", "charmander", "squirtle"],
    variant: null,
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Brock", type: "rock", power: 70 },
      { name: "Misty", type: "water", power: 105 },
      { name: "Lt. Surge", type: "electric", power: 140 },
      { name: "Erika", type: "grass", power: 175 },
      { name: "Koga", type: "poison", power: 210 },
      { name: "Sabrina", type: "psychic", power: 245 },
      { name: "Blaine", type: "fire", power: 280 },
      { name: "Giovanni", type: "ground", power: 315 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Lorelei", type: "ice", power: 420 },
      { name: "Bruno", type: "fighting", power: 470 },
      { name: "Agatha", type: "ghost", power: 520 },
      { name: "Lance", type: "dragon", power: 570 },
    ],
    champion: { name: "Blue", type: "normal", power: 600 },
    rivalBoy: "Blue",
    rivalGirl: "Green",
  },
  {
    id: "johto",
    gen: 2,
    name: "Johto",
    starters: ["chikorita", "cyndaquil", "totodile"],
    variant: null,
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Falkner", type: "flying", power: 70 },
      { name: "Bugsy", type: "bug", power: 105 },
      { name: "Whitney", type: "normal", power: 140 },
      { name: "Morty", type: "ghost", power: 175 },
      { name: "Chuck", type: "fighting", power: 210 },
      { name: "Jasmine", type: "steel", power: 245 },
      { name: "Pryce", type: "ice", power: 280 },
      { name: "Clair", type: "dragon", power: 315 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Will", type: "psychic", power: 420 },
      { name: "Koga", type: "poison", power: 470 },
      { name: "Bruno", type: "fighting", power: 520 },
      { name: "Karen", type: "dark", power: 570 },
    ],
    champion: { name: "Lance", type: "dragon", power: 600 },
    rivalBoy: "Silver",
    rivalGirl: "Silver",
  },
  {
    id: "hoenn",
    gen: 3,
    name: "Hoenn",
    starters: ["treecko", "torchic", "mudkip"],
    variant: null,
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Roxanne", type: "rock", power: 70 },
      { name: "Brawly", type: "fighting", power: 105 },
      { name: "Wattson", type: "electric", power: 140 },
      { name: "Flannery", type: "fire", power: 175 },
      { name: "Norman", type: "normal", power: 210 },
      { name: "Winona", type: "flying", power: 245 },
      { name: "Tate & Liza", type: "psychic", power: 280 },
      { name: "Wallace", type: "water", power: 315 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Sidney", type: "dark", power: 420 },
      { name: "Phoebe", type: "ghost", power: 470 },
      { name: "Glacia", type: "ice", power: 520 },
      { name: "Drake", type: "dragon", power: 570 },
    ],
    champion: { name: "Steven", type: "steel", power: 600 },
    rivalBoy: "Brendan",
    rivalGirl: "May",
  },
  {
    id: "sinnoh",
    gen: 4,
    name: "Sinnoh",
    starters: ["turtwig", "chimchar", "piplup"],
    variant: null,
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Roark", type: "rock", power: 70 },
      { name: "Gardenia", type: "grass", power: 105 },
      { name: "Maylene", type: "fighting", power: 140 },
      { name: "Crasher Wake", type: "water", power: 175 },
      { name: "Fantina", type: "ghost", power: 210 },
      { name: "Byron", type: "steel", power: 245 },
      { name: "Candice", type: "ice", power: 280 },
      { name: "Volkner", type: "electric", power: 315 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Aaron", type: "bug", power: 420 },
      { name: "Bertha", type: "ground", power: 470 },
      { name: "Flint", type: "fire", power: 520 },
      { name: "Lucian", type: "psychic", power: 570 },
    ],
    champion: { name: "Cynthia", type: "normal", power: 600 },
    rivalBoy: "Barry",
    rivalGirl: "Barry",
  },
  {
    id: "unova",
    gen: 5,
    name: "Unova",
    starters: ["snivy", "tepig", "oshawott"],
    variant: null,
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Cilan", type: "grass", power: 70 },
      { name: "Lenora", type: "normal", power: 105 },
      { name: "Burgh", type: "bug", power: 140 },
      { name: "Elesa", type: "electric", power: 175 },
      { name: "Clay", type: "ground", power: 210 },
      { name: "Skyla", type: "flying", power: 245 },
      { name: "Brycen", type: "ice", power: 280 },
      { name: "Drayden", type: "dragon", power: 315 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Shauntal", type: "ghost", power: 420 },
      { name: "Grimsley", type: "dark", power: 470 },
      { name: "Caitlin", type: "psychic", power: 520 },
      { name: "Marshal", type: "fighting", power: 570 },
    ],
    champion: { name: "Alder", type: "normal", power: 600 },
    rivalBoy: "Hugh",
    rivalGirl: "Hugh",
  },
  {
    id: "kalos",
    gen: 6,
    name: "Kalos",
    starters: ["chespin", "fennekin", "froakie"],
    variant: null,
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Viola", type: "bug", power: 70 },
      { name: "Grant", type: "rock", power: 105 },
      { name: "Korrina", type: "fighting", power: 140 },
      { name: "Ramos", type: "grass", power: 175 },
      { name: "Clemont", type: "electric", power: 210 },
      { name: "Valerie", type: "fairy", power: 245 },
      { name: "Olympia", type: "psychic", power: 280 },
      { name: "Wulfric", type: "ice", power: 315 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Malva", type: "fire", power: 420 },
      { name: "Siebold", type: "water", power: 470 },
      { name: "Wikstrom", type: "steel", power: 520 },
      { name: "Drasna", type: "dragon", power: 570 },
    ],
    champion: { name: "Diantha", type: "normal", power: 600 },
    rivalBoy: "Calem",
    rivalGirl: "Serena",
  },
  {
    id: "alola",
    gen: 7,
    name: "Alola",
    starters: ["rowlet", "litten", "popplio"],
    variant: "alolan",
    gymLabel: "Island Kahuna",
    adventuresPerGym: 6,
    gyms: [
      { name: "Hala", type: "fighting", power: 65 },
      { name: "Olivia", type: "rock", power: 115 },
      { name: "Nanu", type: "dark", power: 165 },
      { name: "Hapu", type: "ground", power: 215 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Molayne", type: "steel", power: 420 },
      { name: "Olivia", type: "rock", power: 470 },
      { name: "Acerola", type: "ghost", power: 520 },
      { name: "Kahili", type: "flying", power: 570 },
    ],
    champion: { name: "Kukui", type: "normal", power: 600 },
    rivalBoy: "Hau",
    rivalGirl: "Hau",
  },
  {
    id: "galar",
    gen: 8,
    name: "Galar",
    starters: ["grookey", "scorbunny", "sobble"],
    variant: "galarian",
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Milo", type: "grass", power: 70 },
      { name: "Nessa", type: "water", power: 105 },
      { name: "Kabu", type: "fire", power: 140 },
      { name: "Bea", type: "fighting", power: 175 },
      { name: "Opal", type: "fairy", power: 210 },
      { name: "Gordie", type: "rock", power: 245 },
      { name: "Piers", type: "dark", power: 280 },
      { name: "Raihan", type: "dragon", power: 315 },
    ],
    eliteLabel: "Champion Cup",
    elite: [
      { name: "Marnie", type: "dark", power: 430 },
      { name: "Bede", type: "psychic", power: 480 },
      { name: "Hop", type: "normal", power: 530 },
    ],
    champion: { name: "Leon", type: "normal", power: 600 },
    rivalBoy: "Hop",
    rivalGirl: "Hop",
  },
  {
    id: "paldea",
    gen: 9,
    name: "Paldea",
    starters: ["sprigatito", "fuecoco", "quaxly"],
    variant: "paldean",
    gymLabel: "Gym Leader",
    gyms: [
      { name: "Katy", type: "bug", power: 70 },
      { name: "Brassius", type: "grass", power: 105 },
      { name: "Iono", type: "electric", power: 140 },
      { name: "Kofu", type: "water", power: 175 },
      { name: "Larry", type: "normal", power: 210 },
      { name: "Ryme", type: "ghost", power: 245 },
      { name: "Tulip", type: "psychic", power: 280 },
      { name: "Grusha", type: "ice", power: 315 },
    ],
    eliteLabel: "Elite Four",
    elite: [
      { name: "Rika", type: "ground", power: 420 },
      { name: "Poppy", type: "steel", power: 470 },
      { name: "Larry", type: "flying", power: 520 },
      { name: "Hassel", type: "dragon", power: 570 },
    ],
    champion: { name: "Geeta", type: "normal", power: 600 },
    rivalBoy: "Nemona",
    rivalGirl: "Nemona",
  },
];

export function regionById(id: string): RegionDef {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[0];
}
