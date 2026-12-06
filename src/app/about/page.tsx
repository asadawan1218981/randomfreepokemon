import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About — Random Pokémon Picker",
  description:
    "About the Random Pokémon Picker: a fan-made tool for discovering random Pokémon, built by fans with data from PokéAPI.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About — Random Pokémon Picker",
    description: "About the Random Pokémon Picker: a fan-made tool for discovering random Pokémon, built by fans with data from PokéAPI.",
    type: "website",
    url: "/about",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/about.jpg`,
        width: 1200,
        height: 630,
        alt: "About — Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/about.jpg`,
        width: 1200,
        height: 630,
        alt: "About — Random Pokémon Picker",
      },
    ],
    title: "About — Random Pokémon Picker",
    description: "About the Random Pokémon Picker: a fan-made tool for discovering random Pokémon, built by fans with data from PokéAPI.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const pageSchemaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
        { "@type": "ListItem", position: 2, name: "About", item: `${base}/about` },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${base}/about`,
      url: `${base}/about`,
      name: "About — Random Pokémon Picker",
      description: "About the Random Pokémon Picker: a fan-made tool for discovering random Pokémon, built by fans with data from PokéAPI.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchemaJsonLd) }}
      />
      <nav aria-label="breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">about</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">about</h1>

      <div className="mt-6 space-y-5 text-slate-600 dark:text-slate-300">
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          what the site is
        </h2>
        <p>
          the random pokémon picker is a small fan-made tool with one simple
          job: help you discover pokémon you might never have met otherwise.
          pick a random pokémon, filter by type, generation, region, stats or
          nature, build a team, spin the wheel, or test yourself with a quiz —
          and when a pokémon catches your eye, open its pokédex page to learn
          everything about it.
        </p>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          where the data comes from
        </h2>
        <p>
          the site is built by fans, for fans. all pokémon data — names,
          stats, types, abilities, evolutions, sprites and cries — comes from{" "}
          <a
            href="https://pokeapi.co"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            pokéapi
          </a>
          , the open pokémon data api, and is stored inside the site so every
          search, filter and spin is instant, with no waiting on a server.
          team-building data comes from pokémon showdown.
        </p>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          a non-commercial fan project
        </h2>
        <p>
          this is a non-commercial fan project. it is not affiliated with,
          endorsed by, or connected to nintendo, game freak, or the pokémon
          company. pokémon and all related names, images and characters are
          trademarks of their respective owners.
        </p>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          spot a mistake or have an idea?
        </h2>
        <p>
          if you spot a mistake in the data or have an idea for a new tool,{" "}
          <Link href="/contact" className="underline">
            get in touch
          </Link>{" "}
          — we read every message.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { n: "1,025", label: "pokémon in the pokédex" },
          { n: "1,351", label: "entries, counting every form" },
          { n: "9", label: "generations, kanto to paldea" },
        ].map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-2xl font-bold">{s.n}</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {s.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
