import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import { getPokemonBySlug } from "@/lib/data";
import ComparePokemonClient from "./ComparePokemonClient";
import { ALL_VERSION_IDS, DEFAULT_VERSION_ID } from "./versions";

export const metadata: Metadata = {
  title: "Compare Pokémon Side-by-Side | Random Pokémon Picker",
  description:
    "Compare any two Pokémon side by side — base stats, types, abilities and moves — to decide which one earns a team slot.",
  alternates: { canonical: "/tools/compare-pokemon" },
  openGraph: {
    title: "Compare Pokémon Side-by-Side | Random Pokémon Picker",
    description: "Compare any two Pokémon side by side — base stats, types, abilities and moves — to decide which one earns a team slot.",
    type: "website",
    url: "/tools/compare-pokemon",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/compare-pokemon.jpg`,
        width: 1200,
        height: 630,
        alt: "Compare Pokémon Side-by-Side | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/compare-pokemon.jpg`,
        width: 1200,
        height: 630,
        alt: "Compare Pokémon Side-by-Side | Random Pokémon Picker",
      },
    ],
    title: "Compare Pokémon Side-by-Side | Random Pokémon Picker",
    description: "Compare any two Pokémon side by side — base stats, types, abilities and moves — to decide which one earns a team slot.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const COMPARE_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I compare Pokémon?",
    a: "Press Add Pokémon and pick up to 6, alternate forms included. Each one gets its own column. Use the arrows on a column to move it left or right, the × to remove it, or Clear all to start over.",
  },
  {
    q: "What does it compare?",
    a: "Base stats with totals, abilities, egg groups and gender ratio, flavor data, height and weight, and the full moveset for your chosen game version. The best base stat in each row is highlighted in green so the winner stands out at a glance.",
  },
  {
    q: "Can I compare Pokémon sizes?",
    a: "Yes. Each column shows height and weight with bars scaled to the tallest and heaviest Pokémon in the comparison, and labels the tallest and heaviest of the bunch — so you can see at a glance which one is biggest.",
  },
  {
    q: "How do I compare movesets?",
    a: "Pick a game version from the Game version dropdown and scroll to the moveset in each column. Every move shows its type, power and category (Physical, Special or Status), with the total move count in the heading.",
  },
  {
    q: "Why are a Pokémon's moves missing?",
    a: "Two honest reasons. First, this site stores each Pokémon's full learnset but not which game version each move was learned in, so the moveset list is the same for every version you pick. Second, if a move is not in this site's stored learnset for that species, it simply does not appear — the list only shows what the data holds.",
  },
  {
    q: "Can I share a comparison?",
    a: "Yes. Press Share to copy a link that carries your Pokémon and your game version. Anyone opening the link sees exactly the same comparison, in the same order.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: COMPARE_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Compare Pokémon", item: `${base}/tools/compare-pokemon` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Compare Pokémon",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Compare Pokémon Side-by-Side | Random Pokémon Picker",
      url: `${base}/tools/compare-pokemon`,
    },
  ],
};

function parseSlugs(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0 && getPokemonBySlug(s))
    .slice(0, 6);
}

function parseVersion(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw && ALL_VERSION_IDS.has(raw)) return raw;
  return DEFAULT_VERSION_ID;
}

async function CompareSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const initialSlugs = parseSlugs(sp["pokemon"]);
  const initialVersionId = parseVersion(sp["version"]);

  return (
    <ComparePokemonClient
      initialSlugs={initialSlugs}
      initialVersionId={initialVersionId}
    />
  );
}

export default function ComparePokemonPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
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
          compare pokémon
        </span>
      </nav>

      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-b from-sky-100 to-white px-6 py-10 text-center dark:from-sky-950 dark:to-slate-900">
        <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-bold tracking-widest text-blue-700 uppercase dark:bg-blue-900 dark:text-blue-200">
          Side-by-side reference
        </span>
        <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          <span className="text-blue-600 dark:text-blue-400">compare</span>{" "}
          pokémon
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-300">
          Line up to 6 Pokémon side by side and see their stats, abilities,
          breeding details, size and full movesets for any game version.
        </p>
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
      />

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              Loading the comparison…
            </div>
          }
        >
          <CompareSection searchParams={searchParams} />
        </Suspense>
      </div>

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Compare Pokémon: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Line up to 6 Pokémon side by side: stats, abilities, breeding
          details, size and every move they learn. It is a full Pokémon
          comparison — a Pokémon stat comparison as well as a size, ability
          and moveset check — so the winner earns its team slot on evidence,
          not on looks.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={COMPARE_FAQS} />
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
                🧩
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Team Planner
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Build and analyze your perfect Pokémon team.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/tools/iv-calculator"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🧮
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  IV Calculator
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Calculate your Pokémon&apos;s IVs from in-game stats.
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
                  Fusion Generator
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Mix any two Pokémon into a new one with its own name, types, abilities and stats.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
