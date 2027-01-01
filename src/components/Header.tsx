"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { searchIndex, allTypes } from "@/lib/data";
import { prettyName } from "@/lib/format";
import {
  GAME_LINKS,
  MORE_LINKS,
  SEARCHABLE_LINKS,
  TOOL_LINKS,
  type NavLink,
} from "@/lib/nav";

interface SearchResult {
  label: string;
  href: string;
  kind: string;
}

const NAV_GROUPS: { label: string; href: string; links: NavLink[] }[] = [
  { label: "Tools", href: "/tools", links: TOOL_LINKS },
  { label: "Games", href: "/games", links: GAME_LINKS },
  { label: "Blog", href: "/blog", links: [] },
  { label: "More", href: "/know-your-pokemon", links: MORE_LINKS },
];

function PokeBallDot() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-block h-8 w-8 shrink-0 overflow-hidden rounded-full border-2 border-slate-900 bg-white dark:border-white"
    >
      <span className="absolute inset-x-0 top-0 h-1/2 bg-red-500" />
      <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-slate-900" />
      <span className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-900 bg-white" />
    </span>
  );
}

export default function Header() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  // The layout's init script already applied the saved theme before first
  // paint; read the real state here so the toggle icon matches.
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  // Debounced live search (~150 ms) over the tiny local search index.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim().toLowerCase()), 150);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const results: SearchResult[] = debounced
    ? [
        ...SEARCHABLE_LINKS.filter((l) =>
          l.label.toLowerCase().includes(debounced)
        ).map((l) => ({ label: l.label, href: l.href, kind: l.kind })),
        ...searchIndex
          .filter(
            (p) =>
              p.name.toLowerCase().includes(debounced) ||
              p.types.some((t) => t.toLowerCase().includes(debounced))
          )
          .slice(0, 6)
          .map((p) => ({
            label: prettyName(p.name),
            href: `/know-your-pokemon/${p.slug}`,
            kind: "Pokémon",
          })),
      ].slice(0, 8)
    : [];

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("rpp-theme", next ? "dark" : "light");
    } catch {
      // Storage unavailable (private mode etc.) — theme still applies.
    }
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2" aria-label="Random Pokémon Picker — home">
          <PokeBallDot />
          <span className="text-lg font-bold lowercase tracking-tight text-slate-900 dark:text-white">
            random pokémon picker
          </span>
        </Link>

        {/* Desktop nav with dropdown menus */}
        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_GROUPS.map((group) =>
            group.links.length === 0 ? (
              <Link
                key={group.label}
                href={group.href}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {group.label}
              </Link>
            ) : (
              <div key={group.label} className="relative">
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={openMenu === group.label}
                  onClick={() =>
                    setOpenMenu(openMenu === group.label ? null : group.label)
                  }
                  className="cursor-pointer rounded-md px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {group.label} ▾
                </button>
                {openMenu === group.label && (
                  <>
                    <button
                      aria-label="Close menu"
                      className="fixed inset-0 cursor-default"
                      onClick={() => setOpenMenu(null)}
                      tabIndex={-1}
                    />
                    <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                      {group.links.map((link) => (
                        <Link
                          key={link.href + link.label}
                          href={link.href}
                          onClick={() => setOpenMenu(null)}
                          className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )
          )}
        </nav>

        <div className="flex-1" />

        {/* Live search */}
        <div className="relative hidden w-56 sm:block md:w-64">
          <label htmlFor="header-search" className="sr-only">
            Find a tool or Pokémon
          </label>
          <input
            id="header-search"
            type="search"
            value={query}
            placeholder="Find a tool…"
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") closeSearch();
            }}
            className="w-full rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
          {searchOpen && debounced && (
            <>
              <button
                aria-label="Close search results"
                className="fixed inset-0 cursor-default"
                onClick={() => setSearchOpen(false)}
                tabIndex={-1}
              />
              <div className="absolute right-0 top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                {results.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                    No tools or Pokémon match “{debounced}”.
                  </p>
                ) : (
                  results.map((r) => (
                    <Link
                      key={r.kind + r.href}
                      href={r.href}
                      onClick={closeSearch}
                      className="flex items-center justify-between gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <span>{r.label}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {r.kind}
                      </span>
                    </Link>
                  ))
                )}
                {debounced && (
                  <p className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400 dark:border-slate-800">
                    {allTypes.length} types · {searchIndex.length.toLocaleString()} Pokémon
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        <a
          href="https://discord.gg/j5BCgUg8XP"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden rounded-full bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 sm:block"
        >
          Discord
        </a>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          aria-pressed={dark}
          className="cursor-pointer rounded-full border border-slate-300 px-3 py-2 text-sm transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
        >
          {dark ? "☀ light" : "☾ dark"}
        </button>

        <button
          type="button"
          className="cursor-pointer rounded-md p-2 text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 dark:border-slate-800 dark:bg-slate-950 lg:hidden">
          <div className="pt-3">
            <label htmlFor="header-search-mobile" className="sr-only">
              Find a tool or Pokémon
            </label>
            <input
              id="header-search-mobile"
              type="search"
              value={query}
              placeholder="Find a tool…"
              autoComplete="off"
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-full border border-slate-300 bg-slate-50 px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            />
            {debounced &&
              results.slice(0, 5).map((r) => (
                <Link
                  key={r.kind + r.href}
                  href={r.href}
                  onClick={() => {
                    closeSearch();
                    setMobileOpen(false);
                  }}
                  className="mt-1 flex items-center justify-between rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <span>{r.label}</span>
                  <span className="text-xs text-slate-400">{r.kind}</span>
                </Link>
              ))}
          </div>
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="mt-3">
              <p className="px-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {group.label}
              </p>
              <Link
                href={group.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                {group.label === "Blog" ? "Blog" : `All ${group.label}`}
              </Link>
              {group.links.map((link) => (
                <Link
                  key={link.href + link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
          <a
            href="https://discord.gg/j5BCgUg8XP"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block rounded-full bg-indigo-600 px-4 py-2 text-center text-sm font-medium text-white"
          >
            Join us on Discord
          </a>
        </div>
      )}
      {/* Festive banner — remove after New Year */}
      <div className="border-t border-emerald-200 bg-emerald-50 px-4 py-2 text-center text-sm font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
        <span aria-hidden="true">🎉 </span>
        Happy New Year! May Allah bless you with success in your vision this year — start it with a lucky spin,{" "}
        <Link
          href="/games/pokemon-roulette"
          className="underline decoration-2 underline-offset-2 hover:text-emerald-600"
        >
          play today&apos;s run
        </Link>
        <span aria-hidden="true"> ❄️</span>
      </div>
    </header>
  );
}
