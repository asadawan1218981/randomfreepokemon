/**
 * Data pipeline for the randompokemonpicker.com replica.
 *
 * Fetches Pokémon data from PokéAPI (https://pokeapi.co/api/v2 — free, no key,
 * no auth) at BUILD time and bakes it into trimmed static JSON files under
 * data/. No live API calls happen at runtime; the app only reads data/*.json.
 *
 * Usage:  node scripts/fetch-data.mjs        (run from the project root)
 *
 * If the REST API proves too slow/unreliable, individual resource fetches
 * fall back to the PokeAPI/api-data GitHub repo raw files, which mirror the
 * same data at:
 *   https://raw.githubusercontent.com/PokeAPI/api-data/master/data/api/v2/<resource>/<id>/index.json
 *
 * Output files:
 *   data/pokemon.json  — one trimmed entry per /pokemon result (all species
 *                         Gen 1-9 plus form entries: Mega, Gigantamax,
 *                         Alolan/Galarian/Hisuian/Paldean variants, ...)
 *   data/pokemon-index.json — lightweight client dataset: same entries but
 *                         WITHOUT moves / evolutionChain / evolvesFrom
 *                         (flavorText IS included). Imported by the picker,
 *                         wheel, games and modal so no ~3 MB file ships to
 *                         the browser; all interactive features run on local
 *                         data instantly, never on a live API call.
 *   data/search-index.json — tiny index for the header search only:
 *                         [{ slug, name, types, generation }] per entry.
 *   data/types.json    — the 18 types with damage relations
 *   data/natures.json  — all 25 natures
 *   data/abilities.json— sorted unique ability names (from the Pokémon data)
 *   data/moves.json    — all moves trimmed to { name, type, power, accuracy,
 *                         damageClass, pp }
 *   data/items.json    — curated battle items trimmed to { name, effect }
 *   data/meta.json     — { fetchedAt, totalEntries, generations [1..9],
 *                         source } — used by the SEO step as the sitemap
 *                         lastmod (date only) for the Pokémon pages.
 *
 * No image files are downloaded — sprite URLs are stored as strings only.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = join(ROOT, "data");

const API = "https://pokeapi.co/api/v2";
const RAW =
  "https://raw.githubusercontent.com/PokeAPI/api-data/master/data/api/v2";

const CONCURRENCY = 15;
const MAX_RETRIES = 5;

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Fetch JSON from a PokéAPI REST URL with retries + exponential backoff.
 * - 404 -> returns null (used for the curated item list, where a name may
 *   not exist).
 * - 429 -> honours Retry-After, then retries.
 * - After REST retries are exhausted, falls back once per attempt to the
 *   api-data GitHub raw mirror (same payload shape) for numeric-id URLs.
 */
async function fetchJson(url, { allow404 = false } = {}) {
  const rawUrl = toRawUrl(url);
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    for (const candidate of [url, ...(rawUrl ? [rawUrl] : [])]) {
      try {
        const res = await fetch(candidate, {
          headers: {
            "User-Agent": "pokemon-picker-replica-data-pipeline",
            Accept: "application/json",
          },
          // No default timeout in fetch: a stalled connection would hang a
          // pool worker forever (observed once on the items step).
          signal: AbortSignal.timeout(20000),
        });
        if (res.status === 404) {
          if (allow404) return null;
          throw new Error(`404 ${candidate}`);
        }
        if (res.status === 429) {
          const wait =
            Number(res.headers.get("retry-after") || 0) * 1000 ||
            2000 * (attempt + 1);
          console.warn(`  429 on ${candidate}, waiting ${wait}ms`);
          await sleep(wait);
          break; // retry both candidates next attempt
        }
        if (!res.ok) throw new Error(`HTTP ${res.status} ${candidate}`);
        return await res.json();
      } catch (err) {
        if (candidate === url) {
          // Try the raw mirror before giving up on this attempt.
          continue;
        }
        if (attempt === MAX_RETRIES - 1) throw err;
        await sleep(500 * 2 ** attempt);
      }
    }
    await sleep(300 * (attempt + 1));
  }
  throw new Error(`Failed after ${MAX_RETRIES} attempts: ${url}`);
}

