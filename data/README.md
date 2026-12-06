# Data pipeline

Static Pokémon data for the replica, baked in at build time. The app makes
**no live API calls at runtime** — it only reads the JSON files in this
folder (see `src/lib/data.ts`).

## Source

[PokéAPI](https://pokeapi.co/api/v2) — free, no key, no auth. Sprite files are stored locally under `public/pokemon-sprites/` (see `scripts/localize-sprites.py`). Cry audio files are stored locally under `public/pokemon-cries/` (see `scripts/localize-cries.py`); the original source pattern was `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/{id}.ogg`.

## Regenerate

```bash
node scripts/fetch-data.mjs   # run from the project root
```

The script fetches with concurrency ~15 and retries with exponential
backoff (honouring `Retry-After` on 429s). If a REST request fails
persistently it falls back to the
[PokeAPI/api-data](https://github.com/PokeAPI/api-data) GitHub raw mirror
(`data/api/v2/<resource>/<id>/index.json`), which holds the same payloads.

## Egg groups

Each entry in `pokemon.json` and `pokemon-index.json` also carries `eggGroups: string[]`, the egg groups of its base species taken from the PokéAPI species response (`egg_groups`), using PokéAPI's own group slugs — `monster`, `water1`/`water2`/`water3`, `bug`, `flying`, `ground` (Field), `fairy`, `plant` (Grass), `humanshape` (Human-Like), `mineral`, `indeterminate` (Amorphous), `ditto`, `dragon`, and `no-eggs` (Undiscovered). Forms share their base species' groups (Mega, Gigantamax, regional and cosmetic forms alike), so e.g. Pikachu is `["ground", "fairy"]` and Charizard is `["monster", "dragon"]`. The field was added after the initial fetch by `node scripts/add-egg-groups.mjs`, which fetches all 1,025 species, resolves each entry to its base species with the same form-suffix stripping as `getForms` in `src/lib/data.ts` (trying the entry's own slug first, since a few real species names such as `gouging-fire` end in a word that is also a form suffix), and patches both JSON files (entries whose base species cannot be found get `[]`); `scripts/fetch-data.mjs` now writes the field natively from the species response it already fetches, so a future full re-fetch keeps it.

## Files

| File | Contents |
| --- | --- |
| `pokemon.json` | One trimmed entry per `/pokemon` result: all species Gen 1–9 (1,025) plus form entries (Mega, Gigantamax, Alolan/Galarian/Hisuian/Paldean variants, etc.). Fields: id, name/slug, types, stats + total, height/weight, abilities, generation/region, form flags (`isDefault`, `isMega`, `isGigantamax`, `isRegional`, `variant`), `isLegendary`/`isMythical`/`isBaby`, `evolutionStage`, `genderRate`, `eggGroups` (base species' egg groups, see above), category, flavor text, habitat/shape/color, base experience, sprite URLs, cry URL, deduped move names, evolution chain (slugs in order), `evolvesFrom`. |
| `pokemon-index.json` | Lightweight client dataset: the same entries as `pokemon.json` but WITHOUT `moves`, `evolutionChain`, `evolvesFrom` (`flavorText` and `eggGroups` ARE included). Imported by the picker, wheel, games and details modal so the browser never downloads the full file; all interactive features run on local data instantly. |
| `search-index.json` | Tiny index for the header search only: `[{ slug, name, types, generation }]` per entry. |
| `types.json` | The 18 types with damage relations (`doubleDamageTo`, `halfDamageTo`, `noDamageTo`, `doubleDamageFrom`, `halfDamageFrom`, `noDamageFrom`). Excludes `unknown`, `shadow`, and the 19th Tera type `stellar`. |
| `natures.json` | All 25 natures with `increasedStat` / `decreasedStat` (null for neutral natures). |
| `abilities.json` | Sorted unique ability names, collected from the Pokémon data (no extra API calls). |
| `moves.json` | All moves trimmed to `{ name, type, power, accuracy, damageClass, pp }`. |
| `items.json` | Curated list of well-known battle items (Choice Band, Life Orb, Leftovers, Focus Sash, plates, berries, Mega Stones, Z-Crystals, …), each trimmed to `{ name, effect }`. Names that 404 on the API are skipped. |
| `meta.json` | `{ fetchedAt, totalEntries, generations: [1..9], source }` — fetch-run metadata; the SEO step uses `fetchedAt` (date only) as the sitemap `lastmod` for the Pokémon pages. |
