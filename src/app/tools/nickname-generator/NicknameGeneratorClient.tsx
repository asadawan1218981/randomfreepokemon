"use client";

import { useMemo, useState } from "react";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName, formatDexNumber } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import NicknamePicker from "./NicknamePicker";
import {
  NICKNAME_TABS,
  NICKNAMES_PER_TAB,
  generateNicknameSet,
  type NicknameTab,
} from "./nicknames";

export default function NicknameGeneratorClient() {
  const [pokemon, setPokemon] = useState<PokemonEntry | null>(null);
  const [tab, setTab] = useState<NicknameTab>("cute");
  const [seed, setSeed] = useState(0);
  const [copied, setCopied] = useState<string | null>(null);

  const ideas = useMemo(
    () => (pokemon ? generateNicknameSet(pokemon, seed) : null),
    [pokemon, seed],
  );

  function choose(p: PokemonEntry | null) {
    setPokemon(p);
    setSeed(0);
    setCopied(null);
  }

  async function copy(name: string) {
    try {
      await navigator.clipboard.writeText(name);
      setCopied(name);
    } catch {
      // Clipboard API unavailable (non-secure context): fall back to a
      // selectable input so the name can still be copied by hand.
      setCopied(`fallback:${name}`);
    }
  }

  const tabIdeas = ideas ? ideas[tab] : [];

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Choose a Pokémon
        </h2>
        <div className="mt-4">
          <NicknamePicker value={pokemon} onChange={choose} />
        </div>
        {pokemon && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {pokemon.sprites.official && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={pokemon.sprites.official}
                alt={prettyName(pokemon.name)}
                width={72}
                height={72}
                className="h-18 w-18"
              />
            )}
            <div>
              <p className="text-lg font-bold text-slate-900 dark:text-white">
                {prettyName(pokemon.name)}{" "}
                <span className="text-sm font-normal text-slate-500">
                  {formatDexNumber(pokemon.id)}
                </span>
              </p>
              <p className="mt-1 flex gap-1">
                {pokemon.types.map((t) => (
                  <span
                    key={t}
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                  >
                    {t}
                  </span>
                ))}
              </p>
            </div>
          </div>
        )}
      </section>

      {pokemon && ideas ? (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Nicknames for {prettyName(pokemon.name)}
            </h2>
            <button
              type="button"
              onClick={() => {
                setSeed((s) => s + 1);
                setCopied(null);
              }}
              className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
            >
              ↻ Shuffle names
            </button>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {NICKNAMES_PER_TAB * NICKNAME_TABS.length} ideas, {NICKNAMES_PER_TAB} in
            each style — every one 12 characters or fewer, so it fits in the
            game.
          </p>

          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Nickname styles">
            {NICKNAME_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                title={t.hint}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${
                  tab === t.key
                    ? "bg-blue-600 text-white"
                    : "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <ul className="mt-4 space-y-2">
            {tabIdeas.map((idea) => (
              <li
                key={idea.name}
                className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-800"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {idea.name}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                    {idea.reason}
                  </p>
                </div>
                {copied === `fallback:${idea.name}` ? (
                  <input
                    readOnly
                    value={idea.name}
                    onFocus={(e) => e.target.select()}
                    aria-label="Nickname to copy"
                    className="w-32 shrink-0 rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-900"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => copy(idea.name)}
                    className="shrink-0 rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-white dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    {copied === idea.name ? "✓ Copied!" : "Copy"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
          Pick a Pokémon above and get nickname ideas made just for it — cute,
          cool, funny and fierce, each with a note on why it fits.
        </p>
      )}
    </div>
  );
}
