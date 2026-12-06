import pokemonIndexData from "../../data/pokemon-index.json";
import searchIndexData from "../../data/search-index.json";
import typesData from "../../data/types.json";
import naturesData from "../../data/natures.json";
import abilitiesData from "../../data/abilities.json";
import movesData from "../../data/moves.json";
import itemsData from "../../data/items.json";
import type {
  ItemInfo,
  MoveInfo,
  NatureInfo,
  PokemonEntry,
  SearchIndexEntry,
  TypeInfo,
} from "./pokemon-types";

/**
 * CLIENT-SAFE static data, baked in by `node scripts/fetch-data.mjs`
 * (source: PokéAPI). No live API calls at runtime — this module is
 * importable from both server and client components.
 *
 * This module contains NO data/pokemon.json data: it imports only the
 * lightweight index (data/pokemon-index.json, same 1,351 entries in the
 * same order, but WITHOUT moves / evolutionChain / evolvesFrom) plus the
 * small lookup files. That keeps the shared client bundle small — the
 * full ~2.8 MB pokemon.json lives only in the server-only
 * `src/lib/data-full.ts`, used by Pokédex pages, the breeding calculator
 * and the sitemap. NOTE: index entries omit moves/evolutionChain/
 * evolvesFrom at runtime — use `@/lib/data-full` when those fields are
 * needed.
 */

/**
 * Lightweight client dataset (from data/pokemon-index.json): the same
 * entries as the full dataset but WITHOUT moves / evolutionChain /
 * evolvesFrom (flavorText IS included). Client components (picker,
 * wheel, games, details modal) import this so the browser never
 * downloads the full ~3 MB file and no interaction ever waits on a live
 * API call.
 */
export const allPokemonIndex = pokemonIndexData as PokemonEntry[];

/** Tiny header-search index (from data/search-index.json). */
export const searchIndex = searchIndexData as SearchIndexEntry[];

export const pokemonBySlug: Map<string, PokemonEntry> = new Map(
  allPokemonIndex.map((p) => [p.slug, p])
);

const pokemonById: Map<number, PokemonEntry> = new Map(
  allPokemonIndex.map((p) => [p.id, p])
);

export function getPokemonBySlug(slug: string): PokemonEntry | undefined {
  return pokemonBySlug.get(slug);
}

export function getPokemonById(id: number): PokemonEntry | undefined {
  return pokemonById.get(id);
}

export const allTypes = typesData as TypeInfo[];

export const allNatures = naturesData as NatureInfo[];

export const allAbilities = abilitiesData as string[];

export const allMoves = movesData as MoveInfo[];

export const allItems = itemsData as ItemInfo[];

export const typeByName: Map<string, TypeInfo> = new Map(
  allTypes.map((t) => [t.name, t])
);

// ---------------------------------------------------------------------------
// Forms: all entries sharing the same base species
// ---------------------------------------------------------------------------

/**
 * Known form suffixes, longest first. Repeatedly stripped from the end of a
 * slug to reach the base species name, e.g. "tauros-paldea-combat-breed" ->
 * "tauros", "alcremie-vanilla-cream-strawberry-sweet" -> "alcremie",
 * "urshifu-single-strike-gmax" -> "urshifu", "pikachu-alola-cap" -> "pikachu".
 * Real species names never end in one of these (e.g. "nidoran-f",
 * "porygon-z", "ho-oh", "type-null" are untouched).
 */
