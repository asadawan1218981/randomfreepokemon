import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import ToolShell from "@/components/tools/ToolShell";
import FaqAccordion from "@/components/FaqAccordion";
import FavoritePickerClient from "./FavoritePickerClient";

export const metadata: Metadata = {
  title: "Favorite Pokemon Picker – Find Your Number One, Free",
  description:
    "Can't choose a favorite Pokemon? Fill your favorite chart by type and generation, or run a tournament until your number one is left. Free, no sign-up.",
  alternates: { canonical: "/tools/favorite-picker" },
  openGraph: {
    title: "Favorite Pokemon Picker – Find Your Number One, Free",
    description: "Can't choose a favorite Pokemon? Fill your favorite chart by type and generation, or run a tournament until your number one is left. Free, no sign-up.",
    type: "website",
    url: "/tools/favorite-picker",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/favorite-picker.jpg`,
        width: 1200,
        height: 630,
        alt: "Favorite Pokemon Picker – Find Your Number One, Free",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/favorite-picker.jpg`,
        width: 1200,
        height: 630,
        alt: "Favorite Pokemon Picker – Find Your Number One, Free",
      },
    ],
    title: "Favorite Pokemon Picker – Find Your Number One, Free",
    description: "Can't choose a favorite Pokemon? Fill your favorite chart by type and generation, or run a tournament until your number one is left. Free, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the Favorite Pokémon Picker?",
    a: "There are two ways to play. The Ultimate Chart asks for your favorite of every type in every generation — 162 boxes, plus 6 fun ones like favorite Starter and Mega. The Tournament ranks your favorites instead: pick a category, say how many favorites to find, and choose the best Pokémon from each batch until your ranking is done. Both save in your browser, and your tournament winners land in the My Favorites tab.",
  },
  {
    q: "How do I fill the Ultimate Chart?",
    a: "Press “Start the chart”, then tap any box to open its picker. Only Pokémon that fit that box's type and generation are listed — search by name or press “Pick at random” inside the box. Every box also has a small dice button for a fresh random pick, and “Fill it at random” fills all 168 boxes at once so you can fix the ones you disagree with. The progress bar shows how many boxes are filled, and the chart saves itself as you go.",
  },
  {
    q: "What happens to a Pokémon with two types?",
    a: "It can go in both of its type boxes. Charizard, for example, fits the Fire box and the Flying box of its generation, and you pick it separately in each one — choosing it for Fire does not fill Flying for you. That is why the chart has 162 boxes even though some Pokémon cover two of them.",
  },
  {
    q: "Can I choose more than one Pokémon in a batch?",
    a: "No — one pick per batch keeps the ranking honest. Tap the Pokémon you like best in the batch, then press “Choose Favorite”. The Pokémon you didn't pick go back into the pool, so they can come back in a later batch and still earn a spot.",
  },
  {
    q: "Why does a Pokémon I didn't choose come back later?",
    a: "Because losing one batch doesn't mean a Pokémon isn't a favorite — it may simply have been up against an even stronger pick. Unpicked Pokémon return to the pool and can appear again in a later batch, where they get another chance to be chosen. The tournament only ends when your chosen number of favorites is found or the pool runs out.",
  },
  {
    q: "How can I make the tournament shorter?",
    a: "Shrink the pool or the target. Pick a small category — Starters, a single type, one generation, or a regional Pokédex — and set “Favorites to Find” to 1 or 3. Fewer Pokémon in the pool means fewer batches before your ranking is complete.",
  },
  {
    q: "How do I save or share my favorites?",
    a: "Everything saves automatically in this browser — your chart and your tournament favorites are there when you come back, no account needed. To show someone else, use “Save as picture” on the chart to download the whole chart as one PNG, or “Copy share link” in My Favorites to get a link that re-opens the same favorites list.",
  },
  {
    q: "Can I see shiny Pokémon in the tournament?",
    a: "Yes. Turn on the “Show shiny Pokémon” switch before or during a tournament and every batch shows shiny sprites instead of the regular ones. It only changes how the Pokémon look — the batches, the picks and the ranking work exactly the same.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Favorite Pokémon Picker", item: `${base}/tools/favorite-picker` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Favorite Pokémon Picker",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Favorite Pokemon Picker – Find Your Number One, Free",
      url: `${base}/tools/favorite-picker`,
    },
  ],
};

export default function FavoritePickerPage() {
  return (
    <ToolShell
      name="favorite pokémon picker"
      description="Pick your favorite Pokémon of every type and generation for the Ultimate Chart — or rank your favorites in a tournament."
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
      <FavoritePickerClient />

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Favorites Picker: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Pick your favorite Pokémon of every type and generation for the
          Ultimate Chart, or rank your favorites in a tournament.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={FAQS} />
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
                  Generate random Pokémon with custom filters.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/tools/pokemon-wheel"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎡
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokémon Wheel
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Spin for one random Pokémon, a full team of six, or a random type.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/blog/favorite-pokemon-of-each-type"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📖
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Favorite Pokemon of Each Type
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Read the guide: pick all 18 types and share your chart.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
