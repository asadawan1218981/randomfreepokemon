"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

export interface SearchOption {
  value: string;
  label: string;
  badge?: ReactNode;
  sub?: string;
}

/**
 * Searchable dropdown: a button showing the current choice (or a
 * placeholder) that opens a filterable list. Used for held items and for
 * the four move slots in a team member card.
 */
export default function SearchSelect({
  value,
  options,
  onChange,
  placeholder,
  disabled = false,
  ariaLabel,
  renderValue,
}: {
  value: string;
  options: SearchOption[];
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
  ariaLabel: string;
  renderValue?: (option: SearchOption) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);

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

  const selected = options.find((o) => o.value === value);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? options.filter(
          (o) =>
            o.label.toLowerCase().includes(q) ||
            o.value.toLowerCase().includes(q)
        )
      : options;
    return list.slice(0, 60);
  }, [options, query]);

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => {
          setQuery("");
          setOpen((v) => !v);
        }}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm text-slate-700 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
      >
        <span className="min-w-0 flex-1 truncate">
          {selected ? (
            renderValue ? (
              renderValue(selected)
            ) : (
              selected.label
            )
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </span>
        <span aria-hidden="true" className="shrink-0 text-xs text-slate-400">
          ↕
        </span>
      </button>
      {open && !disabled && (
        <div className="absolute z-30 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <input
            type="text"
            value={query}
            autoFocus
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type to filter…"
            aria-label={`Filter ${ariaLabel}`}
            className="w-full border-b border-slate-200 px-3 py-2 text-sm outline-none dark:border-slate-700 dark:bg-slate-900"
          />
          <ul className="max-h-64 overflow-auto py-1">
            {value && (
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onChange("");
                    setOpen(false);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {placeholder} (clear)
                </button>
              </li>
            )}
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-slate-500">
                No matches for “{query}”.
              </li>
            ) : (
              filtered.map((o) => (
                <li key={o.value}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {o.badge}
                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                    {o.sub && (
                      <span className="shrink-0 text-xs text-slate-400">{o.sub}</span>
                    )}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
