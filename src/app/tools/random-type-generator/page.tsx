import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import ToolShell from "@/components/tools/ToolShell";
import FaqAccordion from "@/components/FaqAccordion";
import RandomTypeGeneratorClient from "./RandomTypeGeneratorClient";

export const metadata: Metadata = {
  title: "Pokemon Random Type Generator – Spin a Type Free",
  description:
    "Spin a random Pokemon type, or a pair of types, for your next team, challenge run or drawing prompt. Free random type generator, no sign-up.",
  alternates: { canonical: "/tools/random-type-generator" },
  openGraph: {
    title: "Pokemon Random Type Generator – Spin a Type Free",
    description: "Spin a random Pokemon type, or a pair of types, for your next team, challenge run or drawing prompt. Free random type generator, no sign-up.",
    type: "website",
    url: "/tools/random-type-generator",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/random-type-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Random Type Generator – Spin a Type Free",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/random-type-generator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Random Type Generator – Spin a Type Free",
      },
    ],
    title: "Pokemon Random Type Generator – Spin a Type Free",
    description: "Spin a random Pokemon type, or a pair of types, for your next team, challenge run or drawing prompt. Free random type generator, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const TYPE_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the Random Type Generator?",
    a: "Press “Generate a random type” and one of the 18 types appears with its full offensive and defensive profile. Press “Generate again” for a fresh roll — every roll is a new random pick.",
  },
  {
    q: "How many types are there?",
    a: "There are 18 Pokémon types, from Normal and Fire to Dragon and Fairy. Every roll has the same 1-in-18 chance (about 5.6%) of landing on any one type, and the counter next to the button shows how many times you have rolled.",
  },
  {
    q: "What does the offensive profile mean?",
    a: "It shows what the rolled type does to others: “Super-effective against” takes double damage, “Not very effective against” takes half damage, and “No effect against” takes no damage at all. That is the attacking side of the type chart.",
  },
  {
    q: "What does the defensive profile mean?",
    a: "It shows what happens when the rolled type is attacked: “Weak to” means it takes double damage from those types, “Resists” means it takes half damage, and “Immune to” means it takes no damage. Together with the offensive profile, it tells you the type's full strengths and weaknesses.",
  },
  {
    q: "Can I use it for a monotype challenge?",
    a: "Yes — that is what it is best for. Roll a type, then build a team made only of Pokémon with that type and play through a game with it. The Team Planner link under the result takes you straight to building that team.",
  },
  {
    q: "Is every type equally likely?",
    a: "Yes. Each roll picks uniformly from all 18 types, so no type is favoured over any other. The result is drawn from data already on the page, so it works the same way every time you press the button.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: TYPE_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Random Type Generator", item: `${base}/tools/random-type-generator` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Random Pokémon Type Generator",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokemon Random Type Generator – Spin a Type Free",
      url: `${base}/tools/random-type-generator`,
    },
  ],
};

export default function RandomTypeGeneratorPage() {
  return (
    <ToolShell
      name="random type generator"
      description="Roll a random type out of the 18 — with its full offensive and defensive profile, so you know exactly what it hits hard and what hits it hard."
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
      <RandomTypeGeneratorClient />

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Random Type Generator: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Roll one of the 18 types and read its strengths and weaknesses at a glance.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={TYPE_FAQS} />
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
            href="/type-chart"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                ▦
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Type Chart
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  See the full 18 by 18 effectiveness chart and check any type against any other.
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
                  Draw random Pokémon with the filters you choose — type, generation, stats and more.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/blog/random-pokemon-type-challenge-ideas"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📖
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Random Type Challenge Ideas
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  One-type runs, gym leader challenges and drawing prompts.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