const FORM_SUFFIXES = [
  "-vanilla-cream", "-ruby-cream", "-matcha-cream", "-mint-cream",
  "-lemon-cream", "-salted-cream", "-ruby-swirl", "-caramel-swirl",
  "-rainbow-swirl", "-strawberry-sweet", "-berry-sweet", "-love-sweet",
  "-star-sweet", "-clover-sweet", "-flower-sweet", "-ribbon-sweet",
  "-wellspring-mask", "-hearthflame-mask", "-cornerstone-mask",
  "-teal-mask", "-green-plumage", "-blue-plumage", "-yellow-plumage",
  "-white-plumage", "-family-of-three", "-family-of-four",
  "-three-segment", "-two-segment", "-combat-breed", "-blaze-breed",
  "-aqua-breed", "-limited-build", "-sprinting-build", "-swimming-build",
  "-gliding-build", "-low-power-mode", "-drive-mode", "-aquatic-mode",
  "-glide-mode", "-power-construct", "-red-striped", "-blue-striped", "-white-striped",
  "-single-strike", "-rapid-strike", "-red-meteor", "-orange-meteor",
  "-yellow-meteor", "-green-meteor", "-blue-meteor", "-indigo-meteor",
  "-violet-meteor", "-dawn-wings", "-dusk-mane", "-battle-bond",
  "-own-tempo", "-ice-face", "-noice-face", "-full-belly", "-douse-drive",
  "-shock-drive", "-burn-drive", "-chill-drive", "-mega-x", "-mega-y",
  "-original-cap", "-hoenn-cap", "-sinnoh-cap", "-unova-cap",
  "-kalos-cap", "-alola-cap", "-partner-cap", "-world-cap",
  "-bloodmoon", "-eternamax", "-disguised", "-low-key", "-overcast",
  "-sunshine", "-debutante", "-la-reine", "-therian", "-incarnate",
  "-resolute", "-ordinary", "-pirouette", "-altered", "-origin",
  "-confined", "-unbound", "-complete", "-10", "-50", "-standard", "-neutral",
  "-active", "-primal", "-crowned", "-gmax", "-mega", "-alola",
  "-galar", "-hisui", "-paldea", "-cosplay", "-totem", "-starter",
  "-eternal", "-shadow", "-shield", "-blade", "-aria", "-zen",
  "-plant", "-sandy", "-trash", "-heat", "-wash", "-frost", "-fan",
  "-mow", "-sunny", "-rainy", "-snowy", "-attack", "-defense",
  "-speed", "-hero", "-zero", "-ultra", "-dusk", "-midnight", "-midday", "-day",
  "-pom-pom", "-sensu", "-baile", "-pau", "-meteor", "-small",
  "-large", "-super", "-average", "-school", "-solo", "-busted",
  "-hangry", "-amped", "-noice", "-dada", "-gulping", "-gorging",
  "-curly", "-droopy", "-stretchy", "-roaming", "-chest", "-terastal",
  "-stellar", "-male", "-female", "-dandy", "-matron", "-diamond",
  "-star", "-kabuki", "-pharaoh", "-heart", "-ash", "-cap", "-sky",
  "-land", "-red", "-yellow", "-orange", "-blue", "-white", "-black",
  "-green", "-indigo", "-violet",
  "-bug", "-dark", "-dragon", "-electric", "-fairy", "-fighting",
  "-fire", "-flying", "-ghost", "-grass", "-ground", "-ice",
  "-normal", "-poison", "-psychic", "-rock", "-steel", "-water",
].sort((a, b) => b.length - a.length);

function stripFormSuffixes(slug: string): string {
  let stem = slug;
  let stripped = true;
  while (stripped) {
    stripped = false;
    for (const suffix of FORM_SUFFIXES) {
      if (stem.endsWith(suffix) && stem.length > suffix.length) {
        stem = stem.slice(0, -suffix.length);
        stripped = true;
        break;
      }
    }
  }
  return stem;
}

const defaultSlugs = allPokemonIndex
  .filter((p) => p.isDefault)
  .map((p) => p.slug)
  .sort((a, b) => b.length - a.length);

/**
 * Base species key for a slug: strip form suffixes, then resolve to the
 * longest default-form slug that is a prefix of the stem (handles cases
 * like vivillon/furfrou patterns that carry no strippable suffix). Falls
 * back to the stem itself (e.g. "indeedee", whose two forms are
 * indeedee-male / indeedee-female and neither is a plain "indeedee").
 * Exported for the Fusion Generator, which names fusions from the species
 * names (e.g. "toxtricity-low-key-gmax" -> "toxtricity").
 */
export function baseKeyOf(slug: string): string {
  const stem = stripFormSuffixes(slug);
  for (const base of defaultSlugs) {
    if (stem === base || stem.startsWith(base + "-")) return base;
  }
  return stem;
}
