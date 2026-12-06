/**
 * One-off patch: add `eggGroups: string[]` to every entry in
 * data/pokemon.json and data/pokemon-index.json.
 *
 * Fetches all species from PokéAPI (`/pokemon-species?limit=1025`, then
 * each species detail) and builds a map of species name -> egg-group
 * names (from the species response's `egg_groups` field, using PokéAPI's
 * own group slugs — e.g. Pikachu -> ["ground", "fairy"], which are the
 * Field and Fairy groups in game terms; Charizard -> ["monster",
 * "dragon"]; Ditto -> ["ditto"]; "no-eggs" is the Undiscovered group).
 * Each Pokémon entry gets the egg groups of its base species: the
 * entry's own slug is tried first (default forms carry the species name
 * itself, and a few real species names end in a word that is also a
 * form suffix — e.g. "gouging-fire" ends in "-fire"), and only if that
 * is not a species are form suffixes (-mega*, -gmax, -alola/-galar/
 * -hisui/-paldea, -cosplay, caps, etc.) stripped with the same logic
 * as `getForms` in `src/lib/data.ts` (FORM_SUFFIXES + longest-default-
 * slug prefix resolution). Entries whose base species cannot be found
 * get `[]` and are listed at the end.
 *
 * Usage:  node scripts/add-egg-groups.mjs   (run from the project root)
 *
 * This is a patch for the already-fetched data only. A future full
 * re-run of `node scripts/fetch-data.mjs` keeps the field natively —
 * fetch-data.mjs reads `egg_groups` from the species response it
 * already fetches and writes `eggGroups` on every entry (which then
 * flows into pokemon-index.json via its rest-spread derivation).
 */

import { readFileSync, writeFileSync } from "node:fs";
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
// HTTP helpers (same pattern as scripts/fetch-data.mjs)
// ---------------------------------------------------------------------------

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchJson(url) {
  const rawUrl = toRawUrl(url);
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    for (const candidate of [url, ...(rawUrl ? [rawUrl] : [])]) {
      try {
        const res = await fetch(candidate, {
          headers: {
            "User-Agent": "pokemon-picker-replica-data-pipeline",
            Accept: "application/json",
          },
          signal: AbortSignal.timeout(20000),
        });
        if (res.status === 404) throw new Error(`404 ${candidate}`);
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
        if (candidate === url) continue; // try the raw mirror first
        if (attempt === MAX_RETRIES - 1) throw err;
        await sleep(500 * 2 ** attempt);
      }
    }
    await sleep(300 * (attempt + 1));
  }
  throw new Error(`Failed after ${MAX_RETRIES} attempts: ${url}`);
}

/** https://pokeapi.co/api/v2/pokemon-species/25/ -> .../api-data/.../pokemon-species/25/index.json */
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
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  );
  return results;
}

const idFromUrl = (url) => Number(url.split("/").filter(Boolean).pop());

// ---------------------------------------------------------------------------
// Base-species resolution — mirrors src/lib/data.ts (getForms)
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

function stripFormSuffixes(slug) {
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

/** Base species key for a slug, mirroring baseKeyOf() in src/lib/data.ts. */
function baseKeyOf(slug, defaultSlugs) {
  const stem = stripFormSuffixes(slug);
  for (const base of defaultSlugs) {
    if (stem === base || stem.startsWith(base + "-")) return base;
  }
  return stem;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log("Fetching /pokemon-species list (limit=1025) ...");
  const list = await fetchJson(`${API}/pokemon-species?limit=1025`);
  const speciesList = list.results; // [{ name, url }]
  console.log(`  ${speciesList.length} species`);

  console.log("Fetching all species details ...");
  const speciesRaw = await mapPool(speciesList, async (s) =>
    fetchJson(`${API}/pokemon-species/${idFromUrl(s.url)}/`)
  );
  const eggGroupsBySpecies = new Map(); // species name -> string[]
  const speciesFailures = [];
  speciesRaw.forEach((s, i) => {
    if (!s || s.__error) {
      speciesFailures.push(
        `${speciesList[i].name}: ${s?.__error?.message || "empty"}`
      );
    } else {
      eggGroupsBySpecies.set(
        s.name,
        (s.egg_groups || []).map((g) => g.name)
      );
    }
  });
  console.log(
    `  fetched ${eggGroupsBySpecies.size}/${speciesList.length} species`
  );
  if (speciesFailures.length) {
    console.log(`  SPECIES FAILURES (${speciesFailures.length}):`);
    for (const f of speciesFailures) console.log("   - " + f);
  }

  const files = ["pokemon.json", "pokemon-index.json"];
  const unmapped = []; // { file, slug, base }
  const exactMatchOverrides = []; // slug is itself a species, stripping would have changed it
  for (const file of files) {
    const entries = JSON.parse(readFileSync(join(DATA_DIR, file), "utf8"));
    const defaultSlugs = entries
      .filter((p) => p.isDefault)
      .map((p) => p.slug)
      .sort((a, b) => b.length - a.length);
    let withGroups = 0;
    let noEggs = 0;
    for (const entry of entries) {
      // Default forms carry the species name itself as their slug, so try
      // the exact slug first: a few real species names end in a word that
      // is also a form suffix (e.g. "gouging-fire" ends in "-fire"), and
      // stripping it would point at a species that does not exist. Only
      // if the slug is not itself a species do we strip form suffixes.
      let base = entry.slug;
      let groups = eggGroupsBySpecies.get(base);
      if (!groups) {
        base = baseKeyOf(entry.slug, defaultSlugs);
        groups = eggGroupsBySpecies.get(base) ?? [];
      } else if (baseKeyOf(entry.slug, defaultSlugs) !== entry.slug) {
        exactMatchOverrides.push({ file, slug: entry.slug, base: baseKeyOf(entry.slug, defaultSlugs) });
      }
      if (!eggGroupsBySpecies.has(entry.slug) && !eggGroupsBySpecies.has(base)) {
        unmapped.push({ file, slug: entry.slug, base });
      }
      entry.eggGroups = groups;
      if (groups.length > 0) withGroups++;
      if (groups.includes("no-eggs")) noEggs++;
    }
    // Keep the original compact format (JSON.stringify with no indent).
    writeFileSync(join(DATA_DIR, file), JSON.stringify(entries));
    const ditto = entries.find((e) => e.slug === "ditto");
    console.log(
      `  ${file}: patched ${entries.length} entries, ` +
        `${withGroups} with >=1 group, ${noEggs} in "no-eggs", ` +
        `ditto eggGroups=${JSON.stringify(ditto?.eggGroups ?? null)}`
    );
  }

  if (exactMatchOverrides.length) {
    console.log(
      `  EXACT-SLUG OVERRIDES (${exactMatchOverrides.length} — slug is itself a species, stripping would have changed it):`
    );
    for (const u of exactMatchOverrides) {
      console.log(`   - ${u.file}: ${u.slug} (stripped base would be "${u.base}")`);
    }
  }

  if (unmapped.length) {
    console.log(`  UNMAPPED (${unmapped.length}):`);
    for (const u of unmapped) {
      console.log(`   - ${u.file}: ${u.slug} (base "${u.base}")`);
    }
  } else {
    console.log("  unmapped: none — every entry resolved to a species");
  }
}

main().catch((err) => {
  console.error("FATAL:", err);
  process.exit(1);
});
