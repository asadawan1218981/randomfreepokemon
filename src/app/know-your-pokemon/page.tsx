import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import PokemonGrid from "./PokemonGrid";

export const metadata: Metadata = {
  title: "Know Your Pokémon — Pokédex",
  description:
    "Browse every Pokémon in the Pokédex — search by name or type and filter by generation, from Kanto to Paldea.",
  alternates: { canonical: "/know-your-pokemon" },
  openGraph: {
    title: "Know Your Pokémon — Pokédex",
    description: "Browse every Pokémon in the Pokédex — search by name or type and filter by generation, from Kanto to Paldea.",
    type: "website",
    url: "/know-your-pokemon",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/know-your-pokemon.jpg`,
        width: 1200,
        height: 630,
        alt: "Know Your Pokémon — Pokédex",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/know-your-pokemon.jpg`,
        width: 1200,
        height: 630,
        alt: "Know Your Pokémon — Pokédex",
      },
    ],
    title: "Know Your Pokémon — Pokédex",
    description: "Browse every Pokémon in the Pokédex — search by name or type and filter by generation, from Kanto to Paldea.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Know Your Pokémon", item: `${base}/know-your-pokemon` },
  ],
};


const collectionJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name: "Know Your Pokémon — Pokédex",
      url: `${base}/know-your-pokemon`,
    },
    {
      "@type": "WebPage",
      name: "Know Your Pokémon — Pokédex",
      url: `${base}/know-your-pokemon`,
    },
  ],
};


export default function KnowYourPokemonPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <nav aria-label="breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">know your pokémon</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">know your pokémon</h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        every pokémon in the pokédex, from bulbasaur to the newest discoveries
        in paldea. search by name or type, filter by generation, and open any
        card to see its stats, abilities, evolutions and cry.
      </p>

      <h2 className="mt-6 text-2xl font-bold text-slate-900 dark:text-white">
        search and filter the pokédex
      </h2>

      <div className="mt-6">
        <PokemonGrid />
      </div>
    </div>
  );
}
