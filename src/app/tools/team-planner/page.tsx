import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import FaqAccordion from "@/components/FaqAccordion";
import TeamPlannerClient from "./TeamPlannerClient";

export const metadata: Metadata = {
  title: "Pokemon Team Planner – Check Coverage and Weaknesses Free",
  description:
    "Build your team of six and check type coverage, weaknesses and balance before you battle. Free Pokemon team planner with Showdown export, no sign-up.",
  alternates: { canonical: "/tools/team-planner" },
  openGraph: {
    title: "Pokemon Team Planner – Check Coverage and Weaknesses Free",
    description: "Build your team of six and check type coverage, weaknesses and balance before you battle. Free Pokemon team planner with Showdown export, no sign-up.",
    type: "website",
    url: "/tools/team-planner",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/team-planner.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Team Planner – Check Coverage and Weaknesses Free",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/team-planner.jpg`,
        width: 1200,
        height: 630,
        alt: "Pokemon Team Planner – Check Coverage and Weaknesses Free",
      },
    ],
    title: "Pokemon Team Planner – Check Coverage and Weaknesses Free",
    description: "Build your team of six and check type coverage, weaknesses and balance before you battle. Free Pokemon team planner with Showdown export, no sign-up.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const PLANNER_FAQS: { q: string; a: string }[] = [
  {
    q: "How do I use the Team Planner?",
    a: "Pick a Pokémon for each of the six slots with the searchable dropdown, then give it an ability, a held item, and up to four moves from its real learnset. Open Advanced on a member card to set EVs, IVs, nature, and Tera Type. As you build, the panels on the right update live — type defense, coverage, speed, and a checklist of what the team still needs.",
  },
  {
    q: "Which formats can I build for?",
    a: "The Format dropdown covers the common competitive formats: OU, UU, RU, NU, PU, VGC, Doubles OU, and Random Battle. It is saved with your export so you remember what the team was built for. It does not filter which Pokémon you can pick — there is no tier-legality data on the site, so any Pokémon can go in any slot.",
  },
  {
    q: "Can I set EVs, IVs, nature and Tera Type?",
    a: "Yes. Open “Advanced (EVs, IVs, Nature...)” on any filled member card. EVs go in 0–252 per stat with a 510 total cap, IVs 0–31, nature from all 25, and Tera Type from all 18 types plus Stellar. The Level 100 stats shown on the card update as you change them.",
  },
  {
    q: "How does it check my team's weaknesses and coverage?",
    a: "Type Defense scores every attacking type against your whole team: resistances push the score up, weaknesses push it down. Type Coverage looks at your damaging moves and marks each defending type — and each of the 171 dual-type pairs — as covered when some move hits it super-effectively. Defensive Rating rolls the team's resistances and weaknesses into a single score out of 100.",
  },
  {
    q: "What do EV Optimization and Tera Type Optimizer do?",
    a: "EV Optimization suggests a 252/252 bulk spread for each member — the HP × Defense or HP × Special Defense split that raises that member's bulk the most — and shows the percentage gain. Tera Type Optimizer suggests the Tera type that best patches the team's defensive holes, or the type of your strongest STAB moves. Press Apply on any suggestion to set it on that Pokémon.",
  },
  {
    q: "What is the Team Checklist?",
    a: "A quick pass/fail list for the things a good team usually has: hazard setting and removal, recovery, status and setup moves, choice items, a revenge killer, weather, physical and special wallbreakers, and physical and special walls. A tick means at least one member covers it; a cross means the team is missing it.",
  },
  {
    q: "Can I use Smogon sets?",
    a: "Yes. The Import / Export button accepts Pokémon Showdown text, which is the format Smogon sets are posted in — paste the set, press Import, and the Pokémon, item, ability, EVs, IVs, nature, Tera Type, and moves land in the planner. You can export your team back in the same format to use on Showdown.",
  },
  {
    q: "Can I import or export a team for Pokémon Showdown?",
    a: "Yes, with the Import / Export Team button. It shows your team as Showdown text (and as JSON, if you prefer), with Copy and Download, and it imports pasted Showdown or JSON teams. A team with more than six Pokémon, or an unknown Pokémon name, is rejected with an error message.",
  },
  {
    q: "Is my team saved?",
    a: "Your team lives in this browser tab only — close the tab and it is gone. Nothing is uploaded to a server. Use Import / Export Team to copy or download your team and keep it safe, then import it back any time.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: PLANNER_FAQS.map((faq) => ({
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
    { "@type": "ListItem", position: 3, name: "Team Planner", item: `${base}/tools/team-planner` },
  ],
};

const appJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "Pokémon Team Planner",
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Pokemon Team Planner – Check Coverage and Weaknesses Free",
      url: `${base}/tools/team-planner`,
    },
  ],
};

export default function TeamPlannerPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav
        aria-label="Breadcrumb"
        className="mb-4 text-sm text-slate-500 dark:text-slate-400"
      >
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/tools" className="hover:underline">
          Tools
        </Link>
        <span className="mx-2">/</span>
        <span aria-current="page" className="text-slate-700 dark:text-slate-200">
          team planner
        </span>
      </nav>
      <h1 className="text-3xl font-extrabold lowercase tracking-tight text-slate-900 dark:text-white sm:text-4xl">
        team planner
      </h1>
      <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">
        Build a team of six, set each Pokémon&apos;s moves and spread, and see
        where the team is weak — then export it for Pokémon Showdown.
      </p>

      <div className="mt-8">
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
        <TeamPlannerClient />
      </div>

      <section className="mx-auto mt-14 max-w-3xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Team Planner: How It Works
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Build a team of 6, set each Pokémon&apos;s moves and spread, and see
          where the team is weak.
        </p>
        <div className="mt-6">
          <FaqAccordion faqs={PLANNER_FAQS} />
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
            href="/tools/compare-pokemon"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                ⚖️
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Compare Pokémon
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Put up to six Pokémon side by side and see whose stats and
                  moves come out on top.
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
                🔢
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
            href="/blog/how-to-build-a-balanced-pokemon-team"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                📖
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  How to Build a Balanced Team
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  Cores, coverage, roles and shared weaknesses explained.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
