"use client";

import { useEffect, useMemo, useState } from "react";
import { allItems, allMoves, allNatures, allTypes } from "@/lib/data";
import { prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import type { PokemonEntry } from "@/lib/pokemon-types";
import PokemonSelect from "@/components/tools/PokemonSelect";
import Toggle from "@/components/Toggle";
import SearchSelect, { type SearchOption } from "./SearchSelect";
import learnsetsData from "../../../../data/learnsets.json";
import {
  STAT_KEYS,
  STAT_LABELS,
  STAT_LONG,
  emptySlot,
  level100Stats,
  type Slot,
  type StatKey,
} from "./analysis";

/**
 * Learnsets generated from data/pokemon.json at build time
 * (slug -> indices into allMoves, same order as data/moves.json).
 * Used so each move dropdown lists only the Pokémon's real learnset.
 */
const LEARNSETS = learnsetsData as Record<string, number[]>;

function backSpriteUrl(sprite: string | null): string | null {
  if (!sprite) return null;
  // PokeAPI/sprites hosts back sprites alongside the front ones:
  // .../pokemon/25.png -> .../pokemon/back/25.png
  // .../pokemon/shiny/25.png -> .../pokemon/back/shiny/25.png
  if (sprite.includes("/shiny/")) {
    return sprite.replace("/pokemon/shiny/", "/pokemon/back/shiny/");
  }
  return sprite.replace("/pokemon/", "/pokemon/back/");
}

function PokeballPlaceholder() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className="h-16 w-16"
      role="img"
    >
      <circle cx="32" cy="32" r="28" fill="#fff" stroke="#1e293b" strokeWidth="4" />
      <path d="M4 32 a28 28 0 0 1 56 0 z" fill="#ef4444" />
      <rect x="4" y="28" width="56" height="8" fill="#1e293b" />
      <circle cx="32" cy="32" r="9" fill="#fff" stroke="#1e293b" strokeWidth="4" />
      <circle cx="32" cy="32" r="4" fill="#fff" stroke="#1e293b" strokeWidth="2" />
    </svg>
  );
}