/** https://pokeapi.co/api/v2/pokemon/25/ -> .../api-data/.../pokemon/25/index.json */
function toRawUrl(url) {
  const m = url.match(/^https:\/\/pokeapi\.co\/api\/v2\/([a-z-]+)\/(\d+)\/?$/);
  if (!m) return null;
  return `${RAW}/${m[1]}/${m[2]}/index.json`;
}

/** Run fn over items with at most `limit` concurrent promises. */
async function mapPool(items, fn, limit = CONCURRENCY) {
  const results = new Array(items.length);
  let next = 0;
  let done = 0;
  async function worker() {
    while (next < items.length) {
      const i = next++;
      try {
        results[i] = await fn(items[i], i);
      } catch (err) {
        results[i] = { __error: err };
      }
      done++;
      if (done % 100 === 0) console.log(`  ... ${done}/${items.length}`);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function fetchList(resource) {
  const data = await fetchJson(`${API}/${resource}?limit=100000`);
  return data.results; // [{ name, url }]
}

const idFromUrl = (url) => Number(url.split("/").filter(Boolean).pop());

// ---------------------------------------------------------------------------
// Small transforms
// ---------------------------------------------------------------------------

const GEN_ROMAN = {
  "generation-i": 1,
  "generation-ii": 2,
  "generation-iii": 3,
  "generation-iv": 4,
  "generation-v": 5,
  "generation-vi": 6,
  "generation-vii": 7,
  "generation-viii": 8,
  "generation-ix": 9,
};
const REGION_BY_GEN = {
  1: "Kanto",
  2: "Johto",
  3: "Hoenn",
  4: "Sinnoh",
  5: "Unova",
  6: "Kalos",
  7: "Alola",
  8: "Galar",
  9: "Paldea",
};

// Newest version groups first — used to pick the freshest English flavor text.
const VERSION_PRIORITY = [
  "scarlet-violet",
  "legends-arceus",
  "sword-shield",
  "ultra-sun",
  "ultra-moon",
  "sun-moon",
  "x-y",
  "omega-ruby",
  "alpha-sapphire",
  "black-2",
  "white-2",
  "black",
  "white",
  "heartgold",
  "soulsilver",
  "platinum",
  "diamond",
  "pearl",
  "emerald",
  "firered",
  "leafgreen",
  "ruby",
  "sapphire",
  "crystal",
  "gold",
  "silver",
  "yellow",
  "red",
  "blue",
];

const cleanText = (s) => (s || "").replace(/\s+/g, " ").trim();

function flavorText(species) {
  const en = (species.flavor_text_entries || []).filter(
    (e) => e.language?.name === "en"
  );
  if (!en.length) return "";
  for (const vg of VERSION_PRIORITY) {
    const hit = en.find((e) => e.version_group?.name === vg);
    if (hit) return cleanText(hit.flavor_text);
  }
  return cleanText(en[en.length - 1].flavor_text);
}

function categoryOf(species) {
  const g = (species.genera || []).find((x) => x.language?.name === "en");
  return g ? g.genus : "";
}

function variantOf(name) {
  if (name.includes("-alola")) return "alolan";
  if (name.includes("-galar")) return "galarian";
  if (name.includes("-hisui")) return "hisuian";
  if (name.includes("-paldea")) return "paldean";
  return null;
}

/** Flatten an evolution chain node (DFS pre-order) to species names. */
function flattenChain(node, out = []) {
  out.push(node.species.name);
  for (const child of node.evolves_to || []) flattenChain(child, out);
  return out;
}

/** Depth of each species name in the chain tree (root = stage 0). */
function chainDepths(node, depth = 0, map = new Map()) {
  map.set(node.species.name, depth);
  for (const child of node.evolves_to || []) chainDepths(child, depth + 1, map);
  return map;
}

// ---------------------------------------------------------------------------
// Curated battle-item list (~200 well-known held items; 404s are skipped)
// ---------------------------------------------------------------------------

const ITEM_NAMES = [
  // Staple held items
  "choice-band", "choice-specs", "choice-scarf", "assault-vest", "life-orb",
  "leftovers", "black-sludge", "focus-sash", "focus-band", "rocky-helmet",
  "expert-belt", "muscle-band", "wise-glasses", "scope-lens", "razor-claw",
  "razor-fang", "kings-rock", "bright-powder", "lax-incense", "quick-claw",
  "wide-lens", "zoom-lens", "metronome", "shell-bell", "big-root",
  "toxic-orb", "flame-orb", "sticky-barb", "iron-ball", "lagging-tail",
  "full-incense", "ring-target", "eject-button", "red-card", "shed-shell",
  "air-balloon", "weakness-policy", "adrenaline-orb", "terrain-extender",
  "protective-pads", "heavy-duty-boots", "throat-spray", "blunder-policy",
  "room-service", "eject-pack", "loaded-dice", "covert-cloak", "clear-amulet",
  "mirror-herb", "punching-glove", "booster-energy", "ability-shield",
  "auspicious-armor", "malicious-armor", "galarica-cuff", "galarica-wreath",
  "scroll-of-darkness", "scroll-of-waters", "eviolite", "lucky-egg",
  "amulet-coin", "smoke-ball", "soothe-bell", "destiny-knot", "everstone",
  "power-herb", "mental-herb", "white-herb", "safety-goggles",
  "utility-umbrella", "damp-rock", "heat-rock", "smooth-rock", "icy-rock",
  "light-clay", "binding-band", "grip-claw", "lucky-punch", "stick",
  "thick-club", "light-ball", "deep-sea-tooth", "deep-sea-scale", "soul-dew",
  "adamant-orb", "lustrous-orb", "griseous-orb", "red-orb", "blue-orb",
  "dna-splicers", "prison-bottle", "reveal-glass", "rusted-sword",
  "rusted-shield", "grassy-seed", "electric-seed", "psychic-seed",
  "misty-seed",
  // Plates (Arceus)
  "flame-plate", "splash-plate", "zap-plate", "meadow-plate", "icicle-plate",
  "fist-plate", "toxic-plate", "earth-plate", "sky-plate", "mind-plate",
  "insect-plate", "stone-plate", "spooky-plate", "draco-plate", "dread-plate",
  "iron-plate", "pixie-plate",
  // Type-boosting items
  "silk-scarf", "charcoal", "mystic-water", "magnet", "miracle-seed",
  "sharp-beak", "poison-barb", "soft-sand", "hard-stone", "silver-powder",
  "spell-tag", "twisted-spoon", "black-belt", "black-glasses",
  "never-melt-ice", "dragon-fang", "metal-coat",
  // Incenses
  "odd-incense", "rock-incense", "rose-incense", "sea-incense", "wave-incense",
  "luck-incense", "pure-incense",
  // Evolution stones
  "fire-stone", "water-stone", "thunder-stone", "leaf-stone", "moon-stone",
  "sun-stone", "shiny-stone", "dusk-stone", "dawn-stone", "oval-stone",
  "ice-stone",
  // Berries
  "sitrus-berry", "lum-berry", "oran-berry", "figy-berry", "wiki-berry",
  "mago-berry", "aguav-berry", "iapapa-berry", "chesto-berry", "pecha-berry",
  "rawst-berry", "aspear-berry", "leppa-berry", "persim-berry", "cheri-berry",
  "occa-berry", "passho-berry", "wacan-berry", "rindo-berry", "yache-berry",
  "chople-berry", "kebia-berry", "shuca-berry", "coba-berry", "payapa-berry",
  "tanga-berry", "charti-berry", "kasib-berry", "haban-berry", "colbur-berry",
  // Mega stones (popular subset)
  "venusaurite", "charizardite-x", "charizardite-y", "blastoisinite",
  "alakazite", "gengarite", "kangaskhanite", "gyaradosite", "tyranitarite",
  "garchompite", "lucarionite", "mewtwonite-y",
  // Z-crystals (subset)
  "normalium-z", "firium-z", "waterium-z", "electrium-z", "pikanium-z",
  "snorlium-z", "mewnium-z", "ultranecrozium-z",
];

// ---------------------------------------------------------------------------
// Main pipeline
// ---------------------------------------------------------------------------

async function main() {
  mkdirSync(DATA_DIR, { recursive: true });
  const started = Date.now();
  const failures = [];

  // --- 1. Pokémon + species ---------------------------------------------
  console.log("Fetching /pokemon list ...");
  const pokemonList = await fetchList("pokemon");
  console.log(`  ${pokemonList.length} pokemon entries`);

  console.log("Fetching all /pokemon details ...");
  const pokemonRaw = await mapPool(pokemonList, async (p) => {
    const data = await fetchJson(`${API}/pokemon/${idFromUrl(p.url)}/`);
    if (!data) return null;
    return data;
  });
  const pokemonOk = pokemonRaw.filter(Boolean);
  pokemonRaw.forEach((r, i) => {
    if (!r || r.__error)
      failures.push(`pokemon/${pokemonList[i].name}: ${r?.__error?.message || "empty"}`);
  });
  console.log(`  fetched ${pokemonOk.length}/${pokemonList.length}`);

  // Unique species (many forms share one species).
  const speciesUrls = new Map(); // species name -> url
  for (const p of pokemonOk) {
    if (p.species?.name && p.species?.url) speciesUrls.set(p.species.name, p.species.url);
  }
  console.log(`Fetching ${speciesUrls.size} species ...`);
  const speciesList = [...speciesUrls.entries()];
  const speciesRaw = await mapPool(speciesList, async ([, url]) => fetchJson(url));
  const speciesByName = new Map();
  speciesRaw.forEach((s, i) => {
    if (!s || s.__error) {
      failures.push(`pokemon-species/${speciesList[i][0]}: ${s?.__error?.message || "empty"}`);
    } else {
      speciesByName.set(s.name, s);
    }
  });
  console.log(`  fetched ${speciesByName.size}/${speciesList.length} species`);

  // --- 2. Evolution chains ------------------------------------------------
  const chainUrls = new Map(); // chain id -> url
  for (const s of speciesByName.values()) {
    if (s.evolution_chain?.url) chainUrls.set(idFromUrl(s.evolution_chain.url), s.evolution_chain.url);
  }
  console.log(`Fetching ${chainUrls.size} evolution chains ...`);
  const chainList = [...chainUrls.entries()];
  const chainRaw = await mapPool(chainList, async ([, url]) => fetchJson(url));
  const chainById = new Map();
  chainRaw.forEach((c, i) => {
    if (!c || c.__error) {
      failures.push(`evolution-chain/${chainList[i][0]}: ${c?.__error?.message || "empty"}`);
    } else {
      chainById.set(chainList[i][0], c);
    }
  });
  console.log(`  fetched ${chainById.size}/${chainList.length} chains`);

  // Per-species: flattened chain (slugs in order) + evolution stage.
  const chainInfoBySpecies = new Map(); // species name -> { chain, stage }
  for (const s of speciesByName.values()) {
    const chainId = s.evolution_chain?.url ? idFromUrl(s.evolution_chain.url) : null;
    const chain = chainId ? chainById.get(chainId) : null;
    if (!chain) {
      chainInfoBySpecies.set(s.name, { chain: [s.name], stage: 0 });
      continue;
    }
    chainInfoBySpecies.set(s.name, {
      chain: flattenChain(chain.chain),
      stage: chainDepths(chain.chain).get(s.name) ?? 0,
    });
  }

  // --- 3. Build PokemonEntry objects --------------------------------------
  const statOf = (p, key) =>
    p.stats.find((s) => s.stat.name === key)?.base_stat ?? 0;

  const entries = pokemonOk
    .map((p) => {
      const species = speciesByName.get(p.species?.name);
      if (!species) {
        failures.push(`pokemon/${p.name}: species ${p.species?.name} missing`);
        return null;
      }
      const gen = GEN_ROMAN[species.generation?.name] ?? 0;
      const info = chainInfoBySpecies.get(species.name) || {
        chain: [species.name],
        stage: 0,
      };
      const stats = {
        hp: statOf(p, "hp"),
        attack: statOf(p, "attack"),
        defense: statOf(p, "defense"),
        specialAttack: statOf(p, "special-attack"),
        specialDefense: statOf(p, "special-defense"),
        speed: statOf(p, "speed"),
      };
      const variant = variantOf(p.name);
      return {
        id: p.id,
        name: p.name,
        slug: p.name,
        types: p.types.map((t) => t.type.name),
        stats,
        total: Object.values(stats).reduce((a, b) => a + b, 0),
        height: p.height,
        weight: p.weight,
        abilities: p.abilities.map((a) => ({
          name: a.ability.name,
          isHidden: a.is_hidden,
        })),
        generation: gen,
        region: REGION_BY_GEN[gen] || "Unknown",
        isDefault: p.is_default,
        isMega: p.name.includes("-mega"),
        isGigantamax: p.name.includes("-gmax"),
        isRegional: variant !== null,
        variant,
        isLegendary: species.is_legendary,
        isMythical: species.is_mythical,
        isBaby: species.is_baby,
        evolutionStage: info.stage,
        genderRate: species.gender_rate,
        // Egg groups of the base species, using PokéAPI's own group slugs
        // (e.g. "ground" = Field, "plant" = Grass, "humanshape" =
        // Human-Like, "indeterminate" = Amorphous, "no-eggs" = Undiscovered).
        // Forms share their base species' groups, so this is read from the
        // species response (already fetched) rather than the form entry.
        eggGroups: (species.egg_groups || []).map((g) => g.name),
        category: categoryOf(species),
        flavorText: flavorText(species),
        habitat: species.habitat?.name ?? null,
        shape: species.shape?.name ?? null,
        color: species.color?.name ?? null,
        baseExperience: p.base_experience ?? 0,
        sprites: {
          official:
            p.sprites?.other?.["official-artwork"]?.front_default ?? null,
          front: p.sprites?.front_default ?? null,
          frontShiny: p.sprites?.front_shiny ?? null,
          animated:
            p.sprites?.versions?.["generation-v"]?.["black-white"]?.animated
              ?.front_default ?? null,
          dreamWorld: p.sprites?.other?.dream_world?.front_default ?? null,
        },
        cryUrl: `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${p.id}.ogg`,
        moves: [...new Set(p.moves.map((m) => m.move.name))],
        evolutionChain: info.chain,
        evolvesFrom: species.evolves_from_species?.name ?? null,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.id - b.id);

  // --- 4. Types ------------------------------------------------------------
  console.log("Fetching types ...");
  const typeList = (await fetchList("type")).filter(
    // "unknown" and "shadow" are not real types; "stellar" is the 19th
    // Tera type from the Gen 9 DLC, not one of the 18 main types.
    (t) => t.name !== "unknown" && t.name !== "shadow" && t.name !== "stellar"
  );
  const typeRaw = await mapPool(typeList, (t) =>
    fetchJson(`${API}/type/${idFromUrl(t.url)}/`)
  );
  const types = typeRaw
    .filter((t) => t && !t.__error)
    .map((t) => {
      const rel = (key) => t.damage_relations[key].map((x) => x.name);
      return {
        name: t.name,
        doubleDamageTo: rel("double_damage_to"),
        halfDamageTo: rel("half_damage_to"),
        noDamageTo: rel("no_damage_to"),
        doubleDamageFrom: rel("double_damage_from"),
        halfDamageFrom: rel("half_damage_from"),
        noDamageFrom: rel("no_damage_from"),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  typeRaw.forEach((t, i) => {
    if (!t || t.__error)
      failures.push(`type/${typeList[i].name}: ${t?.__error?.message || "empty"}`);
  });

  // --- 5. Natures ----------------------------------------------------------
  console.log("Fetching natures ...");
  const natureList = await fetchList("nature");
  const natureRaw = await mapPool(natureList, (n) =>
    fetchJson(`${API}/nature/${idFromUrl(n.url)}/`)
  );
  const natures = natureRaw
    .filter((n) => n && !n.__error)
    .map((n) => ({
      name: n.name,
      increasedStat: n.increased_stat?.name ?? null,
      decreasedStat: n.decreased_stat?.name ?? null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  natureRaw.forEach((n, i) => {
    if (!n || n.__error)
      failures.push(`nature/${natureList[i].name}: ${n?.__error?.message || "empty"}`);
  });

  // --- 6. Moves ------------------------------------------------------------
  console.log("Fetching moves ...");
  const moveList = await fetchList("move");
  const moveRaw = await mapPool(moveList, (m) =>
    fetchJson(`${API}/move/${idFromUrl(m.url)}/`)
  );
  const moves = moveRaw
    .filter((m) => m && !m.__error)
    .map((m) => ({
      name: m.name,
      type: m.type?.name ?? "normal",
      power: m.power ?? null,
      accuracy: m.accuracy ?? null,
      damageClass: m.damage_class?.name ?? "status",
      pp: m.pp ?? 0,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  moveRaw.forEach((m, i) => {
    if (!m || m.__error)
      failures.push(`move/${moveList[i].name}: ${m?.__error?.message || "empty"}`);
  });
  console.log(`  fetched ${moves.length}/${moveList.length} moves`);

  // --- 7. Items ------------------------------------------------------------
  console.log("Fetching curated items ...");
  const itemList = await fetchList("item");
  const itemIdByName = new Map(itemList.map((i) => [i.name, idFromUrl(i.url)]));
  // Z-Crystals exist in the API only as "--held" / "--bag" variants; fetch
  // the held one but store the clean name.
  const ITEM_API_ALIASES = {
    "normalium-z": "normalium-z--held",
    "firium-z": "firium-z--held",
    "waterium-z": "waterium-z--held",
    "electrium-z": "electrium-z--held",
    "pikanium-z": "pikanium-z--held",
    "snorlium-z": "snorlium-z--held",
    "mewnium-z": "mewnium-z--held",
    "ultranecrozium-z": "ultranecrozium-z--held",
  };
  const itemRaw = await mapPool(ITEM_NAMES, async (name) => {
    const apiName = ITEM_API_ALIASES[name] || name;
    const id = itemIdByName.get(apiName);
    if (!id) return null; // unknown name -> skip, no request
    return fetchJson(`${API}/item/${id}/`, { allow404: true });
  });
  const items = [];
  const skippedItems = [];
  itemRaw.forEach((it, i) => {
    const name = ITEM_NAMES[i];
    if (!it || it.__error) {
      skippedItems.push(name);
      return;
    }
    const enEffect = (it.effect_entries || []).find(
      (e) => e.language?.name === "en"
    );
    const enFlavor = (it.flavor_text_entries || []).find(
      (e) => e.language?.name === "en"
    );
    items.push({
      name, // curated (clean) name, not the raw API name (see aliases above)
      effect: cleanText(
        enEffect?.short_effect || enEffect?.effect || enFlavor?.text || ""
      ),
    });
  });
  items.sort((a, b) => a.name.localeCompare(b.name));
  console.log(`  fetched ${items.length}/${ITEM_NAMES.length} items (skipped: ${skippedItems.join(", ") || "none"})`);

  // --- 8. Abilities (from the Pokémon data, no extra calls) ---------------
  const abilities = [
    ...new Set(entries.flatMap((e) => e.abilities.map((a) => a.name))),
  ].sort();

  // --- 9. Write files ------------------------------------------------------
  const write = (file, data) =>
    writeFileSync(join(DATA_DIR, file), JSON.stringify(data));
  write("pokemon.json", entries);
  write("types.json", types);
  write("natures.json", natures);
  write("abilities.json", abilities);
  write("moves.json", moves);
  write("items.json", items);
  // Lightweight client datasets, derived from the full entries so they can
  // never drift: the index drops the three heaviest per-entry fields
  // (moves, evolutionChain, evolvesFrom) while keeping flavorText for the
  // details modal and eggGroups for the breeding/egg-group filter; the search index is just what the header search needs.
  const indexEntries = entries.map(
    ({ moves: _moves, evolutionChain: _chain, evolvesFrom: _from, ...rest }) =>
      rest
  );
  write("pokemon-index.json", indexEntries);
  write(
    "search-index.json",
    entries.map((e) => ({
      slug: e.slug,
      name: e.name,
      types: e.types,
      generation: e.generation,
    }))
  );
  // Sitemap metadata (SEO step uses fetchedAt, date only, as the lastmod
  // for the Pokémon pages).
  write("meta.json", {
    fetchedAt: new Date().toISOString(),
    totalEntries: entries.length,
    generations: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    source: "https://pokeapi.co/api/v2",
  });

  const mins = ((Date.now() - started) / 60000).toFixed(1);
  console.log("\nDone in " + mins + " min.");
  console.log(`  pokemon: ${entries.length} entries`);
  console.log(`  types: ${types.length}, natures: ${natures.length}, abilities: ${abilities.length}, moves: ${moves.length}, items: ${items.length}`);
  console.log(`  mega: ${entries.filter((e) => e.isMega).length}, gigantamax: ${entries.filter((e) => e.isGigantamax).length}, regional: ${entries.filter((e) => e.isRegional).length}, legendary: ${entries.filter((e) => e.isLegendary).length}, mythical: ${entries.filter((e) => e.isMythical).length}, baby: ${entries.filter((e) => e.isBaby).length}`);
  if (failures.length) {
    console.log(`  FAILURES (${failures.length}):`);
    for (const f of failures) console.log("   - " + f);
  } else {
    console.log("  failures: none");
  }
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
