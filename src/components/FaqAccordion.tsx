"use client";

import { useState } from "react";

/** Generic FAQ accordion: first question open by default, one open at a
 * time. Used by the homepage "How It Works" section and the tool pages. */
export default function FaqAccordion({
  faqs,
}: {
  faqs: { q: string; a: string }[];
}) {
  const [open, setOpen] = useState(0);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {faqs.map((faq, i) => {
        const isOpen = open === i;
        return (
          <div
            key={faq.q}
            className={i > 0 ? "border-t border-slate-200 dark:border-slate-800" : ""}
          >
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-slate-900 transition hover:bg-slate-50 dark:text-white dark:hover:bg-slate-800/60"
            >
              {faq.q}
              <span
                aria-hidden="true"
                className={`shrink-0 text-slate-400 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              >
                ⌄
              </span>
            </button>
            {isOpen && (
              <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {faq.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
