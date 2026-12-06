import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import IvCalculatorClient from "./IvCalculatorClient";

export const metadata: Metadata = {
  title: "Pokémon IV Calculator | Random Pokémon Picker",
  description:
    "Calculate your Pokémon's IVs from its level, stats and nature with the free Pokémon IV Calculator. Works for every generation — no sign-up, in your browser.",
  alternates: { canonical: "/tools/iv-calculator" },
  openGraph: {
    title: "Pokémon IV Calculator | Random Pokémon Picker",
    description: "Calculate your Pokémon's IVs from its level, stats and nature with the free Pokémon IV Calculator. Works for every generation — no sign-up, in your browser.",
    type: "website",
    url: "/tools/iv-calculator",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/iv-calculator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon IV Calculator | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/iv-calculator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon IV Calculator | Random Pokémon Picker",
      },
    ],
    title: "Pokémon IV Calculator | Random Pokémon Picker",
    description: "Calculate your Pokémon's IVs from its level, stats and nature with the free Pokémon IV Calculator. Works for every generation — no sign-up, in your browser.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const IV_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the IV Calculator?",
    a: "Pick your Pokémon and the generation of your game, then type its level and the six stats from its summary screen into the first row. Set its Nature — or leave it on (Ignore Nature) if you don't know it. If it has EVs, switch on Input EVs? and enter them too. Press Calculate! to see the possible IVs for each stat. Add a second row with the same Pokémon's stats at another level and the ranges get tighter.",
  },
  {
    q: "What are IVs in Pokémon?",
    a: "Every Pokémon is born with a hidden number from 0 to 31 for each of its six stats — its Individual Values. That number is added to the stat, so a Pokémon with 31 HP IVs is always a little tougher than the same species with 0. IVs are set when you catch or hatch a Pokémon and never change on their own, which is why breeders and competitive players chase high ones. Hyper Training can make a stat behave as if its IV were 31, but it doesn't change the real IV underneath.",
  },
  {
    q: "What do the green, amber and red results mean?",
    a: "Green means the IV is pinned down to 1 or 2 possibilities — exact, or nearly exact. Amber means it is partly narrowed, to somewhere between 3 and 8 possible IVs. Red means the range is still wide, with 9 or more IVs possible. A red result isn't wrong, it just means the numbers you entered don't narrow that stat down much — try the same Pokémon's stats at a higher level, or add another level row.",
  },
  {
    q: "Why enter stats at more than one level?",
    a: "Each level gives the calculator a different equation to work with, and only the IVs that fit every level you enter survive. One level on its own usually leaves a range of a few IVs; a second level at a very different level — ideally level 100, where every stat point is one IV — can cut that range down to a single number. The + Add a Level button lets you add up to five levels for one Pokémon.",
  },
  {
    q: "What if I don't know my Pokémon's Nature?",
    a: "Leave the Nature dropdown on (Ignore Nature). The calculator then tries all three Nature multipliers — ×0.9, ×1.0 and ×1.1 — for every stat, so the ranges come out wider but still honest. For the tightest result, check the summary screen: the Nature is shown there, and picking it removes two of the three possibilities at once.",
  },
  {
    q: "Do EVs change the result?",
    a: "Yes — EVs add to a Pokémon's stats (every 4 EVs are worth 1 extra stat point at level 100), so EVs the calculator doesn't know about will push the answer off. If your Pokémon has EVs, switch on Input EVs? and enter them. The cleanest readings come from a freshly caught or hatched Pokémon with no EVs at all, or one whose EVs you have tracked from the start.",
  },
  {
    q: "How does the Characteristic help find IVs?",
    a: "The line on the summary screen — 'Loves to eat', 'Proud of its power', and so on — tells you which stat holds the highest IV, and what that IV is when divided by 5. Pick the matching Characteristic above and the calculator uses both facts: that stat's IV must end in the right remainder, and every other stat's IV must sit at or below it. If the Characteristic you pick clashes with the stats you entered, the calculator says so and leaves it out rather than guessing.",
  },
  {
    q: "Can Hidden Power narrow down IVs?",
    a: "On the older games, yes. From Gen 3 to Gen 7, Hidden Power's type was worked out from your IVs, so knowing the type ruled out whole sets of IVs. But the move was cut from the games in Gen 8, so on Sword and Shield, Legends: Arceus and Scarlet and Violet it can't help at all — which is why this calculator doesn't ask for it. If you play an older game, work out the IVs here first, then check the type against a Hidden Power chart.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: IV_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 2, name: "Tools", item: `${base}/tools` },
    { "@type": "ListItem", position: 3, name: "IV Calculator", item: `${base}/tools/iv-calculator` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Pokémon IV Calculator",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokémon IV Calculator | Random Pokémon Picker",
      url: `${base}/tools/iv-calculator`,
    },
  ],
};

export default function IvCalculatorPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-sm text-slate-500 dark:text-slate-400"
      >
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/tools" className="hover:underline">
          Tools
        </Link>
        <span className="mx-2">/</span>
        <span aria-current="page" className="text-slate-700 dark:text-slate-200">
          iv calculator
        </span>
      </nav>
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
        IV Calculator
      </h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        Enter the level and stats from your Pokémon&apos;s summary screen and
        find the hidden IVs behind them — one range per stat, narrowed further
        with Nature, EVs and Characteristic.
      </p>

      <div className="mt-8">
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
        />
        <IvCalculatorClient />
      </div>

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          IV Calculator: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Turn the numbers on the summary screen into the hidden IVs
          underneath them.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={IV_FAQS} />
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Check out these other helpful Pokémon tools
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link
            href="/tools/team-planner"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                👥
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Team Planner
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Put together a team of six and check its type defense,
                  coverage and speed.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/tools/breeding-calculator"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🥚
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Breeding Calculator
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Check whether two Pokémon can breed, which egg groups they share, their gender ratios and the baby form of the pair.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
