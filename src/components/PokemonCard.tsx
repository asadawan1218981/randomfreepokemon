"use client";

import type { PokemonEntry } from "@/lib/pokemon-types";
import { formatDexNumber, prettyName } from "@/lib/format";
import { pokemonCardBgClass, typeBadgeClass } from "@/lib/type-colors";
import Toggle from "./Toggle";

export interface GeneratedPokemon {
  entry: PokemonEntry;
  /** Nature drawn at random from the selected natures (or all 25). */
  nature: string;
  shiny: boolean;
}

/** "♂ 87.5% · ♀ 12.5%", "Genderless", "♂ 100%" … (genderRate = female / 8). */
export function genderLabel(genderRate: number): string {
  if (genderRate === -1) return "Genderless";
  const femalePct = (genderRate / 8) * 100;
  const malePct = 100 - femalePct;
  if (femalePct === 0) return "♂ 100% male";
  if (malePct === 0) return "♀ 100% female";
  return `♂ ${malePct}% · ♀ ${femalePct}%`;
}

function GenderRatio({ genderRate }: { genderRate: number }) {
  if (genderRate === -1)
    return <span className="text-sm text-slate-500 dark:text-slate-400">Genderless</span>;
  const femalePct = (genderRate / 8) * 100;
  const malePct = 100 - femalePct;
  if (femalePct === 0)
    return <span className="text-sm font-medium text-blue-600">♂ 100%</span>;
  if (malePct === 0)
    return <span className="text-sm font-medium text-pink-600">♀ 100%</span>;
  return (
    <span className="text-sm font-medium">
      <span className="text-blue-600">♂{malePct}%</span>
      <span className="text-slate-400"> / </span>
      <span className="text-pink-600">♀{femalePct}%</span>
    </span>
  );
}

export function playCry(cryUrl: string | null, soundEnabled: boolean): void {
  if (!soundEnabled || !cryUrl) return;
  try {
    const audio = new Audio(cryUrl);
    // Playback failures (blocked autoplay, missing file) are ignored.
    void audio.play().catch(() => {});
  } catch {
    // Audio unavailable — ignore silently.
  }
}

interface PokemonCardProps {
  pokemon: GeneratedPokemon;
  showSprites: boolean;
  soundEnabled: boolean;
  onReroll: () => void;
  onToggleShiny: () => void;
  onOpenDetails: () => void;
}

export default function PokemonCard({
  pokemon,
  showSprites,
  soundEnabled,
  onReroll,
  onToggleShiny,
  onOpenDetails,
}: PokemonCardProps) {
  const { entry, nature, shiny } = pokemon;
  // The dataset has no shiny official artwork, so a shiny card uses the
  // shiny front sprite and falls back to the official artwork if missing.
  const spriteSrc = shiny
    ? entry.sprites.frontShiny ?? entry.sprites.official
    : entry.sprites.official ?? entry.sprites.front;

  return (
    <article
      className={`relative flex flex-col rounded-xl border border-slate-200 p-4 shadow-sm dark:border-slate-700 ${pokemonCardBgClass(
        entry.color
      )}`}
    >
      <button
        type="button"
        onClick={onReroll}
        aria-label={`Reroll ${prettyName(entry.name)}`}
        title="Reroll this Pokémon"
        className="absolute right-3 top-3 z-10 rounded-full bg-white/80 p-1.5 text-lg leading-none text-slate-600 shadow-sm transition hover:bg-white hover:text-slate-900 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-900"
      >
        ↻
      </button>

      <div className="flex h-40 items-center justify-center rounded-lg bg-white/70 dark:bg-slate-900/50">
        {showSprites && spriteSrc ? (
          <img
            src={spriteSrc}
            alt={prettyName(entry.name)}
            loading="lazy"
            width={144}
            height={144}
            className="h-36 w-36 object-contain"
          />
        ) : (
          <span className="text-4xl font-bold text-slate-300 dark:text-slate-600">
            {formatDexNumber(entry.id)}
          </span>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <Toggle checked={shiny} onChange={onToggleShiny} label="Shiny" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Shiny
        </span>
      </div>

      <div className="mt-2 flex items-baseline justify-between gap-2">
        <h3 className="text-lg font-bold leading-tight text-slate-900 dark:text-white">
          {prettyName(entry.name)}
        </h3>
        <span className="shrink-0 text-sm font-medium text-slate-500 dark:text-slate-400">
          {formatDexNumber(entry.id)}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {entry.types.map((type) => (
          <span
            key={type}
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(type)}`}
          >
            {type}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {nature} Nature
        </span>
        <GenderRatio genderRate={entry.genderRate} />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => playCry(entry.cryUrl, soundEnabled)}
          disabled={!soundEnabled || !entry.cryUrl}
          aria-label={`Play ${prettyName(entry.name)}'s cry`}
          className="rounded-full bg-white/70 p-2 text-slate-600 transition hover:bg-white disabled:opacity-50 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:bg-slate-900"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onOpenDetails}
          className="flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-white dark:bg-slate-900/50 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="16" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12.01" y2="8" />
          </svg>
          More
        </button>
      </div>
    </article>
  );
}
