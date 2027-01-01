import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import RouletteJourney from "./RouletteJourney";
import { getPokemonBySlug } from "@/lib/data";

export const metadata: Metadata = {
  title: "Pokemon Roulette – Spin the Wheel | Play Poke Roulette Game Free Online",
  description:
    "Spin the Pokemon Roulette wheel free online and land on a random Pokemon from all 1,351. The classic poke roulette challenge — every spin is a surprise, no sign-up, no download.",
  alternates: { canonical: "/games/pokemon-roulette" },
  openGraph: {
    title: "Pokemon Roulette – Spin the Wheel | Play Poke Roulette Game Free Online",
    description:
      "Spin the Pokemon Roulette wheel free online and land on a random Pokemon from all 1,351. The classic poke roulette challenge — every spin is a surprise, no sign-up, no download.",
    type: "website",
    url: "/games/pokemon-roulette",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-roulette.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Roulette – Spin the Wheel | Play Poke Roulette Game Free Online",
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
        alt: "Pokemon Roulette – Spin the Wheel | Play Poke Roulette Game Free Online",
      },
    ],
    title: "Pokemon Roulette – Spin the Wheel | Play Poke Roulette Game Free Online",
    description:
      "Spin the Pokemon Roulette wheel free online and land on a random Pokemon from all 1,351. The classic poke roulette challenge — every spin is a surprise, no sign-up, no download.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is Pokemon Roulette?",
    a: "A free online wheel game where every step of your Pokémon journey is decided by a spin. Pick a region and trainer, spin for your starter and wild catches, collect items, and battle gyms, the Elite Four, and the Champion — or use it for challenges and team runs.",
  },
  {
    q: "How many Pokemon are on the wheel?",
    a: "The game draws from all 1,025 default-form Pokémon across Gen 1 to Gen 9 plus Alolan, Galarian, and Paldean regional forms in their matching regions (part of the 1,351-entry Pokédex), with a 1-in-128 chance for any catch to be shiny.",
  },
  {
    q: "Is this poke roulette free?",
    a: "Yes, completely free with no sign-up and no download. Whether you call it poke roulette or pokeroulette, it runs in your browser on phone, tablet and computer.",
  },
  {
    q: "What can I use a random Pokemon wheel for?",
    a: "Nuzlocke-style runs, team building, drawing challenges, or taking on each region's gym leaders, Elite Four, and Champion. Play a fresh random journey or test your luck on today's seeded Daily Run.",
  },
  {
    q: "Can I spin for a Pokemon type instead?",
    a: "Pokémon Roulette spins for starters, catches, items, and battles across a full region journey. If you want to spin for a random Pokémon type instead, try the Pokémon Wheel tool's Type wheel tab, then build a team around whatever type it lands on.",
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
      name: "Pokemon Roulette – Spin the Wheel | Play Poke Roulette Game Free Online",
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

      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-emerald-100 via-teal-50 to-white dark:from-emerald-950 dark:via-slate-900 dark:to-slate-900">
        <div className="px-6 pb-16 pt-10 sm:px-10">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Games", href: "/games" },
              { label: "Pokémon Roulette" },
            ]}
          />
          <span className="mt-6 inline-block rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300">
            Your journey, one spin at a time
          </span>
          <h1 className="mt-4 text-4xl font-extrabold lowercase tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            pokemon <span className="text-emerald-600">roulette</span>
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Spin for your starter, your catches and your luck — then take on 8 gyms, the Elite
            Four and the Champion.
          </p>
        </div>
        <span aria-hidden="true" className="pointer-events-none absolute left-8 top-16 text-xl text-teal-300/70">❄</span>
        <span aria-hidden="true" className="pointer-events-none absolute left-1/3 top-10 text-sm text-teal-300/60">❄</span>
        <span aria-hidden="true" className="pointer-events-none absolute right-1/3 top-20 text-lg text-teal-300/50">❄</span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-16 left-1/4 text-base text-teal-300/50">❄</span>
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

      <div className="mt-8" id="play">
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

      <section className="mx-auto mt-16 max-w-3xl space-y-10">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            How to Spin the Pokemon Wheel
          </h2>
          <p className="mt-3 text-center leading-relaxed text-slate-600 dark:text-slate-300">
            Pick a region and trainer, then spin the wheel to claim your starter Pokémon. Every
            adventure spin decides what happens next — wild catches, Rare Candies, X Attack and
            X Defense items, Team Rocket encounters, or evolutions — before you battle each
            region&apos;s Gym Leaders (or Island Kahunas), Elite Four (or Champion Cup), and
            Champion.
          </p>
        </div>

        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            Random Pokemon Roulette — All Generations
          </h2>
          <p className="mt-3 text-center leading-relaxed text-slate-600 dark:text-slate-300">
            Travel through every mainline region from Gen 1 Kanto to Gen 9 Paldea. Catches draw
            from all 1,025 default-form species plus Alolan, Galarian, and Paldean regional forms
            in their home regions (from the 1,351-entry Pokédex), with a 1-in-128 chance for any
            catch to sparkle as a shiny.
          </p>
        </div>

        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            Pokemon Roulette Game Challenges to Try
          </h2>
          <p className="mt-3 text-center leading-relaxed text-slate-600 dark:text-slate-300">
            Turn on Regional-only catches for an authentic single-region run, race the Daily Run
            where everyone shares the same calendar-seeded region and wheels, or build Nuzlocke-style
            teams across every generation without losing progress — your run saves automatically in
            your browser.
          </p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions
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
            href="/tools/fusion-generator"
            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl dark:bg-blue-950/50">
              🧬
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Pokémon Fusion Generator
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Fuse any two Pokémon into one hybrid with a blended name, types, abilities and stats.
              </span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
