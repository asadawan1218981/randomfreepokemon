# Random Pokémon Picker

A fan-made random Pokémon generator, team planner, and Pokédex explorer.
Generate random Pokémon with powerful filters, spin the wheel, plan a team,
play guessing games, and browse detailed pages for every Pokémon — all
running entirely in the browser, with no account, no backend, and no ads.

> **Fan project.** Pokémon images and names are property of Nintendo /
> Game Freak. This site is not affiliated with, endorsed by, or connected to
> Nintendo, Game Freak, The Pokémon Company, PokéAPI, or Pokémon Showdown.

## Features

- **Random Pokémon Picker** — generate batches of 1, 3, 6, 12, or 24 Pokémon
  (no duplicates per batch) with filters for type, generation (1–9), region,
  forms (Mega, Gigantamax, regional variants), evolution stage, gender,
  minimum base stats, natures, ability, Legendary/Mythical, and more.
  Filters sync to the URL, so any filter setup can be shared as a link.
  Per-card reroll, shiny toggle, cry playback, and a details modal with
  artwork, stats, type matchups, and a best-nature suggestion.
- **Tools** — Pokémon Wheel, Team Planner, Breeding Calculator, Fusion
  Generator, Favorite Picker, Nickname Generator, IV Calculator, Compare
  Pokémon, and Random Type Generator.
- **Games** — Pokémon Roulette, Pokémon Wordle (daily challenge + free play),
  Who's That Pokémon?, and Smash or Pass. Scores and stats are stored in
  the browser's local storage only.
- **Know Your Pokémon** — a dedicated page for every Pokémon (1,351 entries
  covering 1,025 species, including Mega, Gigantamax, and regional forms),
  with stats, type defences, abilities, evolution chains, breeding data,
  trivia, sprites, and cries. Also includes per-generation pages, a Type
  Chart, and a Nature Chart.
- **Blog** — guides and rankings, with category pages and an author page.
- **Site-wide** — instant header search, dark mode, responsive layout, and
  SEO-friendly static pages (per-page titles, descriptions, Open Graph,
  JSON-LD, `sitemap.xml`, and `robots.txt`).

## How it works

All Pokémon data is stored inside the website as static JSON files
(`data/`). It is fetched from PokéAPI once, at build time, and bundled with
the app — search, filtering, and generation never wait on a live API call.
Sprites and cries are loaded from the public PokéAPI sprite/cry repositories
by URL; no image files are downloaded into the project.

The site is statically generated with Next.js: every Pokémon page is a
real HTML page, and the homepage shell (headings, filter panel, FAQ) is
server-rendered, so search engines see real content without JavaScript.

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev      # development server at http://localhost:3000
npm run build    # production build (generates all static pages)
npm run start    # serve the production build
```

### Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL used for sitemap, robots.txt, and Open Graph tags | `http://localhost:3000` |

Set it in a `.env.local` file (or your hosting provider's environment
settings) when deploying, e.g. `NEXT_PUBLIC_SITE_URL=https://example.com`.

Before publishing, update these two placeholders with your own details:

- **Contact email** — `src/app/contact/ContactForm.tsx` (currently a
  placeholder address).
- **Author bio** — `src/app/author/team/page.tsx` (currently placeholder text).

## Refreshing the data

The bundled data was fetched from PokéAPI on 2026-11-07
(see `data/meta.json` for the exact snapshot). To re-fetch it:

```bash
node scripts/fetch-data.mjs        # full re-fetch from PokéAPI
node scripts/add-egg-groups.mjs    # re-add egg groups (included in a full re-fetch)
```

See `data/README.md` for the data format and the full file list.

## Project structure

```
src/
  app/            # App Router pages: home, tools, games, Pokédex, blog, content
  components/     # Header, Footer, picker, modal, tool and game components
  lib/            # Data access, filters, formatting, type colours, blog helpers
data/             # Static JSON baked in at build time (Pokémon, types, moves…)
scripts/          # Build-time data fetchers (PokéAPI → data/*.json)
```

## Credits

- Pokémon data: [PokéAPI](https://pokeapi.co/) (free, no key required)
- Sprites: [PokeAPI/sprites](https://github.com/PokeAPI/sprites)
- Cries: [PokeAPI/cries](https://github.com/PokeAPI/cries)
- Competitive data for the Team Planner:
  [Pokémon Showdown](https://pokemonshowdown.com/) / Smogon

## License

Code in this repository is provided as-is for personal and educational use.
Pokémon, Pokémon character names, and Pokémon images are trademarks of
Nintendo. This project is a fan work and is not affiliated with Nintendo,
Game Freak, or The Pokémon Company.
