import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import ToolShell from "@/components/tools/ToolShell";
import NicknameGeneratorClient from "./NicknameGeneratorClient";

export const metadata: Metadata = {
  title: "Pokémon Nickname Generator | Pokémon Name Ideas",
  description:
    "Give any Pokémon a nickname that fits with the Pokémon Nickname Generator — funny, cool and themed Pokémon nickname ideas in one click. Free, no sign-up.",
  alternates: { canonical: "/tools/nickname-generator" },
  openGraph: {
    title: "Pokémon Nickname Generator | Pokémon Name Ideas",
    description: "Give any Pokémon a nickname that fits with the Pokémon Nickname Generator — funny, cool and themed Pokémon nickname ideas in one click. Free, no sign-up.",
    type: "website",
    url: "/tools/nickname-generator",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/nickname-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Nickname Generator | Pokémon Name Ideas",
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
        alt: "Pokémon Nickname Generator | Pokémon Name Ideas",
      },
    ],
    title: "Pokémon Nickname Generator | Pokémon Name Ideas",
    description: "Give any Pokémon a nickname that fits with the Pokémon Nickname Generator — funny, cool and themed Pokémon nickname ideas in one click. Free, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const NICKNAME_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the Nickname Generator?",
    a: "Click the “Select a Pokémon...” box — the whole Pokédex list opens straight away, no typing needed. You can also search by name or Pokédex number. Pick a Pokémon and its nicknames appear below, sorted into tabs, each with a short note on why it fits. Press the copy button next to a name to copy it.",
  },
  {
    q: "What kinds of nicknames are there?",
    a: "Four kinds: Cute for sweet, cuddly names; Cool for sleek, confident ones; Funny for silly, memorable ones; and Fierce for bold, battle-ready ones. Every tab is built from the same Pokémon, so the same species gets a different flavour in each tab.",
  },
  {
    q: "How many nicknames does each Pokémon get?",
    a: "32 ideas per Pokémon — 8 in each of the four tabs. Press “Shuffle names” and you get 8 fresh ones in every tab, as many times as you like.",
  },
  {
    q: "Will the nicknames fit in the game?",
    a: "Yes. Every nickname is 12 characters or fewer, which is the limit the games allow for a nickname. The generator checks the length before a name is ever shown, so nothing you copy will be too long to use.",
  },
  {
    q: "Are the nicknames made for each Pokémon?",
    a: "Yes. Each list is built from that Pokémon's own name, types, size, strongest stat, colour, category and special status — a baby, a Legendary, a starter and so on — so Bulbasaur's names are nothing like Charizard's.",
  },
  {
    q: "Does it cover every Pokémon?",
    a: "Yes. All 1,351 entries in the Pokédex — the 1,025 species plus alternate forms like Mega Evolutions, regional variants and Gigantamax forms — each get their own nickname list.",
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
      name: "Pokémon Nickname Generator | Pokémon Name Ideas",
      url: `${base}/tools/nickname-generator`,
    },
  ],
};

export default function NicknameGeneratorPage() {
  return (
    <ToolShell
      name="pokémon nickname generator"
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

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Nickname Generator: How It Works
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
                  Generate random Pokémon with custom filters.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
