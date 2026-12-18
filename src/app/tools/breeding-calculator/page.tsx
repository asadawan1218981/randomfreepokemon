import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import { allPokemon } from "@/lib/data-full";
import FaqAccordion from "@/components/FaqAccordion";
import ToolShell from "@/components/tools/ToolShell";
import BreedingCalculatorClient from "./BreedingCalculatorClient";

export const metadata: Metadata = {
  title: "Pokemon Breeding Calculator – Check Egg Group Compatibility",
  description:
    "Pick two parents and see if they can breed, which egg groups they share and what baby you will get. Free Pokemon breeding tool, no sign-up.",
  alternates: { canonical: "/tools/breeding-calculator" },
  openGraph: {
    title: "Pokemon Breeding Calculator – Check Egg Group Compatibility",
    description: "Pick two parents and see if they can breed, which egg groups they share and what baby you will get. Free Pokemon breeding tool, no sign-up.",
    type: "website",
    url: "/tools/breeding-calculator",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/breeding-calculator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Breeding Calculator – Check Egg Group Compatibility",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/breeding-calculator.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Breeding Calculator – Check Egg Group Compatibility",
      },
    ],
    title: "Pokemon Breeding Calculator – Check Egg Group Compatibility",
    description: "Pick two parents and see if they can breed, which egg groups they share and what baby you will get. Free Pokemon breeding tool, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const BREEDING_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the breeding compatibility checker?",
    a: "Pick your game under Generation, then choose Parent A and Parent B. A banner tells you straight away whether they can breed and which egg groups they share. Breeding Paths shows how to link two Pokémon that can't breed directly. When they can breed, Breeding Results shows the offspring, hatching steps and the odds for IVs, shininess, Nature, Ability and Poké Ball. Open Advanced Options under a parent to enter its IVs, held item, Ability, Nature, Poké Ball and language.",
  },
  {
    q: "Which Pokémon are breedable?",
    a: "A Pokémon can breed if it has an egg group other than Undiscovered, isn't a baby, and can be male or female (or is Ditto). Most Legendary and Mythical Pokémon sit in the Undiscovered group and can't breed at all. Ditto breeds with almost any breedable Pokémon, but never with another Ditto. Genderless Pokémon can only breed with Ditto.",
  },
  {
    q: "How does the Pokémon breeding chart work?",
    a: "Every breedable Pokémon belongs to one or two of 15 egg groups — Monster, Water 1, Water 2, Water 3, Bug, Flying, Field, Fairy, Grass, Human-Like, Mineral, Amorphous, Dragon, Ditto and Undiscovered. Two Pokémon can breed when they share at least one group. The chart is just that rule applied to every pairing: find the groups two Pokémon share, and you know whether an egg is possible.",
  },
  {
    q: "How does IV inheritance work with a Destiny Knot?",
    a: "Without a Destiny Knot, the egg inherits 3 of its 12 parent IVs at random and the rest are rolled fresh. From Gen 6 on, a parent holding a Destiny Knot passes down 5 IVs instead, which is why competitive breeders always use one. A Power item (Gen 4+) forces one specific IV to be inherited instead. The calculator works out the exact odds of 5 or 6 perfect IVs from the IVs you enter under Advanced Options.",
  },
  {
    q: "What are the shiny breeding odds with the Masuda Method?",
    a: "Normally an egg is shiny 1 time in 4,096 (Gen 6 onwards) or 1 in 8,192 (Gen 2–5). The Masuda Method — breeding two Pokémon from games in different languages — improves that to 1 in 683 from Gen 6 on, and 1 in 1,638 in Gen 4–5. It doesn't exist before Gen 4, so in Gen 2–3 the odds never improve. Set each parent's language under Advanced Options to see the Masuda odds.",
  },
  {
    q: "How does nature inheritance work with an Everstone?",
    a: "Give a parent an Everstone and the egg inherits that parent's Nature: always, from Gen 5 on; half the time in Gen 4; never before Gen 4. Without an Everstone, the Nature is random — 1 in 25. Pick a parent's Nature under Advanced Options to see the odds for your pair.",
  },
  {
    q: "How are abilities and Hidden Abilities inherited?",
    a: "From Gen 5 on, the egg usually takes after its mother: an 80% chance of the mother's Ability, and if she has her Hidden Ability, a 60% chance of that instead. From Gen 6 on, a father breeding with Ditto can pass his Ability — including a Hidden Ability — the same way. Before Gen 5, Abilities are random. Choose each parent's Ability under Advanced Options and the calculator shows the odds.",
  },
  {
    q: "How does Poké Ball inheritance work?",
    a: "From Gen 6 on, the egg hatches in the mother's Poké Ball — or the father's, when the other parent is Ditto. Before Gen 6, every egg hatches in a plain Poké Ball, whatever the parents were caught in. Pick each parent's ball under Advanced Options to see what the egg will hatch in.",
  },
  {
    q: "How can I hatch eggs faster?",
    a: "A Pokémon with Flame Body or Magma Armor in your party halves the steps needed to hatch an egg. In older games the Oval Charm (Gen 5–7) makes eggs appear faster, and Hatching Power or a Roto Hatch boosts the step count too. The calculator shows the step count with and without Flame Body or Magma Armor.",
  },
  {
    q: "How do regional forms and special cases breed?",
    a: "A regional form passes down from the mother when you breed in her home region — an Alolan mother in Alola hatches an Alolan baby. Outside that region, the base form hatches instead, unless the mother holds an Everstone (Gen 8+). In Brilliant Diamond / Shining Pearl there are no regional forms at all, and in the Terarium the egg is treated as if it were in Unova. Special cases: Manaphy bred with Ditto hatches Phione; Volbeat and Illumise, and Tauros and Miltank, each hatch as either species; Nidoran♀ can hatch male or female.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: BREEDING_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Breeding Calculator", item: `${base}/tools/breeding-calculator` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Pokémon Breeding Calculator",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokemon Breeding Calculator – Check Egg Group Compatibility",
      url: `${base}/tools/breeding-calculator`,
    },
  ],
};

/**
 * Baby-form lookup, computed server-side from the full dataset (the client
 * index omits evolution chains). Maps every species slug to the baby form
 * at the start of its evolution chain, when there is one.
 */
function buildBabyMap(): Record<string, string> {
  const bySlug = new Map(allPokemon.map((p) => [p.slug, p]));
  const map: Record<string, string> = {};
  for (const p of allPokemon) {
    const firstSlug = p.evolutionChain[0];
    const first = firstSlug ? bySlug.get(firstSlug) : undefined;
    if (first?.isBaby) map[p.slug] = first.slug;
  }
  return map;
}

export default function BreedingCalculatorPage() {
  return (
    <ToolShell
      name="pokémon breeding calculator"
      description="Pick two Pokémon and see whether they can breed, which egg groups they share, how to link them through other Pokémon, and what the egg will hatch into."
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
      <BreedingCalculatorClient babyBySlug={buildBabyMap()} />

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Pokémon Breeding Compatibility Checker &amp; Guide
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          How breeding works in Gen 2–9: egg group compatibility, IV
          inheritance, shiny odds with the Masuda Method, Natures, Abilities
          and more.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={BREEDING_FAQS} />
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
            href="/know-your-pokemon"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📖
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Know Your Pokémon
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Browse every Pokémon in the Pokédex — search by name or type and filter by generation, from Kanto to Paldea.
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
                  Work out your Pokémon&apos;s hidden IVs from the stats you
                  see in game.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/blog/pokemon-breeding-guide"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📖
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Pokemon Breeding Guide
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Read the guide: egg groups, hatching and common fixes.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </ToolShell>
  );
}
