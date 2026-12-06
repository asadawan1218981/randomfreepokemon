"use client";

import { useEffect, useMemo, useState } from "react";
import { allNatures, allTypes, typeByName } from "@/lib/data";
import { formatDexNumber, formatHeight, formatWeight, prettyName } from "@/lib/format";
import { typeBadgeClass, typeBgClass } from "@/lib/type-colors";
import {
  genderLabel,
  playCry,
  type GeneratedPokemon,
} from "./PokemonCard";

type SpriteKind = "official" | "animated" | "front" | "dream";

const SPRITE_LABELS: { kind: SpriteKind; label: string }[] = [
  { kind: "official", label: "Official Artwork" },
  { kind: "animated", label: "Animated" },
  { kind: "front", label: "Pixel" },
  { kind: "dream", label: "Dream World" },
];

const STAT_LABELS: { key: keyof GeneratedPokemon["entry"]["stats"]; label: string }[] = [
  { key: "hp", label: "HP" },
  { key: "attack", label: "Attack" },
  { key: "defense", label: "Defense" },
  { key: "specialAttack", label: "Sp. Atk" },
  { key: "specialDefense", label: "Sp. Def" },
  { key: "speed", label: "Speed" },
];

/** Nature stat names ("special-attack") vs entry stat keys ("specialAttack"). */
const NATURE_STAT_NAMES: Record<string, string> = {
  hp: "hp",
  attack: "attack",
  defense: "defense",
  specialAttack: "special-attack",
  specialDefense: "special-defense",
  speed: "speed",
};

/**
 * Best-nature heuristic: the nature that boosts the Pokémon's highest
 * non-HP base stat and lowers its lowest non-HP base stat. This is only a
 * rule of thumb — a real competitive set may want a different nature.
 */
function bestNature(entry: GeneratedPokemon["entry"]): string | null {
  const nonHp = STAT_LABELS.filter((s) => s.key !== "hp");
  let highest = nonHp[0];
  let lowest = nonHp[0];
  for (const s of nonHp) {
    if (entry.stats[s.key] > entry.stats[highest.key]) highest = s;
    if (entry.stats[s.key] < entry.stats[lowest.key]) lowest = s;
  }
  const match = allNatures.find(
    (n) =>
      n.increasedStat === NATURE_STAT_NAMES[highest.key] &&
      n.decreasedStat === NATURE_STAT_NAMES[lowest.key]
  );
  return match ? match.name : null;
}

/** Effectiveness of each attacking type against this Pokémon's type(s). */
function typeMatchups(defendingTypes: string[]): {
  weaknesses: string[];
  resistances: string[];
  immunities: string[];
} {
  const weaknesses: string[] = [];
  const resistances: string[] = [];
  const immunities: string[] = [];
  for (const attacking of allTypes) {
    const info = typeByName.get(attacking.name);
    if (!info) continue;
    let multiplier = 1;
    for (const defending of defendingTypes) {
      if (info.doubleDamageTo.includes(defending)) multiplier *= 2;
      else if (info.halfDamageTo.includes(defending)) multiplier *= 0.5;
      else if (info.noDamageTo.includes(defending)) multiplier *= 0;
    }
    if (multiplier === 0) immunities.push(attacking.name);
    else if (multiplier > 1) weaknesses.push(attacking.name);
    else if (multiplier < 1) resistances.push(attacking.name);
  }
  return { weaknesses, resistances, immunities };
}

interface PokemonModalProps {
  pokemon: GeneratedPokemon;
  soundEnabled: boolean;
  onClose: () => void;
}

