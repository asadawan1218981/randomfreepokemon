"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { allPokemonIndex } from "@/lib/data";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";

/**
 * Searchable Pokémon picker for one side of a fusion. Empty: a search
 * input. Picked: a parent card (sprite, name, type badges, BST, × remove).
 */
export default function ParentPicker({
  id,
  value,
  onChange,
  excludeId,
}: {
  id: string;
  value: PokemonEntry | null;
  onChange: (p: PokemonEntry | null) => void;
  excludeId: number | null;
}) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return allPokemonIndex
      .filter((p) => {
        if (excludeId !== null && p.id === excludeId) return false;
        return (
          p.name.toLowerCase().includes(q) ||
          prettyName(p.name).toLowerCase().includes(q) ||
          String(p.id) === q
        );
      })
      .slice(0, 30);
  }, [query, excludeId]);

  return (
    <div ref={boxRef} className="relative">
      {value ? (
        <div className="relative rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => {
              onChange(null);
              setQuery("");
            }}
            aria-label={`Remove ${prettyName(value.name)}`}
            className="absolute right-2 top-2 rounded-md px-2 py-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
          <div className="flex items-center gap-3">
            {(value.sprites.front ?? value.sprites.official) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value.sprites.front ?? value.sprites.official ?? ""}
                alt={prettyName(value.name)}
                width={64}
                height={64}
                loading="lazy"
                className="h-16 w-16 shrink-0"
              />
            )}
            <div className="min-w-0">
              <p className="truncate font-bold text-slate-900 dark:text-white">
                {prettyName(value.name)}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-1">
                {value.types.map((t) => (
                  <span
                    key={t}
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                  >
                    {t}
                  </span>
                ))}
                <span className="ml-1 text-xs text-slate-500 dark:text-slate-400">
                  BST {value.total}
                </span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          <input
            id={id}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder="Select Pokémon..."
            autoComplete="off"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-9 text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          >
            ⌕
          </span>
          {open && results.length > 0 && (
            <ul className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
              {results.map((p) => (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(p);
                      setQuery("");
                      setOpen(false);
                    }}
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
                    <span className="min-w-0 flex-1 truncate text-slate-900 dark:text-white">
                      {prettyName(p.name)}
                      <span className="ml-2 text-sm text-slate-500">
                        #{String(p.id).padStart(3, "0")}
                      </span>
                    </span>
                    <span className="flex gap-1">
                      {p.types.map((t) => (
                        <span
                          key={t}
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                        >
                          {t}
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {open && query.trim() && results.length === 0 && (
            <p className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 shadow-lg dark:border-slate-700 dark:bg-slate-900">
              No Pokémon match “{query}”.
            </p>
          )}
        </>
      )}
    </div>
  );
}