function moveOption(moveName: string): SearchOption | null {
  const m = allMoves.find((x) => x.name === moveName);
  if (!m) return null;
  return {
    value: m.name,
    label: prettyName(m.name),
    badge: (
      <span
        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(m.type)}`}
      >
        {m.type}
      </span>
    ),
    sub: m.power != null ? String(m.power) : "—",
  };
}

export default function MemberCard({
  index,
  slot,
  onChange,
  onClear,
  pokemonFilter,
}: {
  index: number;
  slot: Slot;
  onChange: (patch: Partial<Slot>) => void;
  onClear: () => void;
  pokemonFilter: (p: PokemonEntry) => boolean;
}) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  const filled = slot.pokemon !== null;

  const learnableMoves = useMemo(() => {
    if (!slot.pokemon) return [];
    const indices = LEARNSETS[slot.pokemon.slug];
    if (!indices) return allMoves;
    return indices
      .map((i) => allMoves[i])
      .filter((m): m is (typeof allMoves)[number] => !!m);
  }, [slot.pokemon]);

  const moveOptions: SearchOption[] = useMemo(
    () =>
      learnableMoves.map((m) => ({
        value: m.name,
        label: prettyName(m.name),
        badge: (
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(m.type)}`}
          >
            {m.type}
          </span>
        ),
        sub: m.power != null ? String(m.power) : "—",
      })),
    [learnableMoves]
  );

  const itemOptions: SearchOption[] = useMemo(
    () =>
      allItems.map((it) => ({
        value: it.name,
        label: prettyName(it.name),
        sub: it.effect ? it.effect.slice(0, 60) : undefined,
      })),
    []
  );

  const stats = slot.pokemon
    ? level100Stats(slot.pokemon, slot.evs, slot.ivs, slot.nature)
    : null;

  const spriteBase = slot.pokemon
    ? slot.shiny
      ? slot.pokemon.sprites.frontShiny ?? slot.pokemon.sprites.front
      : slot.pokemon.sprites.front
    : null;
  const desiredSprite = slot.backView
    ? backSpriteUrl(spriteBase) ?? spriteBase
    : spriteBase;
  const [spriteSrc, setSpriteSrc] = useState<string | null>(desiredSprite);
  const [fellBack, setFellBack] = useState(false);
  useEffect(() => {
    setSpriteSrc(desiredSprite);
    setFellBack(false);
  }, [desiredSprite]);

  const evTotal = STAT_KEYS.reduce((sum, k) => sum + (slot.evs[k] ?? 0), 0);

  function setMoveAt(j: number, value: string) {
    const moves = [...slot.moves];
    while (moves.length < 4) moves.push("");
    moves[j] = value;
    onChange({ moves });
  }

  function setEv(key: StatKey, raw: number) {
    const clamped = Math.max(0, Math.min(252, Number.isNaN(raw) ? 0 : Math.floor(raw)));
    const others = evTotal - (slot.evs[key] ?? 0);
    const allowed = Math.max(0, 510 - others);
    onChange({ evs: { ...slot.evs, [key]: Math.min(clamped, allowed) } });
  }

  function setIv(key: StatKey, raw: number) {
    const clamped = Math.max(0, Math.min(31, Number.isNaN(raw) ? 0 : Math.floor(raw)));
    onChange({ ivs: { ...slot.ivs, [key]: clamped } });
  }

  function pickPokemon(p: PokemonEntry | null) {
    if (!p) {
      onClear();
      return;
    }
    // Fresh slot for the new Pokémon; the ability is left unset so the
    // dropdown shows "<Name>'s Ability" until the user picks one.
    onChange({
      ...emptySlot(),
      pokemon: p,
    });
  }

  return (
    <section
      aria-label={`Team member ${index + 1}`}
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
    >
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <PokemonSelect
            id={`member-${index}`}
            label={`Team Member ${index + 1}: Choose Pokémon`}
            value={slot.pokemon}
            onChange={pickPokemon}
            filter={pokemonFilter}
            placeholder="Choose Pokémon"
          />
        </div>
        {filled && (
          <button
            type="button"
            onClick={onClear}
            aria-label={`Remove team member ${index + 1}`}
            className="mt-7 shrink-0 rounded-md px-2 py-1 text-lg leading-none text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
          >
            ×
          </button>
        )}
      </div>

      <div className="mt-4 flex gap-4">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
          {filled && spriteSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={spriteSrc}
              alt={prettyName(slot.pokemon!.name)}
              width={96}
              height={96}
              loading="lazy"
              className="h-24 w-24 object-contain"
              onError={() => {
                if (!fellBack && spriteSrc !== spriteBase && spriteBase) {
                  setFellBack(true);
                  setSpriteSrc(spriteBase);
                }
              }}
            />
          ) : (
            <PokeballPlaceholder />
          )}
          {filled && (
            <button
              type="button"
              onClick={() => setLightbox(true)}
              aria-label={`View ${prettyName(slot.pokemon!.name)} larger`}
              className="absolute right-1.5 top-1.5 rounded-md bg-white/80 p-1 text-slate-500 shadow-sm hover:text-slate-900 dark:bg-slate-900/70 dark:text-slate-300"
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
                <path d="M15 3h6v6" />
                <path d="M9 21H3v-6" />
                <path d="M21 3l-7 7" />
                <path d="M3 21l7-7" />
              </svg>
            </button>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <label
              htmlFor={`ability-${index}`}
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              {filled
                ? `${prettyName(slot.pokemon!.name)}'s Ability`
                : "No Pokémon's Ability"}
            </label>
            <select
              id={`ability-${index}`}
              value={slot.ability}
              disabled={!filled}
              onChange={(e) => onChange({ ability: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">
                {filled
                  ? `${prettyName(slot.pokemon!.name)}'s Ability`
                  : "No Pokémon's Ability"}
              </option>
              {slot.pokemon?.abilities.map((a) => (
                <option key={a.name} value={a.name}>
                  {prettyName(a.name)}
                  {a.isHidden ? " (Hidden)" : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Held Item
            </span>
            <SearchSelect
              value={slot.item}
              options={itemOptions}
              onChange={(item) => onChange({ item })}
              placeholder="No Item"
              disabled={!filled}
              ariaLabel={`Held item for team member ${index + 1}`}
            />
          </div>
        </div>
      </div>

      {filled && stats && (
        <div className="mt-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Stats (Lv. 100)
          </h3>
          <dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2">
            {STAT_KEYS.map((k) => (
              <div key={k}>
                <div className="flex justify-between text-xs">
                  <dt className="text-slate-600 dark:text-slate-300">
                    {STAT_LABELS[k]}
                  </dt>
                  <dd className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {stats[k]}
                  </dd>
                </div>
                <div className="mt-0.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full bg-blue-500"
                    style={{ width: `${Math.min(100, (stats[k] / 500) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>

          <div className="mt-3 flex items-center gap-5">
            <span className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <Toggle
                checked={slot.shiny}
                onChange={(v) => onChange({ shiny: v })}
                label="Shiny"
              />
              Shiny
            </span>
            <span className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <Toggle
                checked={slot.backView}
                onChange={(v) => onChange({ backView: v })}
                label="Back View"
              />
              Back View
            </span>
          </div>

          <div className="mt-3 rounded-lg border border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setAdvancedOpen((v) => !v)}
              aria-expanded={advancedOpen}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/60"
            >
              Advanced (EVs, IVs, Nature...)
              <span
                aria-hidden="true"
                className={`text-slate-400 transition-transform ${advancedOpen ? "rotate-180" : ""}`}
              >
                ⌄
              </span>
            </button>
            {advancedOpen && (
              <div className="space-y-4 border-t border-slate-200 px-3 py-3 dark:border-slate-700">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor={`nature-${index}`}
                      className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Nature
                    </label>
                    <select
                      id={`nature-${index}`}
                      value={slot.nature}
                      onChange={(e) => onChange({ nature: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="">No Nature</option>
                      {allNatures.map((n) => (
                        <option key={n.name} value={n.name}>
                          {n.name.charAt(0).toUpperCase() + n.name.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor={`tera-${index}`}
                      className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Tera Type
                    </label>
                    <select
                      id={`tera-${index}`}
                      value={slot.tera ?? ""}
                      onChange={(e) =>
                        onChange({ tera: e.target.value || null })
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="">No Tera Type</option>
                      {[...allTypes.map((t) => t.name), "stellar"].map((t) => (
                        <option key={t} value={t}>
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <p className="mb-2 flex justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      EVs
                    </span>
                    <span className="text-slate-500">
                      {evTotal} / 510 used
                    </span>
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {STAT_KEYS.map((k) => (
                      <label key={k} className="text-xs text-slate-600 dark:text-slate-300">
                        {STAT_LONG[k]}
                        <input
                          type="number"
                          min={0}
                          max={252}
                          step={4}
                          value={slot.evs[k] ?? 0}
                          onChange={(e) => setEv(k, parseInt(e.target.value, 10))}
                          className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                    IVs
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {STAT_KEYS.map((k) => (
                      <label key={k} className="text-xs text-slate-600 dark:text-slate-300">
                        {STAT_LONG[k]}
                        <input
                          type="number"
                          min={0}
                          max={31}
                          value={slot.ivs[k] ?? 31}
                          onChange={(e) => setIv(k, parseInt(e.target.value, 10))}
                          className="mt-0.5 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((j) => {
          const value = slot.moves[j] ?? "";
          const opts = [...moveOptions];
          if (value && !opts.some((o) => o.value === value)) {
            const extra = moveOption(value);
            if (extra) opts.unshift(extra);
          }
          return (
            <SearchSelect
              key={j}
              value={value}
              options={opts}
              onChange={(v) => setMoveAt(j, v)}
              placeholder="No Move"
              disabled={!filled}
              ariaLabel={`Move ${j + 1} for team member ${index + 1}`}
              renderValue={(o) => (
                <span className="flex items-center gap-1.5">
                  {o.badge}
                  <span className="truncate">{o.label}</span>
                  <span className="ml-auto shrink-0 text-xs text-slate-400">
                    {o.sub}
                  </span>
                </span>
              )}
            />
          );
        })}
      </div>

      {lightbox && slot.pokemon && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={prettyName(slot.pokemon.name)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setLightbox(false)}
        >
          <div
            className="rounded-2xl bg-white p-6 text-center dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              {prettyName(slot.pokemon.name)}
            </p>
            {slot.pokemon.sprites.official ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={slot.pokemon.sprites.official}
                alt={prettyName(slot.pokemon.name)}
                width={320}
                height={320}
                className="mx-auto mt-2 h-80 w-80 object-contain"
              />
            ) : (
              <p className="mt-4 text-slate-500">No artwork available.</p>
            )}
            <button
              type="button"
              onClick={() => setLightbox(false)}
              className="mt-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
