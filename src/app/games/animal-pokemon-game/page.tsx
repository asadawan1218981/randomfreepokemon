import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import HowToPlaySection from "@/components/games/HowToPlaySection";
import AnimalPuzzleGame from "@/components/games/AnimalPuzzleGame";

export const metadata: Metadata = {
  title: "Animal Pokémon Game – Animal Picture Puzzle",
  description:
    "A cute animal picture is cut into 9, 16 or 36 pieces. Rebuild it in 90 seconds — a new animal every level, harder puzzles as you climb, 100 animals to meet.",
  alternates: { canonical: "/games/animal-pokemon-game" },
  openGraph: {
    title: "Animal Pokémon Game – Animal Picture Puzzle",
    description: "A cute animal picture is cut into 9, 16 or 36 pieces. Rebuild it in 90 seconds — a new animal every level, harder puzzles as you climb, 100 animals to meet.",
    type: "website",
    url: "/games/animal-pokemon-game",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/animal-pokemon-game.jpg`,
        width: 1200,
        height: 630,
        alt: "Animal Pokémon Game – Animal Picture Puzzle",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/animal-pokemon-game.jpg`,
        width: 1200,
        height: 630,
        alt: "Animal Pokémon Game – Animal Picture Puzzle",
      },
    ],
    title: "Animal Pokémon Game – Animal Picture Puzzle",
    description: "A cute animal picture is cut into 9, 16 or 36 pieces. Rebuild it in 90 seconds — a new animal every level, harder puzzles as you climb, 100 animals to meet.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do you play Animal Pokémon Game?",
    a: "A cute animal picture is shown at the top, then cut into pieces. Tap a piece in the tray to pick it up, then tap an empty board slot to place it. A piece in its right place locks in green; a wrong piece can be tapped to send it back to the tray. Finish the whole picture before the 90-second timer runs out.",
  },
  {
    q: "How do levels work?",
    a: "You start on Level 01. Every time you finish a picture before the 90 seconds run out, you move up to the next level and a brand-new animal appears for the next puzzle. Your level is saved in your browser, so you can come back later and carry on where you left off. If the timer runs out, you stay on the same level and can try again.",
  },
  {
    q: "Does the puzzle get harder?",
    a: "Yes — the puzzle grows with your level, so you never have to pick a difficulty. Levels 1–2 cut the picture into 9 pieces (3 by 3), Levels 3–4 into 16 pieces (4 by 4), and from Level 5 the picture is cut into 36 pieces (6 by 6).",
  },
  {
    q: "Do animals repeat?",
    a: "Not until you have met them all. The game walks through 100 cute animals in a shuffled order and never shows the same animal twice until the whole set has appeared — then it shuffles again for a fresh round. Pressing Shuffle or New Animal simply moves on to the next animal in the order.",
  },
  {
    q: "Why do the colors change?",
    a: "Every level gives the picture a fresh set of colors, so even an animal you have already met looks brand new. The pieces always match the target picture shown at the top, so just follow the colors you see.",
  },
  {
    q: "How do hints work?",
    a: "You get 3 hints per puzzle. Press Hint while a piece is selected and its correct slot lights up; press it with no piece selected and the game picks a random piece from the tray and shows where it belongs. Hints never place a piece for you.",
  },
  {
    q: "Is my best time and streak saved?",
    a: "Yes. Your fastest finish for Easy, Medium and Hard is saved in your own browser, and so is your win streak — how many levels you have finished in a row without running out of time. Both only disappear if you clear your browser data. No account is needed — nothing is sent to a server.",
  },
  {
    q: "What happens when the timer runs out?",
    a: "If the picture is not finished when the 90 seconds end, the round ends and the full picture is shown so you can see what you were building. Your streak resets, but your level stays the same. Press “Try Again” to reshuffle the same animal, or “New Animal” for the next one.",
  },
  {
    q: "Do I need an account to play?",
    a: "No. There is no login and no sign-up — the puzzle runs entirely in your browser, and all 100 animal pictures are stored on this site.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Games", item: `${base}/games` },
    { "@type": "ListItem", position: 3, name: "Animal Pokémon Game", item: `${base}/games/animal-pokemon-game` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Animal Pokémon Game",
      genre: "Puzzle",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Animal Pokémon Game – Animal Picture Puzzle",
      url: `${base}/games/animal-pokemon-game`,
    },
  ],
};


export default function AnimalPokemonGamePage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gameJsonLd) }}
      />

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-sky-100 via-sky-50 to-white dark:from-sky-950 dark:via-slate-900 dark:to-slate-900">
        <div className="px-6 pb-16 pt-10 sm:px-10">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Games", href: "/games" },
              { label: "Animal Pokémon Game" },
            ]}
          />
          <h1 className="mt-6 text-4xl font-extrabold lowercase tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            <span className="text-blue-600">animal</span> pokémon game
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            A mystery animal picture, cut into pieces. Put it back together
            in 90 seconds — a new animal on every level, a harder puzzle as
            you climb, and fresh colors each time!
          </p>
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 bottom-0 hidden h-56 w-56 items-center justify-center text-[10rem] leading-none md:flex"
        >
          🐾
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-8 w-full text-white dark:text-slate-900"
        >
          <path
            d="M0,32 C240,64 480,0 720,24 C960,48 1200,8 1440,32 L1440,60 L0,60 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="mt-8">
        <AnimalPuzzleGame />
      </div>

      <HowToPlaySection game="animal-pokemon" />

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Animal Pokémon Game: How to Play
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Nine, sixteen or thirty-six pieces, ninety seconds, one hundred
          animals — build the picture before the clock runs out.
        </p>
        <div className="mx-auto mt-8 max-w-3xl">
          <FaqAccordion faqs={FAQS} />
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Check out these other fun Pokémon games
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link
            href="/games/pokemon-picture-puzzle"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🧩
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon Picture Puzzle
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  A random Pokémon picture cut into pieces — rebuild it in
                  90 seconds.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎮
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon Games
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Ten free mini-games to play with the full Pokédex — no sign-up, no ads, no downloads.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
