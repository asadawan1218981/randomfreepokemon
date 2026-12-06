import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import Breadcrumb from "@/components/games/Breadcrumb";
import FaqAccordion from "@/components/FaqAccordion";
import HowToPlaySection from "@/components/games/HowToPlaySection";
import SportPickerGame from "@/components/games/SportPickerGame";
import { GAME_INSTRUCTIONS } from "@/lib/game-instructions";
import type { SportPlayer } from "@/lib/sport-picker";
import roster from "../../../../data/school-girl-pokemon-roster.json";

export const metadata: Metadata = {
  title: "School Girl Matching Game | Random Pokémon Picker",
  description:
    "Play the School Girl Matching Game — find three of your target school girl in a row or column on a 180-box grid. 351 original chibi characters, harder levels.",
  alternates: { canonical: "/games/school-girl-game" },
  openGraph: {
    title: "School Girl Matching Game | Random Pokémon Picker",
    description: "Play the School Girl Matching Game — find three of your target school girl in a row or column on a 180-box grid. 351 original chibi characters, harder levels.",
    type: "website",
    url: "/games/school-girl-game",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: "/school-girl-pokemon/media-generation-sakuramon-0-7a53ec55-f412-45aa-9730-4e88cf71cc58.webp",
        width: 1600,
        height: 1600,
        alt: "Sakuramon, a cute chibi school girl character",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "School Girl Matching Game | Random Pokémon Picker",
    description: "Play the School Girl Matching Game — find three of your target school girl in a row or column on a 180-box grid. 351 original chibi characters, harder levels.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const PLAYERS: SportPlayer[] = roster as SportPlayer[];

const FAQS: { q: string; a: string }[] = [
  {
    q: "How do you play the School Girl Matching Game?",
    a: "A target school girl is shown at the top with her name and picture. Tap boxes on the 12 by 15 grid to see the school girl hiding inside — every box you open stays open. You win the level when three of your target girl are shown in the same row or the same column. Other girls don't count, even if three of them line up.",
  },
  {
    q: "How do levels work?",
    a: "Level 1 is easy: three matches to find, hidden near the top of the board, with lots of copies of your target — look row by row, like a word search, and you will usually find one after about a dozen taps. Level 2 hides fewer copies, and from level 3 there is only one match to find, anywhere on the board. Tap “New board” any time for a fresh board at the same level.",
  },
  {
    q: "Is my level saved forever?",
    a: "Yes. Your level is saved in your browser forever — come back any time, even weeks later, and you start at the level you left. It only goes away if you clear your browser data. No account is needed — nothing is sent to a server.",
  },
  {
    q: "Who are the 351 school girls?",
    a: "351 cute chibi school girls made just for this game — 151 in school uniforms, 100 fairies with wings, and 100 twin-tails girls with crowns. Every girl has her own dress, hair and style. They are all made-up characters, not real people.",
  },
  {
    q: "Do I need an account to play?",
    a: "No. There is no login and no sign-up — your level lives only in your own browser, so it stays on this device only.",
  },
  {
    q: "Does the board change if I refresh the page?",
    a: "No. The board for your level stays exactly the same until you win the level or tap “New board”, which makes a fresh board at the same level with a new target.",
  },
  {
    q: "Is this a match-3 game?",
    a: "Not in the tile-swapping sense. You don't swap tiles — you tap boxes to reveal the school girl hiding inside, and you win by finding three of your target girl in the same row or column. Think of it as a character matching game with a three-in-a-row win, not a Candy Crush-style puzzle.",
  },
  {
    q: "Can I play on my phone?",
    a: "Yes. The game runs in your browser on phone, tablet, or computer — no download and no sign-up. Your level is saved in that browser, so it stays on the device you played on.",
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
    { "@type": "ListItem", position: 3, name: "School Girl Matching Game", item: `${base}/games/school-girl-game` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "School Girl Matching Game",
      genre: "Puzzle",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "School Girl Matching Game | Random Pokémon Picker",
      url: `${base}/games/school-girl-game`,
    },
  ],
};


export default function SchoolGirlGamePage() {
  const sakuramon = PLAYERS.find((p) => p.slug === "sakuramon");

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
              { label: "School Girl Matching Game" },
            ]}
          />
          <h1 className="mt-6 text-4xl font-extrabold lowercase tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            <span className="text-blue-600">school girl</span> matching game
          </h1>
          <p className="mt-3 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Play a free school girl matching game: 180 boxes hide 351 cute
            original school girls. Find three of your target girl in a row or
            column — and climb levels that get harder every time!
          </p>
        </div>
        {sakuramon && (
          <img
            src={sakuramon.image}
            alt="Sakuramon, a cute chibi school girl character"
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
          storageKey="rpp-school-girl-level"
          coverEmoji="🎀"
          instructions={GAME_INSTRUCTIONS["school-girl"]}
        />
      </div>

      <HowToPlaySection game="school-girl" />

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          351 original school girl characters
        </h2>
        <div className="mx-auto mt-6 max-w-3xl">
          <p className="text-center leading-relaxed text-slate-600 dark:text-slate-300">
            All 351 school girls were made just for this game — every girl
            has her own dress, hair and style. They are all made-up
            characters, not real people.
          </p>
          <ul className="mt-4 list-disc space-y-1 pl-6 text-slate-600 dark:text-slate-300">
            <li>151 school-uniform girls</li>
            <li>100 fairies with wings</li>
            <li>100 twin-tails girls with crowns</li>
          </ul>
        </div>
      </section>

      <section className="mt-16">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 dark:text-white">
          School Girl Matching Game FAQs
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
            href="/games/football-pokemon-picker"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                ⚽
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Football Pokémon Picker
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  180 boxes hide 351 football legends and stars as cartoon
                  Pokémon. Find three of your target player in a row or
                  column.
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
                  180 boxes hide 351 basketball legends and stars as cartoon
                  Pokémon. Find three of your target player in a row or
                  column.
                </span>
              </span>
            </div>
          </Link>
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
                  180 boxes hide 351 cricket legends and stars as cartoon
                  Pokémon. Find three of your target player in a row or
                  column.
                </span>
              </span>
            </div>
          </Link>
          <Link
            href="/games/ice-hockey-pokemon-picker"
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xl dark:bg-blue-950">
                🏒
              </span>
              <span>
                <span className="block text-lg font-bold text-slate-900 dark:text-white">
                  Ice Hockey Pokémon Picker
                </span>
                <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                  180 boxes hide 351 ice hockey legends and stars as cartoon
                  Pokémon. Find three of your target player in a row or
                  column.
                </span>
              </span>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
