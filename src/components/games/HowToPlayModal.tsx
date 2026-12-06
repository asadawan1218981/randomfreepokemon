import type { GameInstructions } from "@/lib/game-instructions";

/**
 * Shared "How to Play" dialog for every game page.
 *
 * Opens automatically when a game page loads (the parent starts with
 * showHelp=true) and closes with "Got it — play!". A "How to play"
 * button in the game re-opens it. Backdrop click also closes it.
 * Same look as the original Wordle dialog, so all four games match.
 */
export default function HowToPlayModal({
  instructions,
  onClose,
}: {
  instructions: GameInstructions;
  onClose: () => void;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={instructions.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {instructions.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close instructions"
            className="shrink-0 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {instructions.intro}
        </p>

        {instructions.sections.map((section) => (
          <div key={section.heading} className="mt-4">
            <h3 className="font-bold text-slate-900 dark:text-white">{section.heading}</h3>
            {section.text && (
              <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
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

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-full bg-red-500 py-2.5 text-sm font-bold text-white transition hover:bg-red-600"
        >
          Got it — play!
        </button>
      </div>
    </div>
  );
}
