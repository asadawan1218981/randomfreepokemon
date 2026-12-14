import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import ToolShell from "@/components/tools/ToolShell";
import FusionGeneratorClient from "./FusionGeneratorClient";

export const metadata: Metadata = {
  title: "Pokémon Fusion Generator – Fuse Two Pokémon Free Online",
  description:
    "Fuse any two of 1,351 Pokémon and forms free online. See the new hybrid's name, types, abilities and stats instantly — no sign-up, no download.",
  alternates: { canonical: "/tools/fusion-generator" },
  openGraph: {
    title: "Pokémon Fusion Generator – Fuse Two Pokémon Free Online",
    description:
      "Fuse any two of 1,351 Pokémon and forms free online. See the new hybrid's name, types, abilities and stats instantly — no sign-up, no download.",
    type: "website",
    url: "/tools/fusion-generator",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/fusion-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Fusion Generator – Fuse Two Pokémon Free Online",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/fusion-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Fusion Generator – Fuse Two Pokémon Free Online",
      },
    ],
    title: "Pokémon Fusion Generator – Fuse Two Pokémon Free Online",
    description:
      "Fuse any two of 1,351 Pokémon and forms free online. See the new hybrid's name, types, abilities and stats instantly — no sign-up, no download.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FUSION_FAQS: { q: string; a: string }[] = [
  {
    q: "What is a Pokemon fusion generator?",
    a: "It is a free online tool that fuses any two Pokémon into one imaginary hybrid. Pick a Base Pokémon and a Secondary Pokémon, and the card displays both parents' official artwork side by side along with a mixed name, combined primary types, abilities, and weighted-average stats.",
  },
  {
    q: "How do I make a Pokemon fusion?",
    a: "Pick a Base Pokémon and a Secondary Pokémon using the parent pickers, and the fusion updates immediately. Press Swap to switch their order for a different hybrid, or click Random Fusion for a surprise pairing.",
  },
  {
    q: "Is this Pokemon fusion maker free?",
    a: "Yes. Every fusion is free, with no sign-up and no download. It works in your browser on phone, tablet and computer.",
  },
  {
    q: "What is the difference between a Pokemon combiner, merger and mixer?",
    a: "Nothing — they are different names for the same idea. Whether you call it a combiner, merger, mixer or fuser, the tool merges two Pokémon into one hybrid with a new name, combined types, abilities, and blended stats.",
  },
  {
    q: "Which generations can I fuse?",
    a: "All 1,351 Pokémon and forms from Gen 1 to Gen 9, including Mega Evolutions, Gigantamax forms, and regional variants — giving you over a million possible combinations to try.",
  },
  {
    q: "Is this a Pokemon sprite splice generator too?",
    a: "No — instead of splicing or recolouring sprites into a single image, the fusion card places both parents' official artwork side by side and calculates the hybrid's name, types, abilities, size, and stats in your browser. You can use the two artworks together as a starting point for fan art.",
  },
  {
    q: "Where can I find more Pokemon fusions?",
    a: "Press the Random Fusion button (or the re-roll button above either parent) to generate endless Pokémon fusions, or pick your own pair with the fusion generator. Every combination is free to try, as many times as you like.",
  },
  {
    q: "Is this a Pokemon fusion game?",
    a: "It works like an interactive fusion game in your browser: choose two Pokémon, fuse them, then try to build a stronger or funnier hybrid than your friends. No download is needed to play.",
  },
  {
    q: "Can I share my fusion?",
    a: "Yes. Press Share to copy a direct link containing both Pokémon (?pokemon-1= and ?pokemon-2= in the URL), so anyone opening it sees the exact same hybrid.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FUSION_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Fusion Generator", item: `${base}/tools/fusion-generator` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Pokémon Fusion Generator",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokémon Fusion Generator – Fuse Two Pokémon Free Online",
      url: `${base}/tools/fusion-generator`,
    },
  ],
};

function parseId(value: string | string[] | undefined): number | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return null;
  const n = parseInt(raw, 10);
  return Number.isNaN(n) ? null : n;
}

async function FusionSection({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const initialAId = parseId(sp["pokemon-1"]);
  const initialBId = parseId(sp["pokemon-2"]);

  return (
    <FusionGeneratorClient initialAId={initialAId} initialBId={initialBId} />
  );
}

export default function FusionGeneratorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <ToolShell
      name="pokemon fusion generator"
      description="Mix any two Pokémon into a brand-new hybrid — its own name, types, abilities and stats. Fan fun, not an official Pokémon."
    >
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
      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            Loading the fusion generator…
          </div>
        }
      >
        <FusionSection searchParams={searchParams} />
      </Suspense>

      <section className="mx-auto mt-14 max-w-3xl space-y-10">
        <div>
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            How to Fuse Two Pokemon
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Select a Base Pokémon and a Secondary Pokémon from the two parent
            pickers, and the hybrid updates instantly in the center card. Use
            Swap to reverse which Pokémon leads the name and stats.
          </p>
        </div>

        <div>
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Random Fusion — Surprise Pairings
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Click Random Fusion to roll two random entries from all 1,351
            Pokémon and forms across Gen 1 to Gen 9, or use the re-roll button
            above either slot to shuffle just one parent at a time.
          </p>
        </div>

        <div>
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Fusion Pokemon Maker: Name, Types and Blended Stats
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Every fusion combines the first part of the Base Pokémon&apos;s
            name with the second part of the Secondary Pokémon&apos;s name,
            pairs their primary types, gathers their abilities, averages height
            and weight, and blends stats with a 60/40 weighting toward the Base
            Pokémon while showing both official artworks side by side.
          </p>
        </div>

        <div>
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Pokemon Combiner and Merger — Same Tool, Every Name
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Whether you call it a Pokémon combiner, merger, mixer, or fuser,
            everything runs right in your browser with instant Share links
            (?pokemon-1= and ?pokemon-2=) and no sign-up required.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Mix any two Pokémon into a new one with its own name, types,
          abilities and stats.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={FUSION_FAQS} />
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
                  Build a team of six and check type coverage, weaknesses, and move synergy.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/type-chart"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📊
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Type Chart
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Check strengths, weaknesses, resistances, and dual-type matchups.
                </span>
              </span>
            </div>
          </Link>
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
                  Pokémon Smash or Pass
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Swipe through Pokémon one card at a time and track your smash rate.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/tools/nickname-generator"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                ✎
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Nickname Generator
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Find personalized nicknames for any Pokémon species.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
