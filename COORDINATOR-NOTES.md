# Coordinator notes — extra SEO findings (2026-11-07, second live check)

These are quality details folded into the build. Scope is unchanged apart from
the extra pages listed below. This file is for the build agents, not the user.

## Homepage SEO (picker agent)
- Server-render the homepage shell: headings, filter panel, FAQ text must be
  real HTML in the initial response so Google sees text without JS.
- Interactive picking stays client-side ("Generate" etc.).
- Filter state lives in the URL (query params) AND the page must emit a
  canonical tag pointing to the plain homepage (`/`), so filter combinations
  do not create duplicate indexable pages.

## Sitemap (SEO agent)
- Use REAL per-page lastmod values. Do NOT stamp ~1,000 pages with one
  identical build timestamp (that is what the original does — no freshness
  signal, looks fake).
- Blog posts: their real publish dates.
- Pokémon pages: the date the data was baked (`data/meta.json` -> fetchedAt,
  date only, YYYY-MM-DD). Tools/games/content pages: the build date, or omit
  lastmod where no real date exists. Never invent a per-page update date.

## Ads / analytics
- NO ads anywhere (the original runs AdSense — the replica skips ads entirely).
- NO analytics by default. Analytics is optional and only if the user later
  asks for it. Do not add any tracking scripts.

## Extra pages confirmed on the original (add to scope)
- Random Type Generator tool — new tool at `/tools/random-type-generator`
  (randomly picks one of the 18 types; include a small detail like type
  strengths/weaknesses if cheap).
- Favorites tool — this is the "Favorite Picker" already in scope; no new work.
- Know Your Pokémon index page — `/know-your-pokemon` listing all Pokémon
  (search + generation filter is enough).
- Per-generation pages — `/know-your-pokemon/generation/[n]` (n = 1–9),
  each listing that generation's Pokémon with links to their detail pages.
- Blog author page — `/author/team` (generic team page with placeholder bio
  for the owner to replace; the original's author name is NOT copied).

## Stack honesty
- The original's framework was never proven (no markers observable). Do NOT
  claim the replica copies its stack. Ours is Next.js (App Router) + React +
  TypeScript + Tailwind, as briefed. README must describe our own stack only.

## Local data / performance — NO live API calls at runtime (user requirement)
- ALL data is baked into the app as static JSON at build time. No user action
  (search, filter, generate, spin, play) ever waits on a live API call.
- Two datasets:
  - `data/pokemon.json` (FULL entries) — server components ONLY: Pokédex
    pages, sitemap, and anything rendered on the server. Never imported by
    client components (it is ~2-3 MB).
  - `data/pokemon-index.json` (LIGHTWEIGHT: every PokemonEntry field EXCEPT
    moves, evolutionChain, evolvesFrom — flavorText IS included for the
    details modal) — the client-side dataset. Picker, Wheel, games, and the
    details modal import this. Filters and generation run on it instantly,
    fully offline.
  - `data/search-index.json` — tiny `[{slug, name, types, generation}]` for
    the header search only, so the header does not drag the whole index into
    every page's bundle.
- Header search: client-side over search-index.json, debounced input
  (~150-200ms), results instantly, no network. Search matches names and types.
- Picker filters: instant on the local index, no fetch, no reload.
- No route handler / API route is needed for data (the modal reads the index;
  full detail lives on server-rendered Pokédex pages). If an agent thinks it
  needs a live fetch, it is wrong — ask the coordinator instead.
- No time pressure from the user ("jitna time lena hai le lo") — quality
  first. Take the time the build needs; do not cut corners to be fast.

## Canonical / site URL
- Canonical + sitemap base URL come from `NEXT_PUBLIC_SITE_URL` (documented in
  README). Default to `http://localhost:3000` for local dev; do NOT use the
  original site's domain anywhere as our own URL.
