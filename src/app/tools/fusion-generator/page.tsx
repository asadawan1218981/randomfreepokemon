import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import ToolShell from "@/components/tools/ToolShell";
import FusionGeneratorClient from "./FusionGeneratorClient";

export const metadata: Metadata = {
  title: "Pokémon Fusion Generator | Fuse Two Pokémon",
  description:
    "Fuse any two Pokémon with the Pokémon Fusion Generator and see their combined design, types and stats. Try classic pairs or random fusions — free, no sign-up.",
  alternates: { canonical: "/tools/fusion-generator" },
  openGraph: {
    title: "Pokémon Fusion Generator | Fuse Two Pokémon",
    description: "Fuse any two Pokémon with the Pokémon Fusion Generator and see their combined design, types and stats. Try classic pairs or random fusions — free, no sign-up.",
    type: "website",
    url: "/tools/fusion-generator",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/fusion-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Fusion Generator | Fuse Two Pokémon",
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
        alt: "Pokémon Fusion Generator | Fuse Two Pokémon",
      },
    ],
    title: "Pokémon Fusion Generator | Fuse Two Pokémon",
    description: "Fuse any two Pokémon with the Pokémon Fusion Generator and see their combined design, types and stats. Try classic pairs or random fusions — free, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FUSION_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the Fusion Generator?",
    a: "Choose a Base Pokémon and a Secondary Pokémon, or press Random Fusion to pick both at once. The fusion appears in the middle with its name, types, abilities, height, weight and stats. The shuffle button above either side re-rolls just that Pokémon, and Swap switches the two.",
  },
  {
    q: "How do Pokémon fusions work?",
    a: "A fusion blends two Pokémon into one imaginary hybrid. It takes its name from both parents, its types from their primary types, its abilities from both of them, and its size and stats from the average of the two. None of this exists in the games — it is pure fan fun.",
  },
  {
    q: "How are a fusion's stats calculated?",
    a: "Each stat is a weighted average of the two parents, leaning toward the base Pokémon (about 60/40), rounded to the nearest whole number. The three numbers beside each bar are the base parent's stat, the fusion's stat, and the secondary parent's stat.",
  },
  {
    q: "Does the order of the two Pokémon matter?",
    a: "Yes. The base Pokémon contributes the first half of the name, its hidden ability, and most of the stats; the secondary contributes the second half of the name and its primary type. Swap them and you get a different fusion.",
  },
  {
    q: "Does it draw a fused picture?",
    a: "No. The fusion card shows both parents' official artwork side by side — no new picture is drawn. The fusion itself is imaginary, so use the two artworks as a starting point for your own fan art.",
  },
  {
    q: "What does a fusion sound like?",
    a: "Press Play Cry to hear the base Pokémon's cry. There is no mixed cry — a fusion's voice is left to your imagination.",
  },
  {
    q: "Which Pokémon can I fuse?",
    a: "Any two Pokémon in the Pokédex, including alternate forms like Mega Evolutions, Gigantamax forms and regional variants. Pick any two and the fusion is made on the spot.",
  },
  {
    q: "How do I share a fusion?",
    a: "Press Share to copy a link to your fusion. The link carries both Pokémon in the address (?pokemon-1= and ?pokemon-2=), so anyone opening it sees exactly the same fusion.",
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
      name: "Pokémon Fusion Generator | Fuse Two Pokémon",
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
      name="pokémon fusion generator"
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

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Fusion Generator: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Mix any two Pokémon into a new one with its own name, types,
          abilities and stats. Think of it as a Pokémon combiner: pick the
          two parents, and the fusion takes its name, types and look from
          both.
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
            href="/"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎲
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Random Pokémon Picker
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Roll a random team with the filters you choose.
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
