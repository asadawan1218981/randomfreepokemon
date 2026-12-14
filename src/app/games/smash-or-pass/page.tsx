import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import SmashOrPassClient from "./SmashOrPassClient";
import { getPokemonBySlug } from "@/lib/data";

export const metadata: Metadata = {
  title: "Smash or Pass – Play Free Online Pokemon Game | Rate All 1,351 Pokémon",
  description:
    "Play Pokemon Smash or Pass free online. Swipe through 1,351 Pokémon from every generation, tap Smash or Pass on each card, and see your smash rate and full lists at the end. No sign-up needed.",
  alternates: { canonical: "/games/smash-or-pass" },
  openGraph: {
    title: "Smash or Pass – Play Free Online Pokemon Game | Rate All 1,351 Pokémon",
    description:
      "Play Pokemon Smash or Pass free online. Swipe through 1,351 Pokémon from every generation, tap Smash or Pass on each card, and see your smash rate and full lists at the end. No sign-up needed.",
    type: "website",
    url: "/games/smash-or-pass",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/smash-or-pass.jpg`,
        width: 1200,
        height: 630,
        alt: "Smash or Pass – Play Free Online Pokemon Game | Rate All 1,351 Pokémon",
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
        alt: "Smash or Pass – Play Free Online Pokemon Game | Rate All 1,351 Pokémon",
      },
    ],
    title: "Smash or Pass – Play Free Online Pokemon Game | Rate All 1,351 Pokémon",
    description:
      "Play Pokemon Smash or Pass free online. Swipe through 1,351 Pokémon from every generation, tap Smash or Pass on each card, and see your smash rate and full lists at the end. No sign-up needed.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is Pokemon Smash or Pass?",
    a: "A free online game where one Pokémon appears at a time with its types and dating-profile style bio, and you decide: Smash if you like it, Pass if you don't. Check the Stats tab any time to see your smash rate and both of your lists.",
  },
  {
    q: "How many Pokemon are in this smash or pass game?",
    a: "All 1,025 default-form Pokémon species from Gen 1 to Gen 9, including Legendaries and Mythicals (Mega Evolutions, Gigantamax forms, and regional forms are excluded so each card shows the standard species). You can also filter the deck by generation and type in the Settings tab.",
  },
  {
    q: "Is this smash or pass website free?",
    a: "Yes, completely free with no sign-up and no download. It works in your browser on phone, tablet and computer.",
  },
  {
    q: "Can I play with friends?",
    a: "Yes. Take turns swiping on the same screen, or share your smash rate and compare lists to see whose taste is better.",
  },
  {
    q: "Does the game save my picks?",
    a: "Your votes, smash rate, and full Smashed and Passed lists stay in your own browser's local storage, so you can come back and beat or review your previous picks any time.",
  },
  {
    q: "Can I build a Pokemon Smash or Pass tier list?",
    a: "Yes. Your Smashed and Passed lists, top smashed types, and personal leaderboards in the Stats tab work as your own tier list — screenshot or share them and compare with friends to see who agrees with your picks.",
  },
  {
    q: "Who made Pokemon Smash or Pass famous?",
    a: "The game went viral after Markiplier played Smash or Pass with all Pokémon in a 2022 video. This free website lets you play the same challenge yourself, one card at a time.",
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
      name: "Smash or Pass – Play Free Online Pokemon Game | Rate All 1,351 Pokémon",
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
            pokemon <span className="text-blue-600">smash</span> or pass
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

      <section className="mx-auto mt-16 max-w-3xl space-y-10">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            How to Play Smash or Pass Pokemon
          </h2>
          <p className="mt-3 text-center leading-relaxed text-slate-600 dark:text-slate-300">
            Each card shows a Pokémon with its types, handle, and dating-profile style bio. Swipe
            right, tap Smash, or press the right arrow key to smash; swipe left, tap Pass, or press
            the left arrow key to pass and move straight to the next Pokémon.
          </p>
        </div>

        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            Every Generation in One Game — Gen 1 to Gen 9
          </h2>
          <p className="mt-3 text-center leading-relaxed text-slate-600 dark:text-slate-300">
            The full deck covers all 1,025 default-form Pokémon species from Gen 1 to Gen 9,
            including Legendaries and Mythicals. Want a themed challenge? Open the Settings tab to
            filter the deck by generation or type and reshuffle on the spot.
          </p>
        </div>

        <div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
            Your Smash Rate and Lists
          </h2>
          <p className="mt-3 text-center leading-relaxed text-slate-600 dark:text-slate-300">
            Every vote saves in your browser so you can open the Stats tab at any time to see your
            smash rate, your most-smashed types, personal leaderboards, and complete Smashed and
            Passed lists.
          </p>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions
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
            href="/tools/fusion-generator"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🧬
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon Fusion Generator
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Try the Fusion Generator next — combine any two Pokémon into a hybrid with new stats and types.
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
