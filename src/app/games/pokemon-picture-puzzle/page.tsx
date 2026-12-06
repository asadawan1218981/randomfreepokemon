import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import HowToPlaySection from "@/components/games/HowToPlaySection";
import PicturePuzzleGame from "@/components/games/PicturePuzzleGame";

export const metadata: Metadata = {
  title: "Pokémon Picture Puzzle – Jigsaw Puzzle Game",
  description:
    "A random Pokémon picture is cut into 9, 16 or 36 pieces. Put the jigsaw back together in 90 seconds with hints, a preview and sounds. Free, no sign-up.",
  alternates: { canonical: "/games/pokemon-picture-puzzle" },
  openGraph: {
    title: "Pokémon Picture Puzzle – Jigsaw Puzzle Game",
    description: "A random Pokémon picture is cut into 9, 16 or 36 pieces. Put the jigsaw back together in 90 seconds with hints, a preview and sounds. Free, no sign-up.",
    type: "website",
    url: "/games/pokemon-picture-puzzle",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-picture-puzzle.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Picture Puzzle – Jigsaw Puzzle Game",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-picture-puzzle.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Picture Puzzle – Jigsaw Puzzle Game",
      },
    ],
    title: "Pokémon Picture Puzzle – Jigsaw Puzzle Game",
    description: "A random Pokémon picture is cut into 9, 16 or 36 pieces. Put the jigsaw back together in 90 seconds with hints, a preview and sounds. Free, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do you play Pokémon Picture Puzzle?",
    a: "A random Pokémon picture is shown at the top, then cut into pieces. Tap a piece in the tray to pick it up, then tap an empty board slot to place it. A piece in its right place locks in green; a wrong piece can be tapped to send it back to the tray. Finish the whole picture before the 90-second timer runs out.",
  },
  {
    q: "What is the difference between Easy, Medium and Hard?",
    a: "Easy cuts the picture into 9 pieces (3 by 3), Medium into 16 pieces (4 by 4), and Hard into 36 pieces (6 by 6). Switching difficulty starts a brand-new puzzle with a different Pokémon, and your best time is saved separately for each difficulty.",
  },
  {
    q: "How do hints work?",
    a: "You get 3 hints per puzzle. Press Hint while a piece is selected and its correct slot lights up; press it with no piece selected and the game picks a random piece from the tray and shows where it belongs. Hints never place a piece for you.",
  },
  {
    q: "How do levels work?",
    a: "You start on Level 01. Every time you finish a picture before the 90 seconds run out, you move up to the next level and a brand-new Pokémon appears for the next puzzle. Your level is saved in your browser, so you can come back later and carry on where you left off. If the timer runs out, you stay on the same level and can try again.",
  },
  {
    q: "What happens when the timer runs out?",
    a: "If the picture is not finished when the 90 seconds end, the round ends and the full picture is shown so you can see what you were building. Press “Try Again” to reshuffle the same Pokémon, or “New Pokémon” for a different one.",
  },
  {
    q: "Is my best time saved?",
    a: "Yes. Your fastest finish for Easy, Medium and Hard is saved in your own browser, so you can come back and try to beat it. It only disappears if you clear your browser data. No account is needed — nothing is sent to a server.",
  },
  {
    q: "Do I need an account to play?",
    a: "No. There is no login and no sign-up — the puzzle runs entirely in your browser, and the pictures are the same official Pokémon artwork used across the site.",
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
    { "@type": "ListItem", position: 3, name: "Pokémon Picture Puzzle", item: `${base}/games/pokemon-picture-puzzle` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Pokémon Picture Puzzle",
      genre: "Puzzle",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokémon Picture Puzzle – Jigsaw Puzzle Game",
      url: `${base}/games/pokemon-picture-puzzle`,
    },
  ],
};


export default function PokemonPicturePuzzlePage() {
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
              { label: "Pokémon Picture Puzzle" },
            ]}
          />
          <h1 className="mt-6 text-4xl font-extrabold lowercase tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            <span className="text-blue-600">pokémon</span> picture puzzle
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            A mystery Pokémon picture, cut into pieces. Put it back together
            in 90 seconds — finish a picture to climb to the next level,
            with hints, a preview and a best time to beat!
          </p>
        </div>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 bottom-0 hidden h-56 w-56 items-center justify-center text-[10rem] leading-none md:flex"
        >
          🧩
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
        <PicturePuzzleGame />
      </div>

      <HowToPlaySection game="picture-puzzle" />

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Pokémon Picture Puzzle: How to Play
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Nine, sixteen or thirty-six pieces, ninety seconds — build the picture before
          the clock runs out.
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
                  A shadowy silhouette appears — can you name that Pokémon?
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games/animal-pokemon-game"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🐾
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Animal Pokémon Game
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  A cute animal picture is cut into pieces. Rebuild it in 90 seconds — a brand-new animal on every level, a harder puzzle as you climb, fresh colors each level, and 100 animals to meet.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
