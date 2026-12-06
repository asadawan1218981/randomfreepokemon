"use client";

import Link from "next/link";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName, formatDexNumber } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import { spriteUrl } from "./game-utils";

/** Shared result card used by the games: sprite, name, types, Pokédex link. */
export default function PokemonResultCard({
  entry,
  showCry = false,
}: {
  entry: PokemonEntry;
  showCry?: boolean;
}) {
  const playCry = () => {
    if (!entry.cryUrl) return;
    const audio = new Audio(entry.cryUrl);
    audio.play().catch(() => {
      /* Cries are a nicety — ignore playback errors silently. */
    });
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <img
        src={spriteUrl(entry)}
        alt={prettyName(entry.name)}
        loading="lazy"
        width={192}
        height={192}
        className="mx-auto h-48 w-48 object-contain"
      />
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
        {formatDexNumber(entry.id)}
      </p>
      <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
        {prettyName(entry.name)}
      </h2>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {entry.types.map((t) => (
          <span
            key={t}
            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={`/know-your-pokemon/${entry.slug}`}
          className="rounded-full bg-red-500 px-5 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
        >
          View in Pokédex
        </Link>
        {showCry && entry.cryUrl && (
          <button
            type="button"
            onClick={playCry}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            🔊 Play cry
          </button>
        )}
      </div>
    </div>
  );
}
