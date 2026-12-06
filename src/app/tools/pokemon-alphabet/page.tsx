import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import ToolShell from "@/components/tools/ToolShell";
import FaqAccordion from "@/components/FaqAccordion";
import PokemonAlphabetClient from "./PokemonAlphabetClient";

export const metadata: Metadata = {
  title: "Learn the ABC with Pokémon | Random Pokémon Picker",
  description:
    "Learn the ABC with cute Pokémon — A is for Abra, B is for Bulbasaur, all the way to Z. Tap any letter to see its Pokémon and hear its cry. Free, no sign-up.",
  alternates: { canonical: "/tools/pokemon-alphabet" },
  openGraph: {
    title: "Learn the ABC with Pokémon | Random Pokémon Picker",
    description: "Learn the ABC with cute Pokémon — A is for Abra, B is for Bulbasaur, all the way to Z. Tap any letter to see its Pokémon and hear its cry. Free, no sign-up.",
    type: "website",
    url: "/tools/pokemon-alphabet",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/pokemon-sprites/official/pikachu.webp`,
        width: 475,
        height: 475,
        alt: "Pikachu",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Learn the ABC with Pokémon | Random Pokémon Picker",
    description: "Learn the ABC with cute Pokémon — A is for Abra, B is for Bulbasaur, all the way to Z. Tap any letter to see its Pokémon and hear its cry. Free, no sign-up.",
    images: [
      `${siteUrl.replace(/\/+$/, "")}/pokemon-sprites/official/pikachu.webp`,
    ],
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const ALPHABET_FAQS: { q: string; a: string }[] = [
  {
    q: "Is it free?",
    a: "Yes, completely free. There is nothing to buy and no trial — the whole alphabet, all 26 Pokémon and every cry are free to use as often as you like.",
  },
  {
    q: "Do I need an account?",
    a: "No. There is no sign-up and no login. Just open the page and start tapping letters — nothing about you is collected or stored.",
  },
  {
    q: "How do I hear the Pokémon's cry?",
    a: "Tap any letter card and its Pokémon's cry plays straight away. You can also press the “Play cry” button in the big card at the top to hear it again, and use the sound button to turn cries on or off.",
  },
  {
    q: "Does it work on a phone or tablet?",
    a: "Yes. The letter cards are big and easy to tap, so it works well on phones and tablets as well as on a computer. It is made for little hands and touch screens.",
  },
  {
    q: "Which Pokémon is each letter?",
    a: "Every letter has one Pokémon — A is for Abra, B is for Bulbasaur and P is for Pikachu, for example. Tap through the whole alphabet from A to Z to meet all 26, one letter at a time.",
  },
  {
    q: "Is this for little kids?",
    a: "Yes. It is made for little kids learning their ABCs: big letters, bright pictures, friendly Pokémon and a fun sound for every letter. There is nothing to read that a grown-up needs to explain first.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: ALPHABET_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Learn the ABC with Pokémon", item: `${base}/tools/pokemon-alphabet` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Learn the ABC with Pokémon",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Learn the ABC with Pokémon | Random Pokémon Picker",
      url: `${base}/tools/pokemon-alphabet`,
    },
  ],
};

export default function PokemonAlphabetPage() {
  return (
    <ToolShell
      name="learn the abc with pokémon"
      description="Learn the ABC with cute Pokémon — A is for Abra, B is for Bulbasaur, all the way to Z. Tap any letter to see its Pokémon and hear its cry."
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
      <PokemonAlphabetClient />

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Learn the ABC with Pokémon: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Twenty-six letters, twenty-six Pokémon — learning the alphabet has
          never been this much fun.
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          <li className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-lg font-extrabold text-white">
              1
            </span>
            <p className="mt-3 font-bold text-slate-900 dark:text-white">Tap a letter</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Pick any letter from A to Z — or start at A and work your way down.
            </p>
          </li>
          <li className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-lg font-extrabold text-white">
              2
            </span>
            <p className="mt-3 font-bold text-slate-900 dark:text-white">See its Pokémon</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              A big picture of the Pokémon appears, with its name, number and types.
            </p>
          </li>
          <li className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-lg font-extrabold text-white">
              3
            </span>
            <p className="mt-3 font-bold text-slate-900 dark:text-white">Press Play Cry</p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Hear the Pokémon&apos;s very own cry — then move on to the next letter.
            </p>
          </li>
        </ol>
        <div className="mt-6">
          <FaqAccordion faqs={ALPHABET_FAQS} />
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
                  Spin a colourful wheel over 1,025 Pokémon and see who it lands on.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/tools/random-type-generator"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎲
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Random Type Generator
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Roll a random type out of the 18 and see its strengths and weaknesses.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
