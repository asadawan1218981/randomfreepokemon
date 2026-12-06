import { Suspense } from "react";
import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import GameHeader from "@/components/games/GameHeader";
import WordleGame from "@/components/games/WordleGame";
import FaqAccordion from "@/components/FaqAccordion";

export const metadata: Metadata = {
  title: "Pokémon Wordle | Daily Pokémon Guessing Game",
  description:
    "Guess the mystery Pokémon in 8 tries with clues on type, generation, evolution, colour, height, weight and stats. A new daily puzzle, plus unlimited free play.",
  alternates: { canonical: "/games/pokemon-wordle" },
  openGraph: {
    title: "Pokémon Wordle | Daily Pokémon Guessing Game",
    description: "Guess the mystery Pokémon in 8 tries with clues on type, generation, evolution, colour, height, weight and stats. A new daily puzzle, plus unlimited free play.",
    type: "website",
    url: "/games/pokemon-wordle",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-wordle.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Wordle | Daily Pokémon Guessing Game",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-wordle.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Wordle | Daily Pokémon Guessing Game",
      },
    ],
    title: "Pokémon Wordle | Daily Pokémon Guessing Game",
    description: "Guess the mystery Pokémon in 8 tries with clues on type, generation, evolution, colour, height, weight and stats. A new daily puzzle, plus unlimited free play.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQ = [
  {
    q: "How do you play Pokémon Wordle?",
    a: "Type a Pokémon's name into the search box and pick it from the list to make a guess — you never have to spell it exactly. You get 8 guesses to find the mystery Pokémon. Each guess fills a row of the grid and shows how close you are on eight clues: Type 1, Type 2, Generation, Evolution stage, Colour, Height, Weight and stat Total.",
  },
  {
    q: "What do the colors and marks mean?",
    a: "A green cell with a ✓ is an exact match. An amber cell with a ≈ is close: the guessed type sits in the answer's other slot, or the height, weight or total is within 10% of the answer's. A × means no match — that type isn't in the answer at all. On number clues, ↑ means the answer is higher than your guess and ↓ means it is lower. Colour-blind mode swaps the green and amber for blue and orange, and every cell keeps its mark, so the game works without colour alone.",
  },
  {
    q: "What is the evolution stage?",
    a: "Stage 1 is a Pokémon that has not evolved from anything, stage 2 has evolved once, and stage 3 has evolved twice. A Pokémon that never evolves is stage 1, and a final evolution like Charizard or Venusaur is stage 3.",
  },
  {
    q: "When does the Daily Challenge change?",
    a: "At local midnight. Everyone playing that day gets the same mystery Pokémon, and the next one arrives the following day. Your guesses for today are saved in your browser, so you can leave and come back to finish them.",
  },
  {
    q: "Can I play more than once a day?",
    a: "The Daily Challenge is one puzzle per day, but Free Play is unlimited. Switch to the Free Play tab for a fresh random Pokémon as often as you like — free games never affect your daily stats or streak.",
  },
  {
    q: "Which Pokémon can be the answer?",
    a: "Any of the 1,025 default-form species from generations 1 to 9. Special forms such as Mega evolutions and Gigantamax forms are never the answer, though you can still guess them — their clues are compared the same way.",
  },
  {
    q: "Is there a hint, and can I give up?",
    a: "Yes to both. After your fourth guess a hint unlocks in the sidebar: it tells you the mystery Pokémon's first type and generation. The Give Up button appears after three guesses — giving up ends the game, reveals the answer and counts as a loss, so your streak resets.",
  },
  {
    q: "How do streaks and stats work?",
    a: "Win a daily puzzle to grow your streak by one day; lose a daily puzzle, give up, or miss a day and it goes back to zero. The Stats tab shows games played, wins, win rate, your current and best streaks, and how many guesses your wins took. Everything is saved in your browser only — nothing is sent to a server — and you can reset it any time.",
  },
  {
    q: "How do I share my result or challenge a friend?",
    a: "After a daily game, press Share result to copy a grid of coloured squares showing how your guesses went, plus a link to the same daily puzzle. Anyone opening that link gets the same mystery Pokémon, so you can compare how many guesses it took each of you. Challenge a friend copies just the link.",
  },
];

/**
 * Reads the optional `?date=` challenge param. Kept in its own async
 * component inside <Suspense>: awaiting searchParams at the top of the
 * page would block prerendering under cacheComponents.
 */
async function WordleGameWithChallenge({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const params = await searchParams;
  const dateParam = typeof params.date === "string" ? params.date : undefined;
  return <WordleGame challengeDate={dateParam} />;
}

export default function WordlePage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Games", item: `${base}/games` },
    { "@type": "ListItem", position: 3, name: "Pokémon Wordle", item: `${base}/games/pokemon-wordle` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Pokémon Wordle",
      genre: "Puzzle",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokémon Wordle | Daily Pokémon Guessing Game",
      url: `${base}/games/pokemon-wordle`,
    },
  ],
};

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <GameHeader
        title="pokémon wordle"
        description="Guess the mystery Pokémon in 8 tries — a new daily Pokémon for everyone each day, plus unlimited free play whenever you want more."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Games", href: "/games" },
          { label: "Pokémon Wordle" },
        ]}
      />

      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
            Loading the game…
          </div>
        }
      >
        <WordleGameWithChallenge searchParams={searchParams} />
      </Suspense>

      <p className="mt-8 text-right text-sm">
        <Link href="/contact" className="text-slate-500 hover:underline dark:text-slate-400">
          🐞 Report a problem
        </Link>
      </p>

      <section className="mx-auto mt-10 w-full max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Pokémon Wordle: How to Play
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Guess the mystery Pokémon in 8 tries, with a new one for everyone each day.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={FAQ} />
        </div>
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
      </section>

      <section className="mt-14">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          You might also like
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Check out these other fun Pokémon games
        </p>
        <div className="mx-auto mt-6 grid max-w-4xl gap-4 sm:grid-cols-2">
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
                  A random Pokémon picture cut into pieces — rebuild it in 90 seconds.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games/whos-that-pokemon"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                ❓
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Who&apos;s That Pokémon?
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Name Pokémon from their silhouettes in Quick 10, Timed or Endless.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
