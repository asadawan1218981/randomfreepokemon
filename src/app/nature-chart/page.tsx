import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import { allNatures } from "@/lib/data";
import { prettyName } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pokémon Nature Chart | All 25 Natures & Effects",
  description:
    "Every Pokémon nature in one chart — see which stat each of the 25 natures raises and lowers, and find the best nature for your Pokémon. Free, no sign-up.",
  alternates: { canonical: "/nature-chart" },
  openGraph: {
    title: "Pokémon Nature Chart | All 25 Natures & Effects",
    description: "Every Pokémon nature in one chart — see which stat each of the 25 natures raises and lowers, and find the best nature for your Pokémon. Free, no sign-up.",
    type: "website",
    url: "/nature-chart",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/nature-chart.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Nature Chart | All 25 Natures & Effects",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/nature-chart.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Nature Chart | All 25 Natures & Effects",
      },
    ],
    title: "Pokémon Nature Chart | All 25 Natures & Effects",
    description: "Every Pokémon nature in one chart — see which stat each of the 25 natures raises and lowers, and find the best nature for your Pokémon. Free, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Nature Chart", item: `${base}/nature-chart` },
  ],
};

// Every answer is verified against the copy on this page: 25 natures,
// +10% / -10% stat effects, the five neutral natures, natures never changing,
// and the Everstone breeding rule.
const NATURE_FAQS: { q: string; a: string }[] = [
  {
    q: "What does a Pokémon's nature do?",
    a: "Every Pokémon has one of 25 natures. Every nature except five neutral ones raises one stat by 10% and lowers another by 10%. A nature never changes HP, and it applies on top of a Pokémon's IVs and EVs — so picking the right nature is one of the cheapest ways to make a Pokémon stronger.",
  },
  {
    q: "Which natures are neutral?",
    a: "Five natures are neutral: bashful, docile, hardy, quirky and serious. They raise and lower nothing.",
  },
  {
    q: "What is the best nature for a physical attacker?",
    a: "Physical attackers usually want adamant or jolly. Adamant raises Attack and lowers Special Attack.",
  },
  {
    q: "What is the best nature for a special attacker?",
    a: "Special attackers usually want modest or timid.",
  },
  {
    q: "Can I change my Pokémon's nature?",
    a: "No. A Pokémon's displayed nature never changes. Since Generation 8, a Mint changes the nature's stat effects instead — the Pokémon keeps its original nature, but its stats behave as if it had the Mint's nature.",
  },
  {
    q: "How do I pass a nature on when breeding?",
    a: "When breeding, give a parent an Everstone to pass its nature to the egg every time.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: NATURE_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: { "@type": "Answer", text: faq.a },
  })),
};

const natureChartSchemaJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${base}/nature-chart`,
      url: `${base}/nature-chart`,
      name: "Pokémon Nature Chart | All 25 Natures & Effects",
      description:
        "Every Pokémon nature in one chart — see which stat each of the 25 natures raises and lowers, and find the best nature for your Pokémon. Free, no sign-up.",
      isPartOf: {
        "@type": "WebSite",
        "@id": `${base}/`,
        name: "Random Pokémon Picker",
        url: `${base}/`,
      },
    },
  ],
};


function statLabel(stat: string | null): string {
  if (!stat) return "—";
  return prettyName(stat.replace("-", " "));
}

export default function NatureChartPage() {
  const natures = [...allNatures].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(natureChartSchemaJsonLd) }}
      />
      <nav aria-label="breadcrumb" className="text-sm text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          home
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">nature chart</span>
      </nav>

      <h1 className="mt-4 text-3xl font-bold sm:text-4xl">nature chart</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">
        every pokémon has a nature, and every nature (except five neutral
        ones) raises one stat by 10% and lowers another by 10%. a nature never
        changes hp, and it applies on top of a pokémon&apos;s ivs and evs — so
        picking the right nature is one of the cheapest ways to make a pokémon
        stronger.
      </p>

      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold">how natures work</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>
            a nature boosts one stat and lowers a different one — for example,
            adamant raises attack and lowers special attack.
          </li>
          <li>
            five natures are neutral: bashful, docile, hardy, quirky and
            serious raise and lower nothing.
          </li>
          <li>
            natures are set when a pokémon is encountered or hatched, and the
            displayed nature never changes afterwards. since generation 8, a
            mint changes the nature's stat effects instead — the pokémon keeps
            its original nature, but its stats behave as if it had the mint's
            nature.
          </li>
          <li>
            when breeding, give a parent an everstone to pass its nature to the
            egg every time.
          </li>
          <li>
            physical attackers usually want adamant or jolly; special attackers
            usually want modest or timid; walls usually want bold, calm or
            impish.
          </li>
        </ul>
      </section>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 shadow-sm dark:border-slate-800">
        <table className="min-w-full border-collapse bg-white text-sm dark:bg-slate-900">
          <caption className="sr-only">
            all 25 pokémon natures with the stat each one increases and decreases
          </caption>
          <thead>
            <tr className="bg-slate-100 text-left dark:bg-slate-800">
              <th scope="col" className="px-4 py-3 font-semibold">nature</th>
              <th scope="col" className="px-4 py-3 font-semibold">increases (+10%)</th>
              <th scope="col" className="px-4 py-3 font-semibold">decreases (−10%)</th>
            </tr>
          </thead>
          <tbody>
            {natures.map((n) => {
              const neutral = !n.increasedStat && !n.decreasedStat;
              return (
                <tr
                  key={n.name}
                  className="border-t border-slate-100 dark:border-slate-800"
                >
                  <td className="px-4 py-2.5 font-medium capitalize">
                    {n.name}
                    {neutral ? (
                      <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        neutral
                      </span>
                    ) : null}
                  </td>
                  <td className="px-4 py-2.5 capitalize">
                    {n.increasedStat ? (
                      <span className="font-medium text-green-700 dark:text-green-400">
                        {statLabel(n.increasedStat)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-2.5 capitalize">
                    {n.decreasedStat ? (
                      <span className="font-medium text-red-700 dark:text-red-400">
                        {statLabel(n.decreasedStat)}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        want to see which natures your favourite pokémon can have, and how they
        change its stats? open its{" "}
        <Link href="/know-your-pokemon" className="underline">
          pokédex page
        </Link>{" "}
        and try the picker with a nature filter.
      </p>

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Frequently asked questions
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          How natures change your Pokémon&apos;s stats, which natures are
          neutral, and how to get the nature you want.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={NATURE_FAQS} />
        </div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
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
                  See the full type chart.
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
                  Check your Pokémon&apos;s IVs.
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
                  Check whether two Pokémon can breed.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
