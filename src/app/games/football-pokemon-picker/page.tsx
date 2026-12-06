import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import HowToPlaySection from "@/components/games/HowToPlaySection";
import SportPickerGame from "@/components/games/SportPickerGame";
import { GAME_INSTRUCTIONS } from "@/lib/game-instructions";
import type { SportPlayer } from "@/lib/sport-picker";
import roster from "../../../../data/football-pokemon-roster.json";

export const metadata: Metadata = {
  title: "Football Pokémon Picker | Random Pokémon Picker",
  description:
    "Find three of your target footballer in a row or column on a 180-box grid. 351 football legends and stars as cartoon Pokémon, levels that get harder.",
  alternates: { canonical: "/games/football-pokemon-picker" },
  openGraph: {
    title: "Football Pokémon Picker | Random Pokémon Picker",
    description: "Find three of your target footballer in a row or column on a 180-box grid. 351 football legends and stars as cartoon Pokémon, levels that get harder.",
    type: "website",
    url: "/games/football-pokemon-picker",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/football-pokemon-picker.jpg`,
        width: 1200,
        height: 630,
        alt: "Football Pokémon Picker | Random Pokémon Picker",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/football-pokemon-picker.jpg`,
        width: 1200,
        height: 630,
        alt: "Football Pokémon Picker | Random Pokémon Picker",
      },
    ],
    title: "Football Pokémon Picker | Random Pokémon Picker",
    description: "Find three of your target footballer in a row or column on a 180-box grid. 351 football legends and stars as cartoon Pokémon, levels that get harder.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const PLAYERS: SportPlayer[] = roster as SportPlayer[];

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do you play Football Pokémon Picker?",
    a: "A target footballer is shown at the top with their name and cartoon. Click boxes on the 12 by 15 grid to reveal the football Pokémon hiding inside — every box you open stays open. You clear the level when three of your target player are revealed in the same row or the same column. Other players don't count, even if three of them line up.",
  },
  {
    q: "How do levels work?",
    a: "Level 1 is an easy win: three matches to find, hidden near the top of the board, with plenty of copies of your target — scan row by row, like a word search, and you will usually find one after about a dozen clicks. Level 2 hides fewer copies, and from level 3 there is only one match to find, anywhere on the board. Press “New board” any time for a fresh layout at the same level.",
  },
  {
    q: "Is my level saved forever?",
    a: "Yes. Your level is saved in your browser permanently — come back any time, even weeks later, and you pick up at the level you left. It only disappears if you clear your browser data. No account is needed — nothing is sent to a server.",
  },
  {
    q: "Who are the 351 players?",
    a: "351 footballers from every era — all-time legends like Pelé, Maradona and Cruyff, and today's stars like Mbappé, Yamal and Bellingham — each turned into a cartoon Pokémon wearing their team kit. A few slots use an original generic character instead of a likeness, where that player's image could not be made.",
  },
  {
    q: "Do I need an account to play?",
    a: "No. There is no login and no sign-up — your level lives only in your own browser, so it is kept on this device only.",
  },
  {
    q: "Does the board change if I refresh the page?",
    a: "No. The board for your level stays exactly the same until you clear the level or press “New board”, which deals a fresh layout at the same level with a new target.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${base}` },
    { "@type": "ListItem", position: 2, name: "Games", item: `${base}/games` },
    { "@type": "ListItem", position: 3, name: "Football Pokémon Picker", item: `${base}/games/football-pokemon-picker` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Football Pokémon Picker",
      genre: "Puzzle",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Football Pokémon Picker | Random Pokémon Picker",
      url: `${base}/games/football-pokemon-picker`,
    },
  ],
};


export default function FootballPokemonPickerPage() {
  const messi = PLAYERS.find((p) => p.slug === "messi");

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(gameJsonLd) }}
      />

      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-sky-100 via-sky-50 to-white dark:from-sky-950 dark:via-slate-900 dark:to-slate-900">
        <div className="px-6 pb-16 pt-10 sm:px-10">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Games", href: "/games" },
              { label: "Football Pokémon Picker" },
            ]}
          />
          <h1 className="mt-6 text-4xl font-extrabold lowercase tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            <span className="text-blue-600">football</span> pokémon picker
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            180 boxes, 351 football Pokémon, one target to find. Reveal three
            of your player in a row or column — and climb the levels!
          </p>
        </div>
        {messi && (
          <img
            src={messi.image}
            alt="Lionel Messi as a cartoon Pokémon"
            width={320}
            height={320}
            className="pointer-events-none absolute -right-2 bottom-0 hidden h-56 w-56 object-contain md:block"
          />
        )}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-8 w-full text-white dark:text-slate-900"
        >
          <path
            d="M0,32 C240,64 480,0 720,24 C960,48 1200,8 1440,32 L1440,60 L0,60 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      <div className="mt-8">
        <SportPickerGame
          players={PLAYERS}
          storageKey="rpp-football-picker-level"
          coverEmoji="⚽"
          instructions={GAME_INSTRUCTIONS["football-picker"]}
        />
      </div>

      <HowToPlaySection game="football-picker" />

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          Football Pokémon Picker: How to Play
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Find your target three times in a row — then take on a harder level.
        </p>
        <div className="mx-auto mt-8 max-w-3xl">
          <FaqAccordion faqs={FAQS} />
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-5xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-center text-slate-600 dark:text-slate-300">
          Check out these other fun Pokémon games
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Link
            href="/games/cricket-pokemon-picker"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🏏
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Cricket Pokémon Picker
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  180 boxes hide 351 cricket legends and stars as cartoon Pokémon. Find three of your target player in a row or column.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games/basketball-pokemon-picker"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🏀
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Basketball Pokémon Picker
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  180 boxes hide 351 basketball legends and stars as cartoon Pokémon. Find three of your target player in a row or column.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games/school-girl-game"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🎀
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  School Girl Matching Game
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  180 boxes hide 351 cute original school girls. Find three
                  of your target girl in a row or column, then climb levels
                  that get harder every time.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
