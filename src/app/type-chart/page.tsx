import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import TypeChartClient from "@/components/type-chart/TypeChartClient";
import TypeChartFaq from "@/components/type-chart/TypeChartFaq";
import { TYPE_CHART_FAQS } from "@/lib/type-chart";

export const metadata: Metadata = {
  title: "Pokémon Type Chart — All 18 Types, Strengths & Weaknesses",
  description:
    "The complete Pokémon type chart: all 18 types, attacking and defending views, dual-type analysis showing 4×, 2×, 1×, ½×, ¼× or 0× damage.",
  alternates: { canonical: "/type-chart" },
  openGraph: {
    title: "Pokémon Type Chart — All 18 Types, Strengths & Weaknesses",
    description: "The complete Pokémon type chart: all 18 types, attacking and defending views, dual-type analysis showing 4×, 2×, 1×, ½×, ¼× or 0× damage.",
    type: "website",
    url: "/type-chart",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/type-chart.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Type Chart — All 18 Types, Strengths & Weaknesses",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/type-chart.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Type Chart — All 18 Types, Strengths & Weaknesses",
      },
    ],
    title: "Pokémon Type Chart — All 18 Types, Strengths & Weaknesses",
    description: "The complete Pokémon type chart: all 18 types, attacking and defending views, dual-type analysis showing 4×, 2×, 1×, ½×, ¼× or 0× damage.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: TYPE_CHART_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 2, name: "Type Chart", item: `${base}/type-chart` },
  ],
};

// The 18 Pokémon types, in the same order as data/types.json.
const TYPE_NAMES = [
  "Bug",
  "Dark",
  "Dragon",
  "Electric",
  "Fairy",
  "Fighting",
  "Fire",
  "Flying",
  "Ghost",
  "Grass",
  "Ground",
  "Ice",
  "Normal",
  "Poison",
  "Psychic",
  "Rock",
  "Steel",
  "Water",
];

const typeChartSchemaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "DefinedTermSet",
      "@id": `${base}/type-chart#types`,
      url: `${base}/type-chart`,
      name: "Pokémon Type Chart",
      description:
        "The 18 Pokémon types and how they match up against each other.",
      hasDefinedTerm: TYPE_NAMES.map((name) => ({
        "@type": "DefinedTerm",
        name,
        inDefinedTermSet: `${base}/type-chart#types`,
      })),
    },
    {
      "@type": "WebPage",
      "@id": `${base}/type-chart`,
      url: `${base}/type-chart`,
      name: "Pokémon Type Chart — All 18 Types, Strengths & Weaknesses",
      description:
        "The complete Pokémon type chart: all 18 types, attacking and defending views, dual-type analysis showing 4×, 2×, 1×, ½×, ¼× or 0× damage.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};

export default function TypeChartPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(typeChartSchemaJsonLd) }}
      />
      <nav aria-label="breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">type chart</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">type chart</h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        every attacking type against every defending type. a cell shows how much
        damage an attack of that type deals — 2 is super effective, ½ is not very
        effective, and 0 means the attack does nothing at all. switch views,
        flip the perspective, or pick two types below to see a defensive profile.
      </p>

      <TypeChartClient />

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          How to Read the Type Chart
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          What each type hits hard, what resists it, and what it&rsquo;s immune to.
        </p>
        <div className="mt-6">
          <TypeChartFaq />
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl pb-4">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Check out these other helpful Pokémon resources
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link
            href="/tools/random-type-generator"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-red-400 dark:border-slate-700 dark:bg-slate-900"
          >
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Random Type Generator
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Roll a random type out of the 18 — with its full offensive and defensive profile, so you know exactly what it hits hard and what hits it hard.
            </p>
          </Link>
          <Link
            href="/nature-chart"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-red-400 dark:border-slate-700 dark:bg-slate-900"
          >
            <h3 className="font-semibold text-slate-900 dark:text-white">Nature Chart</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Learn how natures affect Pokémon stats and preferences.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
