import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Credits — Random Pokémon Picker",
  description:
    "Credits for the Random Pokémon Picker: PokéAPI for Pokémon data, Pokémon Showdown for team data, and Nintendo, Game Freak and The Pokémon Company.",
  alternates: { canonical: "/credits" },
  openGraph: {
    title: "Credits — Random Pokémon Picker",
    description: "Credits for the Random Pokémon Picker: PokéAPI for Pokémon data, Pokémon Showdown for team data, and Nintendo, Game Freak and The Pokémon Company.",
    type: "website",
    url: "/credits",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/credits.jpg`,
        width: 1200,
        height: 630,
        alt: "Credits — Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/credits.jpg`,
        width: 1200,
        height: 630,
        alt: "Credits — Random Pokémon Picker",
      },
    ],
    title: "Credits — Random Pokémon Picker",
    description: "Credits for the Random Pokémon Picker: PokéAPI for Pokémon data, Pokémon Showdown for team data, and Nintendo, Game Freak and The Pokémon Company.",
  },
  robots: { index: true, follow: true },
};

function CreditLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium underline"
    >
      {children}
    </a>
  );
}

const base = siteUrl.replace(/\/+$/, "");

const pageSchemaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
        { "@type": "ListItem", position: 2, name: "Credits", item: `${base}/credits` },
      ],
    },
    {
      "@type": "WebPage",
      "@id": `${base}/credits`,
      url: `${base}/credits`,
      name: "Credits — Random Pokémon Picker",
      description: "Credits for the Random Pokémon Picker: PokéAPI for Pokémon data, Pokémon Showdown for team data, and Nintendo, Game Freak and The Pokémon Company.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};

export default function CreditsPage() {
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
        <span aria-current="page">credits</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">credits</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        this site would not exist without the open data and tools made by the
        pokémon community. thank you to everyone below.
      </p>

      <div className="mt-6 space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">pokéapi</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            all pokémon data on this site — names, stats, types, abilities,
            evolutions, sprites and cries — comes from{" "}
            <CreditLink href="https://pokeapi.co">pokéapi</CreditLink>, the
            free and open pokémon rest api. the data is baked into the site at
            build time, so nothing is fetched live while you browse.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
            <li>
              <CreditLink href="https://github.com/PokeAPI/api-data">
                PokeAPI/api-data
              </CreditLink>{" "}
              — the pokémon data itself
            </li>
            <li>
              <CreditLink href="https://github.com/PokeAPI/sprites">
                PokeAPI/sprites
              </CreditLink>{" "}
              — pokémon sprites and artwork
            </li>
            <li>
              <CreditLink href="https://github.com/PokeAPI/cries">
                PokeAPI/cries
              </CreditLink>{" "}
              — pokémon cries
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">pokémon showdown</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            team planner data comes from{" "}
            <CreditLink href="https://pokemonshowdown.com">
              pokémon showdown
            </CreditLink>
            , the community battle simulator, and its open data repository{" "}
            <CreditLink href="https://github.com/smogon/pokemon-showdown">
              smogon/pokemon-showdown
            </CreditLink>
            .
          </p>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">pokémon itself</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            pokémon, pokémon character names and all related artwork are
            trademarks of nintendo, game freak, and the pokémon company. this
            is a non-commercial fan project, not affiliated with, endorsed by,
            or connected to any of them. all credit for the world of pokémon
            belongs to its creators.
          </p>
        </section>
      </div>
    </div>
  );
}
