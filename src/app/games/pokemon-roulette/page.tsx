import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import RouletteJourney from "./RouletteJourney";
import { getPokemonBySlug } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pokémon Roulette | Random Pokémon Picker",
  description:
    "Spin the Pokémon Roulette wheel to draw random Pokémon and battle them. Free, no sign-up — a quick game of pure chance in your browser.",
  alternates: { canonical: "/games/pokemon-roulette" },
  openGraph: {
    title: "Pokémon Roulette | Random Pokémon Picker",
    description: "Spin the Pokémon Roulette wheel to draw random Pokémon and battle them. Free, no sign-up — a quick game of pure chance in your browser.",
    type: "website",
    url: "/games/pokemon-roulette",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-roulette.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Roulette | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-roulette.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Roulette | Random Pokémon Picker",
      },
    ],
    title: "Pokémon Roulette | Random Pokémon Picker",
    description: "Spin the Pokémon Roulette wheel to draw random Pokémon and battle them. Free, no sign-up — a quick game of pure chance in your browser.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do you play Pokémon Roulette?",
    a: "Pick a region and a trainer. A wheel picks your starter from the region's three starters, then every step of the journey is a spin: catching Pokémon, finding items, running into Team Rocket, and evolving your team. Between adventures you battle that region's eight gym leaders in order, then the Elite Four and the Champion. Win them all to become Champion — and your first adventure spin always finds a wild Pokémon, so you never face the first gym alone.",
  },
  {
    q: "How are battles decided?",
    a: "Your team's power is compared with the opponent's power, with a small luck swing on top. If your effective power meets or beats theirs, you win. An X Attack adds 20% to your side and an X Defense takes 15% off theirs. Both powers are shown before every battle, so you always know the odds before you commit.",
  },
  {
    q: "What is power?",
    a: "Each team member's power is its base-stat total divided by 10, rounded, plus its level — so a Garchomp is worth more than a Magikarp, and a level 40 Pokémon is worth more than the same one at level 5. Add up all six team members for your team power. Catch strong Pokémon, level them up with adventure spins and Rare Candies, and evolve them to raise it.",
  },
  {
    q: "What do the items do?",
    a: "A Revive lets you retry a battle you just lost. A Rare Candy gives your lowest-level team member 5 levels. An X Attack makes your team power 20% higher in the next battle, and an X Defense makes the next opponent's power 15% lower. A Lucky Egg doubles the levels your team gains from the next 3 spins.",
  },
  {
    q: "Can I choose anything, or is it all luck?",
    a: "You make the big calls: which region to travel, which trainer to be, when to use your items, and which six Pokémon sit in your team — you can swap members with the PC box any time. The spins themselves, and the small luck swing inside battles, are pure roulette.",
  },
  {
    q: "What happens after I become Champion?",
    a: "A Champion screen celebrates your team, the win is recorded in your Stats tab, and you can start a fresh run in the same region or pick a new one. Every region has its own gym leaders, Elite Four and Champion to beat.",
  },
  {
    q: "Are there regional forms and shinies?",
    a: "Yes. Regional forms show up in their own region's catches — Alolan forms in Alola, Galarian forms in Galar, Paldean forms in Paldea. Shinies can appear on any catch, about 1 in 128 on this site (much kinder than the games), and are marked with a star.",
  },
  {
    q: "Can I play the same run as other people?",
    a: "The Daily Run is seeded by the calendar date, so everyone who plays it on the same day gets the same region and the same wheels. But there is no server and no shared leaderboard here, so your progress and statistics are yours alone — the Stats tab only ever shows your own runs.",
  },
  {
    q: "Is my progress saved?",
    a: "Yes — your run is saved in your browser's local storage, so you can close the page and pick up where you left off. Clearing your browser data erases it, and nothing about your run ever leaves your device.",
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
    { "@type": "ListItem", position: 3, name: "Pokémon Roulette", item: `${base}/games/pokemon-roulette` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Pokémon Roulette",
      genre: "Roguelike",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokémon Roulette | Random Pokémon Picker",
      url: `${base}/games/pokemon-roulette`,
    },
  ],
};


export default function RoulettePage() {
  const mimikyu = getPokemonBySlug("mimikyu-disguised");
  const mimikyuArt =
    mimikyu?.sprites.official ??
    "/pokemon-sprites/official/mimikyu-disguised.webp";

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

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-sky-100 via-sky-50 to-white dark:from-sky-950 dark:via-slate-900 dark:to-slate-900">
        <div className="px-6 pb-16 pt-10 sm:px-10">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Games", href: "/games" },
              { label: "Pokémon Roulette" },
            ]}
          />
          <h1 className="mt-6 text-4xl font-extrabold lowercase tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            pokémon <span className="text-blue-600">roulette</span>
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Spin for your starter, your catches and your luck — then take on 8 gyms, the Elite
            Four and the Champion.
          </p>
        </div>
        <img
          src={mimikyuArt}
          alt="Mimikyu"
          width={320}
          height={320}
          className="pointer-events-none absolute -right-2 bottom-0 hidden h-56 w-56 object-contain md:block"
        />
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
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-5xl rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Loading your journey…
            </div>
          }
        >
          <RouletteJourney />
        </Suspense>
      </div>

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Pokémon Roulette: How to Play
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          A whole Pokémon journey, decided one spin at a time.
        </p>
        <div className="mx-auto mt-8 max-w-3xl">
          <FaqAccordion faqs={FAQS} />
        </div>
        <p className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Just need one random Pokémon? Spin the{" "}
          <Link href="/tools/pokemon-wheel" className="font-semibold text-blue-600 hover:underline">
            Pokémon Wheel
          </Link>
          . Inspired by{" "}
          <a
            href="https://randompokemonpicker.com/games/pokemon-roulette"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-blue-600 hover:underline"
          >
            zeroxm&apos;s original Pokémon Roulette
          </a>
          .
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Check out these other fun Pokémon games
        </p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <Link
            href="/games/smash-or-pass"
            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl dark:bg-blue-950/50">
              💙
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Pokémon: Smash or Pass
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                A random Pokémon appears — smash it if you like it, pass it if you don&apos;t.
              </span>
            </span>
          </Link>
          <Link
            href="/tools/pokemon-wheel"
            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl dark:bg-blue-950/50">
              🎡
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Pokémon Wheel
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Spin for one random Pokémon, a full team of six, or a random type.
              </span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
