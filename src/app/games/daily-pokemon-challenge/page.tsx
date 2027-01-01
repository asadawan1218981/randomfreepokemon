import type { Metadata } from "next";
import { siteUrl } from "@/lib/site";
import Link from "next/link";
import GameHeader from "@/components/games/GameHeader";
import FaqAccordion from "@/components/FaqAccordion";
import DailyChallengeGame from "@/components/games/DailyChallengeGame";

export const metadata: Metadata = {
  title: "Daily Pokémon Challenge – 5 Questions, Keep Your Streak",
  description:
    "Play the Daily Pokémon Challenge: five questions, one streak, a new puzzle every day. Free in your browser, no sign-up, share your score with friends.",
  alternates: { canonical: "/games/daily-pokemon-challenge" },
  openGraph: {
    title: "Daily Pokémon Challenge – 5 Questions, Keep Your Streak",
    description:
      "Play the Daily Pokémon Challenge: five questions, one streak, a new puzzle every day. Free in your browser, no sign-up, share your score with friends.",
    type: "website",
    url: "/games/daily-pokemon-challenge",
    siteName: "Random Pokémon Picker",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/daily-pokemon-challenge.jpg`,
        width: 1200,
        height: 630,
        alt: "Daily Pokémon Challenge – 5 Questions, Keep Your Streak",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: [
      {
        url: `${siteUrl.replace(/\/+$/, "")}/og-images/daily-pokemon-challenge.jpg`,
        width: 1200,
        height: 630,
        alt: "Daily Pokémon Challenge – 5 Questions, Keep Your Streak",
      },
    ],
    title: "Daily Pokémon Challenge – 5 Questions, Keep Your Streak",
    description:
      "Play the Daily Pokémon Challenge: five questions, one streak, a new puzzle every day. Free in your browser, no sign-up, share your score with friends.",
  },
  robots: { index: true, follow: true },
};

const base = siteUrl.replace(/\/+$/, "");

const FAQS: { q: string; a: string }[] = [
  {
    q: "How does the Daily Pokémon Challenge work?",
    a: "Every day you get five questions. Each question names a condition — a type, a generation, a region, a base stat — and shows four Pokémon. Only one of the four fits the condition, and your job is to pick it. A correct answer earns 100 points plus a speed bonus of up to 50 points, so fast answers score more.",
  },
  {
    q: "Is the challenge the same for everyone?",
    a: "Yes. The five questions are generated from the date, so every player who opens the page on the same day sees the same questions in the same order. That makes scores fair to compare with friends, and it is why you only get one scored play per day.",
  },
  {
    q: "How does the streak work?",
    a: "Finish today's challenge and your streak grows by one day, shown with a flame at the top of the game. If you have not played yet today, the flame turns grey and the game warns you how many hours are left before midnight. Miss a whole day and the streak resets to zero — your best streak is saved either way.",
  },
  {
    q: "When does a new challenge appear?",
    a: "At midnight, your local time. After you finish, the result screen counts down the hours until the next set of five questions unlocks. Weekend challenges finish with a harder dual-type question, so Saturday and Sunday are the toughest days to keep a streak alive.",
  },
  {
    q: "Do I need an account to play?",
    a: "No. The game is free, runs in your browser, and needs no sign-up or download. Your streak, best streak, best score and today's result are stored only in your own browser, so use the same device and browser each day to keep your streak.",
  },
  {
    q: "How do I share my result?",
    a: "After the fifth question, press Share my result. It shares a short summary with your score, a row of green and white squares for your five answers, and your current streak — perfect for challenging a friend to beat you on the same questions.",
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
    { "@type": "ListItem", position: 2, name: "Games", item: `${base}/games` },
    { "@type": "ListItem", position: 3, name: "Daily Pokémon Challenge", item: `${base}/games/daily-pokemon-challenge` },
  ],
};

const gameJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "VideoGame",
      name: "Daily Pokémon Challenge",
      genre: "Trivia",
      applicationCategory: "Game",
      operatingSystem: "Web Browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    {
      "@type": "WebPage",
      name: "Daily Pokémon Challenge – 5 Questions, Keep Your Streak",
      url: `${base}/games/daily-pokemon-challenge`,
    },
  ],
};

const RELATED = [
  {
    href: "/games/whos-that-pokemon",
    emoji: "❓",
    title: "Who's That Pokémon?",
    text: "Name the Pokémon hiding behind the silhouette before the reveal.",
  },
  {
    href: "/games/pokemon-wordle",
    emoji: "🟩",
    title: "Pokémon Wordle",
    text: "Guess the mystery Pokémon in eight tries with type and stat clues.",
  },
  {
    href: "/games/pokemon-roulette",
    emoji: "🎰",
    title: "Pokémon Roulette",
    text: "Spin your way through a region, eight gyms and the Champion.",
  },
  {
    href: "/tools/favorite-picker",
    emoji: "⭐",
    title: "Favorite Pokémon Picker",
    text: "Fill your favorite chart by type and generation, or run a tournament.",
  },
];

export default function DailyPokemonChallengePage() {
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
      <GameHeader
        title="daily pokémon challenge"
        description="Five questions, one streak, a brand-new challenge every day. Pick the Pokémon that fits each condition, answer fast for bonus points, and come back tomorrow to keep your flame alive."
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Games", href: "/games" },
          { label: "Daily Pokémon Challenge" },
        ]}
      />

      <DailyChallengeGame />

      <section className="mx-auto mt-16 w-full max-w-2xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          How to Play the Daily Pokémon Challenge
        </h2>
        <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
          Each day brings five short questions about the Pokédex. One question might ask for a
          Fire-type Pokémon, the next for a Generation 3 species, then a Pokémon from a named
          region, one with a high base stat, and finally a colour or — on weekends — a tricky
          dual-type combination. Four Pokémon appear under every question and exactly one fits,
          so a good score comes from knowing types, generations and regions rather than guessing.
        </p>
        <p className="mt-3 leading-relaxed text-slate-600 dark:text-slate-300">
          A correct pick earns 100 points, plus a speed bonus that shrinks the longer you think,
          up to 50 extra points per question. Because the questions are built from the date,
          everyone playing today faces the identical challenge — share your result and see whether
          your friends can beat your score on the very same five questions. Want tips for a longer
          run? Read our guide to{" "}
          <Link href="/blog/pokemon-streak-tips" className="font-semibold text-orange-600 underline dark:text-orange-400">
            keeping a daily Pokémon streak alive
          </Link>
          .
        </p>
      </section>

      <section className="mx-auto mt-12 w-full max-w-2xl">
        <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Keep Your Streak Alive
        </h2>
        <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
          The flame at the top of the game is your streak: the number of days in a row you have
          finished the challenge. Play today and it grows by one. Leave it late and the flame
          turns grey with a warning counting down the hours until midnight — miss the day entirely
          and the streak resets to zero, though your best streak and best score stay saved in your
          browser as records to beat. No account is needed; just return on the same device each
          day, finish five questions, and watch the flame climb.
        </p>
      </section>

      <section className="mx-auto mt-16 w-full max-w-2xl text-center">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          Daily Pokémon Challenge: Questions and Answers
        </h2>
        <div className="mt-6 text-left">
          <FaqAccordion faqs={FAQS} />
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-5xl text-center">
        <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
          You might also like
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          More free Pokémon games and tools to play while you wait for tomorrow
        </p>
        <div className="mt-6 grid gap-4 text-left sm:grid-cols-2">
          {RELATED.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-xl dark:bg-orange-950">
                  {item.emoji}
                </span>
                <span>
                  <span className="block text-lg font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </span>
                  <span className="mt-1 block text-sm text-slate-600 dark:text-slate-300">
                    {item.text}
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