export default function PokemonModal({
  pokemon,
  soundEnabled,
  onClose,
}: PokemonModalProps) {
  const { entry, nature } = pokemon;
  const [shiny, setShiny] = useState(pokemon.shiny);
  const [spriteKind, setSpriteKind] = useState<SpriteKind>("official");

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const matchups = useMemo(() => typeMatchups(entry.types), [entry.types]);
  const best = useMemo(() => bestNature(entry), [entry]);

  // Resolve the chosen sprite, falling back gracefully when a variant
  // is missing in the data (animated/dream-world are null for many entries).
  // Shiny only has a front sprite in the data, so shiny + any other kind
  // falls back to the shiny front sprite.
  const spriteSrc: string | null = useMemo(() => {
    if (shiny) return entry.sprites.frontShiny ?? entry.sprites.official;
    switch (spriteKind) {
      case "animated":
        return entry.sprites.animated ?? entry.sprites.front;
      case "front":
        return entry.sprites.front ?? entry.sprites.official;
      case "dream":
        return entry.sprites.dreamWorld ?? entry.sprites.official;
      default:
        return entry.sprites.official ?? entry.sprites.front;
    }
  }, [shiny, spriteKind, entry.sprites]);

  const accent = typeBgClass(entry.types[0] ?? "normal");

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={prettyName(entry.name)}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl dark:bg-slate-900 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-slate-400">
              {formatDexNumber(entry.id)} · gen {entry.generation} · {entry.region}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {prettyName(entry.name)}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {entry.category}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center gap-3">
          <div className="flex h-48 w-full items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800">
            {spriteSrc ? (
              <img
                src={spriteSrc}
                alt={prettyName(entry.name)}
                width={192}
                height={192}
                className="h-48 w-48 object-contain"
              />
            ) : (
              <span className="text-slate-400">no sprite available</span>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Sprite style">
            {SPRITE_LABELS.map((s) => (
              <button
                key={s.kind}
                type="button"
                role="radio"
                aria-checked={spriteKind === s.kind}
                onClick={() => setSpriteKind(s.kind)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  spriteKind === s.kind
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={shiny}
              onChange={(e) => setShiny(e.target.checked)}
              className="h-4 w-4 accent-amber-500"
            />
            ✨ shiny
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-1">
          {entry.types.map((type) => (
            <span
              key={type}
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${typeBadgeClass(type)}`}
            >
              {type}
            </span>
          ))}
          {(entry.isLegendary || entry.isMythical) && (
            <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800 dark:bg-purple-900 dark:text-purple-200">
              {entry.isLegendary ? "legendary" : "mythical"}
            </span>
          )}
        </div>

        {entry.flavorText && (
          <p className="mt-4 text-sm leading-relaxed text-slate-600 italic dark:text-slate-300">
            “{entry.flavorText}”
          </p>
        )}

        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-slate-400">height</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{formatHeight(entry.height)}</dd>
          </div>
          <div>
            <dt className="text-slate-400">weight</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{formatWeight(entry.weight)}</dd>
          </div>
          <div>
            <dt className="text-slate-400">generation</dt>
            <dd className="font-medium text-slate-900 dark:text-white">gen {entry.generation}</dd>
          </div>
          <div>
            <dt className="text-slate-400">region</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{entry.region}</dd>
          </div>
          <div>
            <dt className="text-slate-400">gender</dt>
            <dd className="font-medium text-slate-900 dark:text-white">{genderLabel(entry.genderRate)}</dd>
          </div>
          <div>
            <dt className="text-slate-400">assigned nature</dt>
            <dd className="font-medium capitalize text-slate-900 dark:text-white">{nature}</dd>
          </div>
        </dl>

        <div className="mt-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">abilities</h3>
          <ul className="mt-1 flex flex-wrap gap-2 text-sm">
            {entry.abilities.map((a) => (
              <li
                key={a.name}
                className="rounded-full bg-slate-100 px-3 py-1 capitalize dark:bg-slate-800"
              >
                {prettyName(a.name)}
                {a.isHidden ? " (hidden)" : ""}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            base stats <span className="font-normal text-slate-400">· total {entry.total}</span>
          </h3>
          <div className="mt-2 space-y-2">
            {STAT_LABELS.map((s) => (
              <div key={s.key} className="flex items-center gap-2 text-sm">
                <span className="w-16 shrink-0 text-slate-500 dark:text-slate-400">{s.label}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full ${accent}`}
                    style={{ width: `${Math.min(100, (entry.stats[s.key] / 255) * 100)}%` }}
                  />
                </div>
                <span className="w-8 shrink-0 text-right font-medium text-slate-900 dark:text-white">
                  {entry.stats[s.key]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <h3 className="font-semibold text-red-600">weak to</h3>
            <p className="mt-1 capitalize text-slate-600 dark:text-slate-300">
              {matchups.weaknesses.length ? matchups.weaknesses.join(", ") : "none"}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-green-600">resists</h3>
            <p className="mt-1 capitalize text-slate-600 dark:text-slate-300">
              {matchups.resistances.length ? matchups.resistances.join(", ") : "none"}
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-500">immune to</h3>
            <p className="mt-1 capitalize text-slate-600 dark:text-slate-300">
              {matchups.immunities.length ? matchups.immunities.join(", ") : "none"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            best nature (heuristic):{" "}
            <span className="font-semibold capitalize text-slate-900 dark:text-white">
              {best ?? "—"}
            </span>
          </p>
          <button
            type="button"
            onClick={() => playCry(entry.cryUrl, soundEnabled)}
            disabled={!soundEnabled || !entry.cryUrl}
            className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-200"
          >
            🔊 play cry
          </button>
          <a
            href={`/know-your-pokemon/${entry.slug}`}
            className="rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            full pokédex page →
          </a>
        </div>
      </div>
    </div>
  );
}
