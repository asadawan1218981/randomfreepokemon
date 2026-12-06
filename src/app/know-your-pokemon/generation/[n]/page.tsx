import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { allPokemon } from "@/lib/data-full";
import { formatDexNumber, prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";

const GENERATIONS: { n: number; region: string; roman: string }[] = [
  { n: 1, region: "Kanto", roman: "I" },
  { n: 2, region: "Johto", roman: "II" },
  { n: 3, region: "Hoenn", roman: "III" },
  { n: 4, region: "Sinnoh", roman: "IV" },
  { n: 5, region: "Unova", roman: "V" },
  { n: 6, region: "Kalos", roman: "VI" },
  { n: 7, region: "Alola", roman: "VII" },
  { n: 8, region: "Galar", roman: "VIII" },
  { n: 9, region: "Paldea", roman: "IX" },
];

export function generateStaticParams() {
  return GENERATIONS.map((g) => ({ n: String(g.n) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ n: string }>;
}): Promise<Metadata> {
  const { n } = await params;
  const gen = GENERATIONS.find((g) => g.n === Number(n));
  if (!gen) return { title: "Generation not found — Know Your Pokémon" };
  return {
    title: `Generation ${gen.roman} Pokémon (${gen.region}) — Know Your Pokémon`,
    description: `Every Pokémon introduced in generation ${gen.roman} in the ${gen.region} region, with stats, types and evolutions.`,
    alternates: { canonical: `/know-your-pokemon/generation/${gen.n}` },
    openGraph: {
      title: `Generation ${gen.roman} Pokémon (${gen.region}) — Know Your Pokémon`,
      description: `Every Pokémon introduced in generation ${gen.roman} in the ${gen.region} region, with stats, types and evolutions.`,
      type: "website",
      url: `/know-your-pokemon/generation/${gen.n}`,
      siteName: "Random Pokémon Picker",
      images: [
        {
          url: `${siteUrl.replace(/\/+$/, "")}/og-images/generation-${gen.n}.jpg`,
          width: 1200,
          height: 630,
          alt: `Generation ${gen.roman} Pokémon (${gen.region}) — Know Your Pokémon`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: [
        {
          url: `${siteUrl.replace(/\/+$/, "")}/og-images/generation-${gen.n}.jpg`,
          width: 1200,
          height: 630,
          alt: `Generation ${gen.roman} Pokémon (${gen.region}) — Know Your Pokémon`,
        },
      ],
      title: `Generation ${gen.roman} Pokémon (${gen.region}) — Know Your Pokémon`,
      description: `Every Pokémon introduced in generation ${gen.roman} in the ${gen.region} region, with stats, types and evolutions.`,
    },
    robots: { index: true, follow: true },
  };
}

export default async function GenerationPage({
  params,
}: {
  params: Promise<{ n: string }>;
}) {
  const { n } = await params;
  const gen = GENERATIONS.find((g) => g.n === Number(n));
  if (!gen) notFound();

  const list = allPokemon
    .filter((p) => p.isDefault && p.generation === gen.n)
    .sort((a, b) => a.id - b.id);
  const prev = GENERATIONS.find((g) => g.n === gen.n - 1) ?? null;
  const next = GENERATIONS.find((g) => g.n === gen.n + 1) ?? null;

  const base = siteUrl.replace(/\/+$/, "");
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
      { "@type": "ListItem", position: 2, name: "Know Your Pokémon", item: `${base}/know-your-pokemon` },
      { "@type": "ListItem", position: 3, name: `Generation ${gen.roman}`, item: `${base}/know-your-pokemon/generation/${gen.n}` },
    ],
  };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `Generation ${gen.roman} Pokémon (${gen.region}) — Know Your Pokémon`,
        url: `${base}/know-your-pokemon/generation/${gen.n}`,
      },
      {
        "@type": "WebPage",
        name: `Generation ${gen.roman} Pokémon (${gen.region}) — Know Your Pokémon`,
        url: `${base}/know-your-pokemon/generation/${gen.n}`,
      },
    ],
  };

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
        <Link href="/know-your-pokemon" className="hover:underline">
          know your pokémon
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">generation {gen.roman}</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">
        generation {gen.roman} pokémon
      </h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        {list.length} pokémon introduced in the {gen.region} region. tap any
        card to open its full pokédex page.
      </p>

      <h2 className="mt-8 text-2xl font-bold text-slate-900 dark:text-white">
        all generation {gen.roman} pokémon from {gen.region}
      </h2>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/know-your-pokemon/${p.slug}`}
              className="block rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              {p.sprites.official ? (
                <img
                  src={p.sprites.official}
                  alt={prettyName(p.name)}
                  loading="lazy"
                  width={120}
                  height={120}
                  className="mx-auto h-28 w-28 object-contain"
                />
              ) : null}
              <span className="mt-1 block text-xs text-slate-400 dark:text-slate-500">
                {formatDexNumber(p.id)}
              </span>
              <span className="block truncate font-semibold">
                {prettyName(p.name)}
              </span>
              <span className="mt-1.5 flex flex-wrap justify-center gap-1">
                {p.types.map((t) => (
                  <span
                    key={t}
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${typeBadgeClass(t)}`}
                  >
                    {t}
                  </span>
                ))}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <nav
        aria-label="other generations"
        className="mt-8 flex items-center justify-between gap-4"
      >
        {prev ? (
          <Link
            href={`/know-your-pokemon/generation/${prev.n}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            ← generation {prev.roman} · {prev.region}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/know-your-pokemon/generation/${next.n}`}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            generation {next.roman} · {next.region} →
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
