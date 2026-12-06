import { GAME_INSTRUCTIONS, type GameId } from "@/lib/game-instructions";

/**
 * Server-rendered "How to Play" section for a game page.
 *
 * Same content as the HowToPlayModal (single source of truth in
 * src/lib/game-instructions.ts), but written into the page HTML so
 * search engines can read and index the instructions. Rendered below
 * the game on the game page.
 */
export default function HowToPlaySection({ game }: { game: GameId }) {
  const instructions = GAME_INSTRUCTIONS[game];
  return (
    <section className="mx-auto mt-12 w-full max-w-2xl">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
        {instructions.title}
      </h2>
      <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        {instructions.intro}
      </p>
      {instructions.sections.map((section) => (
        <div key={section.heading} className="mt-5">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {section.heading}
          </h3>
          {section.text && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {section.text}
            </p>
          )}
          {section.bullets && (
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </section>
  );
}
