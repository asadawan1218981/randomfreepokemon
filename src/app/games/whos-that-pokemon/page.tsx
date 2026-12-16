import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import GameHeader from "@/components/games/GameHeader";
import FaqAccordion from "@/components/FaqAccordion";
import WhosThatGame from "@/components/games/WhosThatGame";

export const metadata: Metadata = {
  title: "Whos That Pokemon ? Play the Silhouette Guessing Game Free",
  description:
    "Guess the Pokémon from its shadow before the reveal. Play the Who's That Pokémon game free, with rounds from Gen 1 to Gen 9. No sign-up needed.",
  alternates: { canonical: "/games/whos-that-pokemon" },
  openGraph: {
    title: "Whos That Pokemon ? Play the Silhouette Guessing Game Free",
    description:
      "Guess the Pokémon from its shadow before the reveal. Play the Who's That Pokémon game free, with rounds from Gen 1 to Gen 9. No sign-up needed.",
    type: "website",
    url: "/games/whos-that-pokemon",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/whos-that-pokemon.jpg`,
        width: 1200,
        height: 630,
        alt: "Whos That Pokemon ? Play the Silhouette Guessing Game Free",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/whos-that-pokemon.jpg`,
        width: 1200,
        height: 630,
        alt: "Whos That Pokemon ? Play the Silhouette Guessing Game Free",
      },
    ],
    title: "Whos That Pokemon ? Play the Silhouette Guessing Game Free",
    description:
      "Guess the Pokémon from its shadow before the reveal. Play the Who's That Pokémon game free, with rounds from Gen 1 to Gen 9. No sign-up needed.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is the whos that pokemon game?",
    a: "A free online guessing game based on the classic anime segment. A Pokemon silhouette appears and you guess who it is before the reveal.",
  },
  {
    q: "How does this pokemon quiz whos that pokemon challenge work?",
    a: "Each round shows a shadow silhouette where you type the Pokemon's name (with autocomplete suggestions) or switch to four answer choices in Settings, with 3 attempts per round. Guess the right Pokemon to build your streak, then move to the next round.",
  },
  {
    q: "Can I play whos that pokemon gen 1 only?",
    a: "Yes. Choose Gen 1 in Settings for classic Kanto silhouettes, or keep All gens selected to mix all generations (Gen 1 to Gen 9) for a harder quiz.",
  },
  {
    q: "What makes whos that pokemon hard mode difficult?",
    a: "Hard mode turns the clean silhouette into a pixelated shadow, and playing across all generations brings in later-generation Pokemon and similar-looking shapes — so shape alone is not enough and you need real Pokedex knowledge.",
  },
  {
    q: "Is this a whos that pokemon generator?",
    a: "Yes. Every round generates a fresh silhouette, so the quiz never repeats the same order twice.",
  },
  {
    q: "What is a whos that pokemon blank or shadow?",
    a: "It is the black silhouette shown before the reveal — the whos that pokemon shadow hides colours and details, leaving only the outline as your clue.",
  },
  {
    q: "Is the game free?",
    a: "Yes, completely free with no sign-up and no download. It works in your browser on phone, tablet and computer.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Games", item: `${base}/games` },
    { "@type": "ListItem", position: 3, name: "Who's That Pokémon?", item: `${base}/games/whos-that-pokemon` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Who's That Pokémon?",
      genre: "Trivia",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Whos That Pokemon ? Play the Silhouette Guessing Game Free",
      url: `${base}/games/whos-that-pokemon`,
    },
  ],
};


export default function WhosThatPage() {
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
      <GameHeader
        title="whos that pokemon"
        description="A shadowy silhouette appears on screen. Name it from its shape, its pixels or its cry — three guesses, a live timer, and three ways to play."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Games", href: "/games" },
          { label: "Who's That Pokémon?" },
        ]}
      />
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-2xl rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            Loading the game…
          </div>
        }
      >
        <WhosThatGame />
      </Suspense>

      <section className="mx-auto mt-16 w-full max-w-2xl space-y-10 text-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            How to Play the Whos That Pokemon Game
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            A mystery Pokémon appears as a black silhouette. Type its name with
            autocomplete suggestions (or switch to four choices in Settings) and
            use your 3 attempts — or play its cry for an extra clue before the
            reveal.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Pokemon Quiz Whos That Pokemon — Test Your Knowledge
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Play Quick 10, Timed 60s, or Endless mode to chase a new streak,
            switch to Hard mode for pixelated shadows, and share a Quick 10
            challenge link so friends face the exact same ten silhouettes.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Silhouette Rounds from Gen 1 to Gen 9
          </h2>
          <p className="mt-2 text-slate-600 dark:text-slate-300">
            Every round draws from all 1,025 default-form Pokémon species across
            Gen 1 to Gen 9, or you can filter to a single generation — such as
            classic Gen 1 Kanto silhouettes — in Settings.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Name the hidden Pokémon from its shape, its pixels or its cry — the
          silhouette challenge that turns every shadow into a guessing game.
        </p>
        <div className="mt-6 text-left">
          <FaqAccordion faqs={FAQS} />
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-5xl text-center">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Check out these other fun Pokémon games
        </p>
        <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
          <Link
            href="/games/smash-or-pass"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                💙
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon: Smash or Pass
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Swipe right to smash, left to pass, and see your smash rate.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games/pokemon-roulette"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎡
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon Roulette
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Spin through a region journey — starters, wild catches, and gyms.
                </span>
              </span>
            </div>
          </Link>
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
            href="/blog/whos-that-pokemon"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📖
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Who&apos;s That Pokémon Guide
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Tips for reading silhouettes, Gen 1 rounds, and hard mode.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
