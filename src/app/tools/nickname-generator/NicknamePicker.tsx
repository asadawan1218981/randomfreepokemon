"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { allPokemonIndex } from "@/lib/data";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName, formatDexNumber } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";

/**
 * Local Pokémon picker for the Nickname Generator.
 *
 * KEY BEHAVIOUR (per the original): clicking the "Select a Pokémon..."
 * box opens the full Pokédex list by itself — no typing needed first.
 * The dropdown has its own "Search Pokémon..." box at the top; typing
 * there filters by name or Pokédex number. Each row shows the sprite,
 * name, type badges and #number. Kept local to this tool so the shared
 * PokemonSelect (used by other tools) stays untouched.
 */

const UNFILTERED_ROWS = 150;
const FILTERED_ROWS = 50;

export default function NicknamePicker({
  value,
  onChange,
}: {
  value: PokemonEntry | null;
  onChange: (p: PokemonEntry | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open ]);

  const q = query.trim().toLowerCase();
  const { rows, total, capped } = useMemo(() => {
    if (!q) {
      return {
        rows: allPokemonIndex.slice(0, UNFILTERED_ROWS),
        total: allPokemonIndex.length,
        capped: allPokemonIndex.length > UNFILTERED_ROWS,
      };
    }
    const filtered = allPokemonIndex.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        prettyName(p.name).toLowerCase().includes(q) ||
        String(p.id) === q,
    );
    return {
      rows: filtered.slice(0, FILTERED_ROWS),
      total: filtered.length,
      capped: filtered.length > FILTERED_ROWS,
    };
  }, [q]);

  function pick(p: PokemonEntry) {
    onChange(p);
    setQuery("");
    setOpen(false);
  }

  return (
    <div ref={boxRef} className="relative">
      {value ? (
        <div className="flex items-center gap-3 rounded-lg border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
          {value.sprites.front && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value.sprites.front}
              alt={prettyName(value.name)}
              width={48}
              height={48}
              loading="lazy"
              className="h-12 w-12"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-slate-900 dark:text-white">
              {prettyName(value.name)}{" "}
              <span className="text-sm font-normal text-slate-500">
                {formatDexNumber(value.id)}
              </span>
            </p>
            <p className="flex gap-1">
              {value.types.map((t) => (
                <span
                  key={t}
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                >
                  {t}
                </span>
              ))}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
            aria-label="Clear selection"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-left text-slate-400 hover:border-blue-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-500"
        >
          <span>Select a Pokémon...</span>
          <svg
            className="h-5 w-5 shrink-0 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        </button>
      )}

      {open && !value && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div className="border-b border-slate-200 px-3 py-2 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <svg
                className="h-4 w-4 shrink-0 text-slate-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
                />
              </svg>
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Pokémon..."
                autoComplete="off"
                className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-sm text-slate-400 hover:text-slate-600"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
          <ul role="listbox" className="max-h-80 overflow-auto py-1">
            {rows.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => pick(p)}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {p.sprites.front && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.sprites.front}
                      alt=""
                      width={40}
                      height={40}
                      loading="lazy"
                      className="h-10 w-10 shrink-0"
                    />
                  )}
                  <span className="min-w-0 flex-1 truncate font-medium text-slate-900 dark:text-white">
                    {prettyName(p.name)}
                  </span>
                  <span className="flex shrink-0 gap-1">
                    {p.types.map((t) => (
                      <span
                        key={t}
                        className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                      >
                        {t}
                      </span>
                    ))}
                  </span>
                  <span className="shrink-0 text-sm text-slate-500">
                    {formatDexNumber(p.id)}
                  </span>
                </button>
              </li>
            ))}
            {rows.length === 0 && (
              <li className="px-3 py-4 text-center text-sm text-slate-500">
                No Pokémon match “{query}”.
              </li>
            )}
          </ul>
          <p className="border-t border-slate-200 px-3 py-1.5 text-xs text-slate-400 dark:border-slate-700">
            {capped
              ? `Showing ${rows.length} of ${total} — type a name or number to narrow it down.`
              : `${total} Pokémon`}
          </p>
        </div>
      )}
    </div>
  );
}
