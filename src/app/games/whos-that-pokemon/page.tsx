import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import GameHeader from "@/components/games/GameHeader";
import FaqAccordion from "@/components/FaqAccordion";
import WhosThatGame from "@/components/games/WhosThatGame";

export const metadata: Metadata = {
  title: "Who's That Pokémon? | Guess the Silhouette Game",
  description:
    "Play Who's That Pokémon — guess the Pokémon hiding behind the silhouette before the reveal. Every generation included, free, no sign-up, play in your browser.",
  alternates: { canonical: "/games/whos-that-pokemon" },
  openGraph: {
    title: "Who's That Pokémon? | Guess the Silhouette Game",
    description: "Play Who's That Pokémon — guess the Pokémon hiding behind the silhouette before the reveal. Every generation included, free, no sign-up, play in your browser.",
    type: "website",
    url: "/games/whos-that-pokemon",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/whos-that-pokemon.jpg`,
        width: 1200,
        height: 630,
        alt: "Who's That Pokémon? | Guess the Silhouette Game",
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
        alt: "Who's That Pokémon? | Guess the Silhouette Game",
      },
    ],
    title: "Who's That Pokémon? | Guess the Silhouette Game",
    description: "Play Who's That Pokémon — guess the Pokémon hiding behind the silhouette before the reveal. Every generation included, free, no sign-up, play in your browser.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do you play Who's That Pokémon?",
    a: "A mystery Pokémon is hidden on the card as a black silhouette. Quick 10 is the default and starts by itself (after a short How to Play on your first visit). Type its name — suggestions appear after two letters — and press Guess! You get 3 attempts. Stuck? I don't know reveals it. After each Pokémon, Next deals the next one.",
  },
  {
    q: "What are the three game modes?",
    a: "Quick 10 gives you ten Pokémon and a score out of ten. Timed 60s gives you one minute to name as many as you can, with the clock counting down on screen. Endless has no end at all — play until you quit, and your streak keeps growing.",
  },
  {
    q: "What are the difficulty modes?",
    a: "Normal shows a clean black silhouette of the Pokémon's official artwork. Hard shows a pixelated silhouette instead, which is much tougher to read. Both give you the same 3 attempts per Pokémon — only the picture changes.",
  },
  {
    q: "Can I pick from names instead of typing?",
    a: "Yes. Open Settings and choose “Pick from names” — four names appear under the silhouette and you tap one, just like the TV quiz. Your 3 attempts work the same way, and a wrong pick is crossed out so you can't tap it twice.",
  },
  {
    q: "Can I play just one generation?",
    a: "Yes. In Settings, pick a generation from Gen 1 to Gen 9 and every mystery Pokémon comes from that generation only. Choose “All gens” to go back to the full pool of over a thousand Pokémon.",
  },
  {
    q: "Are forms included, and does spelling matter?",
    a: "The pool holds the 1,025 default species — Mega Evolutions, regional forms and Gigantamax forms are not separate answers, so the base species is always the answer. Spelling is forgiving: pick from the suggestions and the match ignores capital letters, spaces and punctuation, so “Mr Mime”, “mr-mime” and “mrmime” all work.",
  },
  {
    q: "Can I guess the Pokémon by its cry?",
    a: "Yes — a built-in Pokémon guesser round: press Play Cry under the silhouette and the mystery Pokémon's real in-game cry plays. It is the same Pokémon as the silhouette, so the cry is a genuine second clue — turn the sound off in Settings if you'd rather play in silence.",
  },
  {
    q: "How do I challenge a friend?",
    a: "Finish a Quick 10 run and press “Challenge a friend”. The link holds the exact same ten Pokémon in the same order, so your friend plays an identical run and you can compare scores. “Copy result” instead copies a short text summary of your score and time.",
  },
  {
    q: "What do the stats track?",
    a: "The Stats panel tracks games played, correct guesses, accuracy, best streak, best Quick 10 score and your average time per correct guess. Everything is stored only in your own browser — nothing is sent to a server — and you can reset it at any time.",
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
      name: "Who's That Pokémon? | Guess the Silhouette Game",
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
        title="who's that pokémon?"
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

      <section className="mx-auto mt-16 w-full max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Who&apos;s That Pokémon: How to Play
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          Name the hidden Pokémon from its shape, its pixels or its cry — the who's Pokémon challenge that turns every silhouette into a guessing game.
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
            href="/games/pokemon-wordle"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎮
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon Wordle
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Guess the mystery Pokémon in eight tries with helpful clues.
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
        </div>
      </section>
    </div>
  );
}
