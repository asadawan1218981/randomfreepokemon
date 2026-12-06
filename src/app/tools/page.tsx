import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import ToolShell from "@/components/tools/ToolShell";

export const metadata: Metadata = {
  title: "Pokémon Tools | Random Pokémon Picker",
  description:
    "Every free Pokémon tool in one place — random generator, team planner, fusion generator, favorite picker, IV and breeding calculators, nickname generator.",
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "Pokémon Tools | Random Pokémon Picker",
    description: "Every free Pokémon tool in one place — random generator, team planner, fusion generator, favorite picker, IV and breeding calculators, nickname generator.",
    type: "website",
    url: "/tools",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/tools.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Tools | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/tools.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Tools | Random Pokémon Picker",
      },
    ],
    title: "Pokémon Tools | Random Pokémon Picker",
    description: "Every free Pokémon tool in one place — random generator, team planner, fusion generator, favorite picker, IV and breeding calculators, nickname generator.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Tools", item: `${base}/tools` },
  ],
};

const itemListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Pokémon Wheel", url: `${base}/tools/pokemon-wheel` },
    { "@type": "ListItem", position: 2, name: "Team Planner", url: `${base}/tools/team-planner` },
    { "@type": "ListItem", position: 3, name: "Breeding Calculator", url: `${base}/tools/breeding-calculator` },
    { "@type": "ListItem", position: 4, name: "Fusion Generator", url: `${base}/tools/fusion-generator` },
    { "@type": "ListItem", position: 5, name: "Favorite Picker", url: `${base}/tools/favorite-picker` },
    { "@type": "ListItem", position: 6, name: "Nickname Generator", url: `${base}/tools/nickname-generator` },
    { "@type": "ListItem", position: 7, name: "IV Calculator", url: `${base}/tools/iv-calculator` },
    { "@type": "ListItem", position: 8, name: "Compare Pokémon", url: `${base}/tools/compare-pokemon` },
    { "@type": "ListItem", position: 9, name: "Random Type Generator", url: `${base}/tools/random-type-generator` },
    { "@type": "ListItem", position: 10, name: "Learn the ABC with Pokémon", url: `${base}/tools/pokemon-alphabet` },
  ],
};


const collectionJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Pokémon Tools | Random Pokémon Picker",
      url: `${base}/tools`,
    },
    {
      "@type": "WebPage",
      name: "Pokémon Tools | Random Pokémon Picker",
      url: `${base}/tools`,
    },
  ],
};


const TOOLS = [
  {
    slug: "pokemon-wheel",
    name: "pokémon wheel",
    description:
      "Spin a colourful wheel over 1,025 Pokémon. Filter by generation, type, evolution stage and starters — or spin a whole team of six.",
  },
  {
    slug: "team-planner",
    name: "team planner",
    description:
      "Build a team of six with abilities, items and moves. Check type coverage, defensive weaknesses, EV and Tera suggestions, then export your team.",
  },
  {
    slug: "breeding-calculator",
    name: "breeding calculator",
    description:
      "Check whether two Pokémon can breed, which egg groups they share, their gender ratios and the baby form of the pair.",
  },
  {
    slug: "fusion-generator",
    name: "fusion generator",
    description:
      "Fuse two Pokémon into one fun hybrid — a blended name, combined types and averaged base stats. Fan fun, not official Pokémon.",
  },
  {
    slug: "favorite-picker",
    name: "favorite picker",
    description:
      "Pick your favorite Pokémon of every type in every generation for the Ultimate Chart — or rank your favorites in a tournament. Everything saves in your browser.",
  },
  {
    slug: "nickname-generator",
    name: "nickname generator",
    description:
      "Cool, cute, funny or tough nicknames for any Pokémon — copy your favourite with one click and regenerate as many as you like.",
  },
  {
    slug: "iv-calculator",
    name: "iv calculator",
    description:
      "Estimate a Pokémon's IVs from its level, nature, EVs and observed stats — or work the other way and see the stats your IVs give.",
  },
  {
    slug: "compare-pokemon",
    name: "compare pokémon",
    description:
      "Put two Pokémon side by side: base stats, totals and a type matchup summary showing what each resists and is weak to.",
  },
  {
    slug: "random-type-generator",
    name: "random type generator",
    description:
      "Roll a random type out of the 18 and see its offensive strengths and defensive weaknesses, resistances and immunities.",
  },
  {
    slug: "pokemon-alphabet",
    name: "learn the abc with pokémon",
    description:
      "Learn the ABC with cute Pokémon — A is for Abra, B is for Bulbasaur, all the way to Z. Tap any letter to see its Pokémon and hear its cry.",
  },
];

export default function ToolsPage() {
  return (
    <ToolShell
      name="pokémon tools"
      description="Free tools for trainers: spin, plan, breed, fuse, compare and more — all running instantly on data stored on this site, with no sign-up and no waiting."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {TOOLS.map((tool, i) => (
          <Link
            key={`${tool.slug}-${i}`}
            href={`/tools/${tool.slug}`}
            className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-500"
          >
            <h2 className="text-lg font-bold lowercase text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
              {tool.name}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {tool.description}
            </p>
            <span className="mt-3 inline-block text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              Open tool →
            </span>
          </Link>
        ))}
      </div>
    </ToolShell>
  );
}
