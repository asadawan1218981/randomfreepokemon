import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import FaqAccordion from "@/components/FaqAccordion";
import PickerClient from "@/components/PickerClient";
import { allPokemonIndex } from "@/lib/data";
import { parseFilters } from "@/lib/filters";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Random Pokémon Generator & Picker | Generate Random Pokémon",
  description:
    "Generate random Pokémon with filters for type, generation, region, stats, nature and more. Pick 1, 3, 6, 12 or 24 at once — free, no sign-up, in your browser.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Random Pokémon Generator & Picker | Generate Random Pokémon",
    description: "Generate random Pokémon with filters for type, generation, region, stats, nature and more. Pick 1, 3, 6, 12 or 24 at once — free, no sign-up, in your browser.",
    type: "website",
    url: "/",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/homepage.jpg`,
        width: 1200,
        height: 630,
        alt: "Random Pokémon Generator & Picker | Generate Random Pokémon",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/homepage.jpg`,
        width: 1200,
        height: 630,
        alt: "Random Pokémon Generator & Picker | Generate Random Pokémon",
      },
    ],
    title: "Random Pokémon Generator & Picker | Generate Random Pokémon",
    description: "Generate random Pokémon with filters for type, generation, region, stats, nature and more. Pick 1, 3, 6, 12 or 24 at once — free, no sign-up, in your browser.",
  },
  robots: { index: true, follow: true },
};

