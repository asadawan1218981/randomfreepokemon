import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import ToolShell from "@/components/tools/ToolShell";
import WheelClient from "./WheelClient";
import WheelFaq, { type WheelFaqItem } from "./WheelFaq";

export const metadata: Metadata = {
  title: "Pokémon Wheel — Spin the Wheel | Random Pokémon Picker",
  description:
    "Spin the Pokémon Wheel for a random pick — one Pokémon, a full team, a type, or your own list, with the odds shown. Free, no sign-up, in your browser.",
  alternates: { canonical: "/tools/pokemon-wheel" },
  openGraph: {
    title: "Pokémon Wheel — Spin the Wheel | Random Pokémon Picker",
    description: "Spin the Pokémon Wheel for a random pick — one Pokémon, a full team, a type, or your own list, with the odds shown. Free, no sign-up, in your browser.",
    type: "website",
    url: "/tools/pokemon-wheel",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-wheel.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Wheel — Spin the Wheel | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/pokemon-wheel.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokémon Wheel — Spin the Wheel | Random Pokémon Picker",
      },
    ],
    title: "Pokémon Wheel — Spin the Wheel | Random Pokémon Picker",
    description: "Spin the Pokémon Wheel for a random pick — one Pokémon, a full team, a type, or your own list, with the odds shown. Free, no sign-up, in your browser.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const WHEEL_FAQS: WheelFaqItem[] = [
  {
    q: "How does the Pokémon wheel work?",
    a: "Press Spin the wheel (or tap the wheel itself). The wheel is built from every Pokémon in your current filter pool, and each one gets an equal slice — so every entry has exactly the same chance. The result is picked fairly first, then the wheel spins to land on it. Open “Chances on this wheel” under the wheel to see each entry's odds; big wheels show the first 200.",
  },
  {
    q: "Can I spin only Gen 1, or only starters?",
    a: "Yes. Use the Generation chips to keep only Gen 1 (or any mix of generations), and turn on “Starters only” in the Special card to limit the wheel to the 27 starter Pokémon. The wheel rebuilds as soon as you change a filter, and the count in the middle shows how many Pokémon are on it.",
  },
  {
    q: "How do I get a random team of 6?",
    a: "Pick “Spin a team (6)” from the Wheel dropdown, then press Spin the wheel. The wheel spins six times, once per team slot, and no Pokémon is picked twice. Your team appears next to the wheel as each member is drawn.",
  },
  {
    q: "What is elimination mode?",
    a: "Turn it on in the Wheel card and every Pokémon the wheel lands on is removed from the wheel, so it can never come up again. It is handy for drafts, giveaways, or working through a list without repeats. Switch it off — or press Reset Filters — to bring everyone back.",
  },
  {
    q: "Can I make my own wheel?",
    a: "Yes. Choose “Custom wheel” from the Wheel dropdown, then add any Pokémon you like with the search box — the wheel is built only from the Pokémon you add. You need at least two before it will spin, and the filters on the left don't apply to a custom wheel.",
  },
  {
    q: "Is it good for Nuzlockes and challenge runs?",
    a: "Yes. Use the Type wheel tab for a random type, narrow the Pokémon wheel down to one generation or region for a themed run, or use elimination mode so every encounter is a fresh pick. Everything runs in your browser, so the wheel keeps working once the page has loaded.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: WHEEL_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Pokémon Wheel", item: `${base}/tools/pokemon-wheel` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Pokémon Wheel",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokémon Wheel — Spin the Wheel | Random Pokémon Picker",
      url: `${base}/tools/pokemon-wheel`,
    },
  ],
};

export default function PokemonWheelPage() {
  return (
    <ToolShell
      name="pokémon wheel"
      description="Spin the wheel and let fate pick your next Pokémon. Filter the pool however you like, spin one Pokémon or a full team of six, or try elimination mode."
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
      <WheelClient />

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Pokémon Wheel: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Spin for one Pokémon, a team of 6, a type, or your own list.
        </p>
        <div className="mt-6">
          <WheelFaq faqs={WHEEL_FAQS} />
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
                  Draw random Pokémon with the filters you choose — type, generation, stats and
                  more.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games/pokemon-roulette"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎡
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon Roulette
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Spin through gyms, the Elite Four and the Champion — every step decided by a wheel.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
