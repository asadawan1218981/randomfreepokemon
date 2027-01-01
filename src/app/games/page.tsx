import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import GameHeader from "@/components/games/GameHeader";

export const metadata: Metadata = {
  title: "Pokémon Games | Random Pokémon Picker",
  description:
    "Play free Pokémon games in your browser — Who's That Pokémon, Wordle, Roulette, Smash or Pass, picture puzzles and five picker games. No downloads, no sign-up.",
  alternates: { canonical: "/games" },
  openGraph: {
    title: "Pokémon Games | Random Pokémon Picker",
    description: "Play free Pokémon games in your browser — Who's That Pokémon, Wordle, Roulette, Smash or Pass, picture puzzles and five picker games. No downloads, no sign-up.",
    type: "website",
    url: "/games",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/games.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Games | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/games.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Games | Random Pokémon Picker",
      },
    ],
    title: "Pokémon Games | Random Pokémon Picker",
    description: "Play free Pokémon games in your browser — Who's That Pokémon, Wordle, Roulette, Smash or Pass, picture puzzles and five picker games. No downloads, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Games", item: `${base}/games` },
  ],
};

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Pokémon Roulette", url: `${base}/games/pokemon-roulette` },
    { "@type": "ListItem", position: 2, name: "Pokémon Wordle", url: `${base}/games/pokemon-wordle` },
    { "@type": "ListItem", position: 3, name: "Who's That Pokémon?", url: `${base}/games/whos-that-pokemon` },
    { "@type": "ListItem", position: 4, name: "Smash or Pass", url: `${base}/games/smash-or-pass` },
    { "@type": "ListItem", position: 5, name: "Football Pokémon Picker", url: `${base}/games/football-pokemon-picker` },
    { "@type": "ListItem", position: 6, name: "Cricket Pokémon Picker", url: `${base}/games/cricket-pokemon-picker` },
    { "@type": "ListItem", position: 7, name: "Basketball Pokémon Picker", url: `${base}/games/basketball-pokemon-picker` },
    { "@type": "ListItem", position: 8, name: "Ice Hockey Pokémon Picker", url: `${base}/games/ice-hockey-pokemon-picker` },
    { "@type": "ListItem", position: 9, name: "School Girl Matching Game", url: `${base}/games/school-girl-game` },
    { "@type": "ListItem", position: 10, name: "Pokémon Picture Puzzle", url: `${base}/games/pokemon-picture-puzzle` },
    { "@type": "ListItem", position: 11, name: "Animal Pokémon Game", url: `${base}/games/animal-pokemon-game` },
    { "@type": "ListItem", position: 12, name: "Daily Pokémon Challenge", url: `${base}/games/daily-pokemon-challenge` },
  ],
};


const collectionJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Pokémon Games | Random Pokémon Picker",
      url: `${base}/games`,
    },
    {
      "@type": "WebPage",
      name: "Pokémon Games | Random Pokémon Picker",
      url: `${base}/games`,
    },
  ],
};


const GAMES = [
  {
    slug: "pokemon-roulette",
    title: "pokémon roulette",
    emoji: "🎰",
    description:
      "A whole Pokémon journey, decided one spin at a time: pick a region, spin for your starter, catch Pokémon, and battle 8 gyms, the Elite Four and the Champion.",
    cta: "Start your journey",
  },
  {
    slug: "pokemon-wordle",
    title: "pokémon wordle",
    emoji: "🟩",
    description:
      "Guess the mystery Pokémon in 6 tries. Every guess reveals clues about its types, generation, height, weight, and base stats. A new daily challenge every midnight.",
    cta: "Play today's puzzle",
  },
  {
    slug: "whos-that-pokemon",
    title: "who's that pokémon?",
    emoji: "❓",
    description:
      "A shadowy silhouette appears — can you name that Pokémon from four choices? Build your streak and beat your best score.",
    cta: "Start guessing",
  },
  {
    slug: "smash-or-pass",
    title: "smash or pass",
    emoji: "💥",
    description:
      "A random Pokémon appears and you decide: smash or pass? See how your votes stack up and check the community leaderboards.",
    cta: "Start voting",
  },
  {
    slug: "football-pokemon-picker",
    title: "football pokémon picker",
    emoji: "⚽",
    description:
      "180 boxes hide 351 football legends and stars as cartoon Pokémon. Find three of your target player in a row or column, then climb levels that get harder every time.",
    cta: "Start picking",
  },
  {
    slug: "cricket-pokemon-picker",
    title: "cricket pokémon picker",
    emoji: "🏏",
    description:
      "180 boxes hide 351 cricket legends and stars as cartoon Pokémon. Find three of your target player in a row or column, then climb levels that get harder every time.",
    cta: "Start picking",
  },
  {
    slug: "basketball-pokemon-picker",
    title: "basketball pokémon picker",
    emoji: "🏀",
    description:
      "180 boxes hide 351 basketball legends and stars as cartoon Pokémon. Find three of your target player in a row or column, then climb levels that get harder every time.",
    cta: "Start picking",
  },
  {
    slug: "ice-hockey-pokemon-picker",
    title: "ice hockey pokémon picker",
    emoji: "🏒",
    description:
      "180 boxes hide 351 ice hockey legends and stars as cartoon Pokémon. Find three of your target player in a row or column, then climb levels that get harder every time.",
    cta: "Start picking",
  },
  {
    slug: "school-girl-game",
    title: "school girl matching game",
    emoji: "🎀",
    description:
      "180 boxes hide 351 cute chibi school girls — school uniforms, fairies and twin-tails with crowns. Find three of your target girl in a row or column, then climb levels that get harder every time.",
    cta: "Start picking",
  },
  {
    slug: "pokemon-picture-puzzle",
    title: "pokémon picture puzzle",
    emoji: "🧩",
    description:
      "A random Pokémon picture is cut into 9, 16 or 36 pieces. Tap the pieces back into place and rebuild the picture before the 90-second timer runs out — with hints, a preview and sounds.",
    cta: "Start puzzling",
  },
  {
    slug: "animal-pokemon-game",
    title: "animal pokémon game",
    emoji: "🐾",
    description:
      "A cute animal picture is cut into pieces. Rebuild it in 90 seconds — a brand-new animal on every level, a harder puzzle as you climb, fresh colors each level, and 100 animals to meet.",
    cta: "Meet the animals",
  },
  {
    slug: "daily-pokemon-challenge",
    title: "daily pokémon challenge",
    emoji: "🔥",
    description:
      "Five questions, one streak, a brand-new challenge every day. Pick the Pokémon that fits each condition, answer fast for bonus points, and keep your flame alive.",
    cta: "Play today's challenge",
  },
];

export default function GamesPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <GameHeader
        title="pokémon games"
        description="Twelve free mini-games to play with the full Pokédex — no sign-up, no ads, no downloads. Everything runs instantly on your device."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Games" }]}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        {GAMES.map((game) => (
          <article
            key={game.slug}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="text-4xl" aria-hidden="true">
              {game.emoji}
            </span>
            <h2 className="mt-4 text-xl font-bold lowercase text-slate-900 dark:text-white">
              {game.title}
            </h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {game.description}
            </p>
            <Link
              href={`/games/${game.slug}`}
              className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-red-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
            >
              {game.cta} →
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
