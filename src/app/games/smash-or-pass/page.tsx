import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import SmashOrPassClient from "./SmashOrPassClient";
import { getPokemonBySlug } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pokémon Smash or Pass | Random Pokémon Picker",
  description:
    "Play Pokémon Smash or Pass — see a Pokémon, decide smash or pass, and keep swiping through all 1,351. Free, no sign-up, just for fun.",
  alternates: { canonical: "/games/smash-or-pass" },
  openGraph: {
    title: "Pokémon Smash or Pass | Random Pokémon Picker",
    description: "Play Pokémon Smash or Pass — see a Pokémon, decide smash or pass, and keep swiping through all 1,351. Free, no sign-up, just for fun.",
    type: "website",
    url: "/games/smash-or-pass",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/smash-or-pass.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Smash or Pass | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/smash-or-pass.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Smash or Pass | Random Pokémon Picker",
      },
    ],
    title: "Pokémon Smash or Pass | Random Pokémon Picker",
    description: "Play Pokémon Smash or Pass — see a Pokémon, decide smash or pass, and keep swiping through all 1,351. Free, no sign-up, just for fun.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do you play Pokémon Smash or Pass?",
    a: "Each card shows a Pokémon with its types and a dating-profile style bio. Swipe right, press Smash or tap the right arrow key to smash; swipe left, press Pass or tap the left arrow key to pass. Then the next card comes up.",
  },
  {
    q: "How do the community votes work?",
    a: "Honestly, they don't exist on this site — there is no server here, so there are no shared vote totals to show. Every vote you cast is stored only in your own browser, and the percentages and leaderboards you see are built from your own votes. The original site shows community totals from all its players; this replica can't, because it has no backend.",
  },
  {
    q: "Which Pokémon are included?",
    a: "Every default-form species from Generations 1–9 — all 1,025 of them, including Legendaries and Mythicals. Mega Evolutions, Gigantamax forms and regional forms are not in the deck; the card always shows the species' standard form.",
  },
  {
    q: "Can I play only certain generations or types?",
    a: "Yes. Open the Settings tab and pick the generations and types you want — the deck reshuffles with only matching Pokémon. A Pokémon joins the deck when at least one of its types is picked, and you can reset to all generations and types any time.",
  },
  {
    q: "What's on the leaderboard?",
    a: "Your own leaderboards, on the Stats tab: your most smashed and most passed Pokémon, your most-smashed types, and your totals. They are built only from the votes on this device, so they grow as you play.",
  },
  {
    q: "Can I see every Pokémon I've smashed or passed?",
    a: "Yes. The Stats tab lists every Pokémon you've smashed and every one you've passed, each with its vote count, and you can erase all your votes there with the Clear my votes button.",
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
    { "@type": "ListItem", position: 3, name: "Smash or Pass", item: `${base}/games/smash-or-pass` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Pokémon Smash or Pass",
      genre: "Interactive",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokémon Smash or Pass | Random Pokémon Picker",
      url: `${base}/games/smash-or-pass`,
    },
  ],
};


export default function SmashOrPassPage() {
  const tsareena = getPokemonBySlug("tsareena");
  const tsareenaArt =
    tsareena?.sprites.official ??
    "/pokemon-sprites/official/tsareena.webp";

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
              { label: "Smash or Pass" },
            ]}
          />
          <h1 className="mt-6 text-4xl font-extrabold lowercase tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            <span className="text-blue-600">smash</span> or pass
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Play the smash or pass game with Pokémon: swipe right to smash,
            left to pass, and see how your own choices stack up!
          </p>
        </div>
        <img
          src={tsareenaArt}
          alt="Tsareena"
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
        <SmashOrPassClient />
      </div>

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Pokémon Smash or Pass: How to Play
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Smash or pass Pokémon one swipe at a time, then see how your own
          votes stack up.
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
                  Spin through gyms, the Elite Four and the Champion — every
                  step decided by a wheel.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/tools/pokemon-wheel"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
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
            </div>
          </Link>
          <Link
            href="/tools/favorite-picker"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                ❤️
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Favorite Pokémon Picker
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Pick your favorite Pokémon through head-to-head rounds until one winner remains.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