// @graph for the homepage: BreadcrumbList (a single Home crumb, matching
// the competitor's pattern) + WebPage. The WebSite node lives in the root
// layout's shared @graph block — there is exactly one WebSite on this page.
const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl.replace(/\/+$/, "") },
      ],
    },
    {
      "@type": "WebPage",
      name: "Random Pokémon Generator & Picker | Generate Random Pokémon",
      url: siteUrl.replace(/\/+$/, ""),
    },
  ],
};

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the Random Pokémon Picker?",
    a: "Press the big Generate Random Pokémon button. You get 6 Pokémon by default — change that under Generate to 1, 3, 6, 12 or 24. Every card gets a random nature, and no Pokémon appears twice in one batch (a Pokémon and one of its forms can both show up, unless you switch on Default Forms Only). Don't like one? The reroll button on its card draws a fresh one for just that slot.",
  },
  {
    q: "What can I filter by?",
    a: "Type, generation, region, forms (Mega, Gigantamax and regional variants), evolution stage, gender, minimum stats, nature, ability, and Legendary or Mythical status. Every filter you set narrows the same pool, so you can combine them freely — say, Fire types from Gen 1 only.",
  },
  {
    q: "Can I get random dual-type Pokémon?",
    a: "Yes. Tick two types in the Types section and the picker only draws Pokémon that have both of them — a Fire/Flying Pokémon, for example. Tick a single type to allow any Pokémon with that type, whether it is their only type or one of two.",
  },
  {
    q: "How do I get only Legendary Pokémon, or leave them out?",
    a: "Use the Special section: tick Legendary to draw legendaries only, Mythical for mythicals only, or both for either. Leave both unticked and the whole Pokédex is in the pool, legendaries included. There is no separate exclude switch — to keep the rarest Pokémon out, narrow the pool with a generation or type filter instead.",
  },
  {
    q: "Are Mega Evolutions and regional forms included?",
    a: "Yes, by default. Mega forms, Gigantamax forms and regional variants (Alolan, Galarian, Hisuian, Paldean) are all in the pool. Turn any of them off in the Forms section, or switch on Default Forms Only to draw base forms alone.",
  },
  {
    q: "What does the nature filter do?",
    a: "Natures don't shrink the pool — they decide what nature each generated Pokémon gets. Tick the natures you want and every card is assigned a random one from your selection; tick none and it can be any of the 25.",
  },
  {
    q: "Can I share my filters?",
    a: "Yes. Your filters live in the page URL and update as you change them, so press Share Filters to copy the link — anyone opening it sees the same setup and can generate from the same pool.",
  },
  {
    q: "Can I see a Pokémon's stats or its shiny form?",
    a: "Yes. Flip the Shiny switch on a card to see its shiny sprite, and press More to open its details: base stats and total, abilities, height, weight, type matchups, a suggested nature, and its cry.",
  },
  {
    q: "How is this different from the Pokémon Wheel?",
    a: "The wheel spins for a single pick — or a team, a type, or your own list — and shows you the odds. The picker draws a whole batch at once with much finer filters: stats, natures, abilities and forms. Use the wheel for a quick lucky dip and the picker when you want a tailored team.",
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

/**
 * Server wrapper: reads the filter query params (inside Suspense, per the
 * Next 16 rules) and hands the parsed filters to the client picker as its
 * initial state. The picker itself is server-rendered, so headings, the
 * filter panel and the FAQ below are real HTML in the initial response.
 */
async function PickerSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (Array.isArray(value)) {
      for (const v of value) params.append(key, v);
    } else if (value !== undefined) {
      params.append(key, value);
    }
  }
  return <PickerClient initialFilters={parseFilters(params)} />;
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const pikachu = allPokemonIndex.find((p) => p.slug === "pikachu");
  const pikachuSprite = pikachu?.sprites.official ?? null;

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <section className="relative overflow-hidden bg-gradient-to-b from-sky-100 via-blue-50 to-white dark:from-sky-950/60 dark:via-slate-900 dark:to-slate-950">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-4 pb-16 pt-10 sm:px-6">
          <div className="min-w-0 flex-1">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
              Random{" "}
              <span className="text-blue-600 dark:text-blue-400">Pokémon</span>{" "}
              Generator
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              Generate random Pokémon with the filters you choose, and stumble
              on team ideas you would never have picked yourself.
            </p>
          </div>
          {pikachuSprite && (
            <img
              src={pikachuSprite}
              alt="Pikachu"
              width={300}
              height={300}
              className="hidden h-56 w-56 shrink-0 object-contain md:block lg:h-72 lg:w-72"
            />
          )}
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-10 w-full text-white dark:text-slate-950"
        >
          <path
            d="M0,40 C240,80 480,0 720,40 C960,80 1200,0 1440,40 L1440,80 L0,80 Z"
            fill="currentColor"
          />
        </svg>
      </section>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
            <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700">
              Loading the picker…
            </p>
          </div>
        }
      >
        <PickerSection searchParams={searchParams} />
      </Suspense>

      <section className="mx-auto max-w-3xl px-4 pb-12 pt-4 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Random Pokémon Picker: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Get up to 24 random Pokémon at once, narrowed down by as many
          filters as you like. Used as a plain Pokémon generator, it is the
          fastest way to fill a team, a challenge run or a blank page with
          Pokémon you would never have picked yourself.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={FAQS} />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Check out these other helpful Pokémon tools
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link
            href="/tools/pokemon-wheel"
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="2" />
                <line x1="12" y1="2" x2="12" y2="10" />
                <line x1="12" y1="14" x2="12" y2="22" />
                <line x1="2" y1="12" x2="10" y2="12" />
                <line x1="14" y1="12" x2="22" y2="12" />
              </svg>
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Pokémon Wheel
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Spin for one random Pokémon, a full team of six, or a random
                type.
              </span>
            </span>
          </Link>
          <Link
            href="/tools/team-planner"
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Team Planner
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Build your perfect team and see how well its types cover each
                other.
              </span>
            </span>
          </Link>
          <Link
            href="/tools/favorite-picker"
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Favorite Pokémon Picker
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Pick your favorite Pokémon through head-to-head rounds until one winner remains.
              </span>
            </span>
          </Link>
          <Link
            href="/games/whos-that-pokemon"
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Who&apos;s That Pokémon?
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Name the hidden Pokémon from its silhouette before the reveal.
              </span>
            </span>
          </Link>
          <Link
            href="/tools/random-type-generator"
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                <line x1="2" y1="12" x2="22" y2="12" />
              </svg>
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Random Type Generator
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Roll a random type for your next challenge, team or guessing
                game.
              </span>
            </span>
          </Link>
          <Link
            href="/games/pokemon-wordle"
            className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <line x1="9" y1="3" x2="9" y2="21" />
                <line x1="15" y1="3" x2="15" y2="21" />
                <line x1="3" y1="9" x2="21" y2="9" />
                <line x1="3" y1="15" x2="21" y2="15" />
              </svg>
            </span>
            <span>
              <span className="block text-lg font-bold text-slate-900 dark:text-white">
                Pokémon Wordle
              </span>
              <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                Guess the mystery Pokémon in 8 tries — a new daily puzzle
                every day.
              </span>
            </span>
          </Link>
        </div>
      </section>
    </div>
  );
}
