"use client";

import { useEffect, useRef, useState } from "react";
import { allPokemonIndex } from "@/lib/data";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName, formatDexNumber } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";

/** Searchable Pokémon picker: text input + dropdown over the local index. */
export default function PokemonSelect({
  label,
  value,
  onChange,
  placeholder = "Search Pokémon…",
  filter,
  id,
}: {
  label: string;
  value: PokemonEntry | null;
  onChange: (p: PokemonEntry | null) => void;
  placeholder?: string;
  filter?: (p: PokemonEntry) => boolean;
  id: string;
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

  const results = query.trim()
    ? allPokemonIndex
        .filter((p) => {
          if (filter && !filter(p)) return false;
          const q = query.trim().toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            prettyName(p.name).toLowerCase().includes(q) ||
            String(p.id) === q
          );
        })
        .slice(0, 30)
    : [];

  return (
    <div ref={boxRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        {label}
      </label>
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
            onClick={() => {
              onChange(null);
              setQuery("");
            }}
            className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
            aria-label="Clear selection"
          >
            ✕
          </button>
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
            placeholder={placeholder}
            autoComplete="off"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          />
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
                        {formatDexNumber(p.id)}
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
