import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import ToolShell from "@/components/tools/ToolShell";
import NicknameGeneratorClient from "./NicknameGeneratorClient";

export const metadata: Metadata = {
  title: "Pokemon Name Generator – Free Nickname Ideas for Your Team",
  description:
    "Free Pokemon nickname generator: get random funny, cool and themed names for your whole team in one click. No sign-up, no download.",
  alternates: { canonical: "/tools/nickname-generator" },
  openGraph: {
    title: "Pokemon Name Generator – Free Nickname Ideas for Your Team",
    description:
      "Free Pokemon nickname generator: get random funny, cool and themed names for your whole team in one click. No sign-up, no download.",
    type: "website",
    url: "/tools/nickname-generator",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/nickname-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Name Generator – Free Nickname Ideas for Your Team",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/nickname-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Name Generator – Free Nickname Ideas for Your Team",
      },
    ],
    title: "Pokemon Name Generator – Free Nickname Ideas for Your Team",
    description:
      "Free Pokemon nickname generator: get random funny, cool and themed names for your whole team in one click. No sign-up, no download.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const NICKNAME_FAQS: { q: string; a: string }[] = [
  {
    q: "What is a Pokemon name generator?",
    a: "A free online tool that suggests nickname ideas for your Pokemon. Pick a Pokemon, choose a style like funny or cool, and get fresh names in one click.",
  },
  {
    q: "How does this nickname generator pokemon tool work?",
    a: "Choose your Pokemon and pick a style tab (Cute, Cool, Funny, or Fierce), then click Shuffle names for more ideas until a name fits your Pokemon's personality.",
  },
  {
    q: "Can I use it as a pokemon trainer name generator?",
    a: "Yes. The same ideas work as trainer names — pick a style that matches your team and copy your favourite. It also works as a pokemon username generator, since every idea is short enough to copy as a username.",
  },
  {
    q: "How do I choose the best pokemon generator name for my team?",
    a: "Generate a few ideas, then keep the one that matches your Pokemon's type and personality. This name generator pokemon players use for whole teams lets you shuffle until a name fits.",
  },
  {
    q: "Is this name generator for pokemon free?",
    a: "Yes, completely free with no sign-up and no download. It works in your browser on phone, tablet and computer.",
  },
  {
    q: "Can I find names for Pokemon GO?",
    a: "Yes. Use the ideas as a pokemon go name generator for your buddy and gym defenders — short names fit best in Pokemon GO.",
  },
  {
    q: "Does it work as a fakemon name generator?",
    a: "Yes. Mix the generated ideas to name your own fan-made Fakemon and original creatures too.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: NICKNAME_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Nickname Generator", item: `${base}/tools/nickname-generator` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Pokémon Nickname Generator",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokemon Name Generator – Free Nickname Ideas for Your Team",
      url: `${base}/tools/nickname-generator`,
    },
  ],
};

export default function NicknameGeneratorPage() {
  return (
    <ToolShell
      name="pokemon name generator"
      description="Give your Pokémon a name with personality. Pick a species and get nickname ideas built from its own name, types and traits — all short enough to use in the game."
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
      <NicknameGeneratorClient />

      <section className="mx-auto mt-14 max-w-3xl space-y-10">
        <div>
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            How to Use This Pokemon Names Generator
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Click &ldquo;Select a Pokémon...&rdquo; to browse or search all 1,351
            entries by name or Pokédex number. Choose a species to generate 32
            nickname ideas — 8 in each style tab — then click Shuffle names
            any time or press Copy on your favourite.
          </p>
        </div>

        <div>
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Nickname Ideas for Every Pokemon
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Every list is tailored to that Pokémon&apos;s own name, types,
            strongest stat, size, colour, and status from Gen 1 to Gen 9
            (including Mega Evolutions, regional forms, and Gigantamax forms),
            and every suggestion stays at 12 characters or fewer so it fits
            in-game.
          </p>
        </div>

        <div>
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Funny, Cool and Themed Nicknames
          </h2>
          <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
            Switch between Cute, Cool, Funny, and Fierce tabs to match your
            partner or build a cohesive theme for your whole team of six.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Frequently Asked Questions
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Pick a Pokémon and get a long list of nickname ideas made for that
          species. Every Pokémon nickname here is 12 characters or fewer, so
          it fits the name limit in the games.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={NICKNAME_FAQS} />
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
                  Build your team of six and balance types before naming them.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/tools/favorite-picker"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                ❤️
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Favorite Picker
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Rank your favourite Pokémon in head-to-head rounds.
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
                🔀
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Fusion Generator
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Create unique Pokémon by combining two different species.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/blog/pokemon-name-generator"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📖
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokemon Name Generator Guide
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Tips for naming your whole team, Fakemon, and Pokémon GO buddies.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
