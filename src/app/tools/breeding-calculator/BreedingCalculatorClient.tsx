"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { allNatures, allPokemonIndex } from "@/lib/data";
import { prettyName, formatDexNumber } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import PokemonSelect from "@/components/tools/PokemonSelect";
import Toggle from "@/components/Toggle";
import {
  GENERATIONS,
  LANGUAGES,
  POKE_BALLS,
  canBeFemale,
  checkCompatibility,
  eggGroupLabel,
  findBreedingPath,
  formatOdds,
  getHatchCycles,
  hatchSteps,
  ivOdds,
  isDitto,
  natureChance,
  offspringSpecies,
  shinyOdds,
  speciesParent,
} from "./breeding";

const STAT_LABELS = ["HP", "Atk", "Def", "SpA", "SpD", "Spe"];

interface ParentState {
  entry: PokemonEntry | null;
  ivs: number[];
  heldItem: "" | "destiny-knot" | "everstone";
  ability: string;
  nature: string;
  ball: string;
  language: string;
}

function emptyParent(): ParentState {
  return {
    entry: null,
    ivs: [31, 31, 31, 31, 31, 31],
    heldItem: "",
    ability: "",
    nature: "",
    ball: "poke-ball",
    language: "English",
  };
}

function genderText(p: PokemonEntry): string {
  if (p.genderRate === -1) return "Genderless";
  const female = (p.genderRate / 8) * 100;
  return `${100 - female}% male / ${female}% female`;
}

function AdvancedOptions({
  parent,
  onChange,
}: {
  parent: ParentState;
  onChange: (p: ParentState) => void;
}) {
  const [open, setOpen] = useState(false);
  const entry = parent.entry;
  const selectClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900";

  return (
    <div className="mt-4 border-t border-slate-200 pt-3 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-sm font-semibold text-slate-900 hover:text-blue-600 dark:text-white"
      >
        Advanced Options
        <span aria-hidden="true" className="text-slate-400">
          {open ? "⌃" : "⌄"}
        </span>
      </button>
      {open && (
        <div className="mt-3 space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              IVs
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {STAT_LABELS.map((label, i) => (
                <label
                  key={label}
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  {label}
                  <input
                    type="number"
                    min={0}
                    max={31}
                    value={parent.ivs[i]}
                    onChange={(e) => {
                      const v = Math.max(
                        0,
                        Math.min(31, parseInt(e.target.value, 10) || 0)
                      );
                      const ivs = [...parent.ivs];
                      ivs[i] = v;
                      onChange({ ...parent, ivs });
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </label>
              ))}
            </div>
          </div>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Held Item
            <select
              value={parent.heldItem}
              onChange={(e) =>
                onChange({
                  ...parent,
                  heldItem: e.target.value as ParentState["heldItem"],
                })
              }
              className={`mt-1 ${selectClass}`}
            >
              <option value="">No Held Item</option>
              <option value="destiny-knot">Destiny Knot</option>
              <option value="everstone">Everstone</option>
            </select>
          </label>

          {entry && (
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Ability
              <select
                value={parent.ability}
                onChange={(e) => onChange({ ...parent, ability: e.target.value })}
                className={`mt-1 ${selectClass}`}
              >
                <option value="">Any Ability</option>
                {entry.abilities.map((ab) => (
                  <option key={ab.name} value={ab.name}>
                    {prettyName(ab.name)}
                    {ab.isHidden ? " (Hidden)" : ""}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Nature
            <select
              value={parent.nature}
              onChange={(e) => onChange({ ...parent, nature: e.target.value })}
              className={`mt-1 ${selectClass}`}
            >
              <option value="">Any Nature</option>
              {allNatures.map((n) => (
                <option key={n.name} value={n.name}>
                  {prettyName(n.name)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Poké Ball
            <select
              value={parent.ball}
              onChange={(e) => onChange({ ...parent, ball: e.target.value })}
              className={`mt-1 ${selectClass}`}
            >
              {POKE_BALLS.map((ball) => (
                <option key={ball} value={ball}>
                  {prettyName(ball)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Language
            <select
              value={parent.language}
              onChange={(e) => onChange({ ...parent, language: e.target.value })}
              className={`mt-1 ${selectClass}`}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
    </div>
  );
}

export default function BreedingCalculatorClient({
  babyBySlug,
}: {
  babyBySlug: Record<string, string>;
}) {
  const [gen, setGen] = useState(9);
  const [terarium, setTerarium] = useState(false);
  const [bdsp, setBdsp] = useState(false);
  const [parentA, setParentA] = useState<ParentState>(emptyParent);
  const [parentB, setParentB] = useState<ParentState>(emptyParent);
  const [female, setFemale] = useState<"a" | "b">("a");

  const a = parentA.entry;
  const b = parentB.entry;

  // Parents that exist in the selected generation (and, in BD/SP, are not
  // regional forms). Changing the generation clears parents that no longer
  // exist in it.
  const poolFilter = (p: PokemonEntry) =>
    p.generation <= gen && (!bdsp || !p.isRegional);

  const changeGen = (next: number) => {
    setGen(next);
    if (next !== 9) setTerarium(false);
    if (next !== 8) setBdsp(false);
    if (parentA.entry && parentA.entry.generation > next) setParentA(emptyParent());
    if (parentB.entry && parentB.entry.generation > next) setParentB(emptyParent());
  };

  const changeBdsp = (next: boolean) => {
    setBdsp(next);
    if (next) {
      if (parentA.entry?.isRegional) setParentA(emptyParent());
      if (parentB.entry?.isRegional) setParentB(emptyParent());
    }
  };

  const swapParents = () => {
    setParentA(parentB);
    setParentB(parentA);
    setFemale(female === "a" ? "b" : "a");
  };

  const resetParents = () => {
    setParentA(emptyParent());
    setParentB(emptyParent());
    setFemale("a");
  };

  const compat = useMemo(
    () => (a && b ? checkCompatibility(a, b) : null),
    [a, b]
  );

  // Breedable default-form species for the breeding-path search.
  const pathPool = useMemo(
    () =>
      allPokemonIndex.filter(
        (p) =>
          p.isDefault &&
          p.generation <= gen &&
          !p.isBaby &&
          !p.eggGroups.includes("no-eggs") &&
          p.genderRate !== -1 &&
          !isDitto(p)
      ),
    [gen]
  );

  const path = useMemo(
    () =>
      a && b && compat && !compat.compatible
        ? findBreedingPath(a, b, pathPool)
        : null,
    [a, b, compat, pathPool]
  );

  const bothCanBeFemale =
    !!a && !!b && !isDitto(a) && !isDitto(b) && canBeFemale(a) && canBeFemale(b);

  // ---- Breeding results (only when compatible) ----
  const results = useMemo(() => {
    if (!a || !b || !compat?.compatible) return null;
    const mother = speciesParent(a, b, female);
    const motherState = mother.slug === a.slug ? parentA : parentB;
    const otherState = mother.slug === a.slug ? parentB : parentA;
    const dittoPair = isDitto(a) || isDitto(b);
    const masuda =
      gen >= 4 && parentA.language !== parentB.language;
    const knot =
      parentA.heldItem === "destiny-knot" || parentB.heldItem === "destiny-knot";
    const odds = ivOdds(parentA.ivs, parentB.ivs, gen, knot);
    const shiny = shinyOdds(gen, masuda);
    const offspring = offspringSpecies(mother, babyBySlug, gen, bdsp, terarium);
    const offspringEntry = allPokemonIndex.find((p) => p.slug === offspring.slug) ?? null;
    const cycles = getHatchCycles(offspring.slug);
    const steps = cycles !== null ? hatchSteps(cycles, gen) : null;
    // The "chosen as female" note only applies when the question was asked.
    const femaleChosen = bothCanBeFemale;

    // Ability inheritance: from Gen 5 the mother passes her Ability
    // (80%, or 60% for a Hidden Ability); from Gen 6 the non-Ditto parent
    // can pass it when breeding with Ditto. Before Gen 5 it is random.
    let abilityText: string;
    const abilityParent: { entry: PokemonEntry; state: ParentState } | null =
      gen < 5
        ? null
        : dittoPair
          ? gen >= 6
            ? { entry: mother, state: motherState }
            : null
          : { entry: mother, state: motherState };
    if (gen <= 2) {
      abilityText = "Pokémon had no Abilities in Gen 2.";
    } else if (gen <= 4) {
      abilityText =
        "Abilities are random in Gen 3–4 — the egg gets one of its two regular Abilities.";
    } else if (!abilityParent) {
      abilityText =
        "Abilities are random when breeding with Ditto in Gen 5 — the non-Ditto parent can't pass its Ability yet.";
    } else {
      const chosen = abilityParent.state.ability;
      const chosenInfo = abilityParent.entry.abilities.find(
        (ab) => ab.name === chosen
      );
      if (chosen && chosenInfo?.isHidden) {
        abilityText = `60% chance of the Hidden Ability (${prettyName(chosen)}).`;
      } else if (chosen) {
        abilityText = `80% chance of ${prettyName(chosen)} (the mother's Ability), 20% the other regular Ability.`;
      } else {
        abilityText =
          "80% chance to inherit the mother's Ability, 20% the other regular Ability. Pick an Ability under Advanced Options to see exact odds.";
      }
    }

    // Nature: the Everstone holder passes its Nature (Gen 5+: always,
    // Gen 4: half the time, before Gen 4: never).
    const everstoneParent =
      parentA.heldItem === "everstone"
        ? parentA
        : parentB.heldItem === "everstone"
          ? parentB
          : null;
    const everstoneNature =
      everstoneParent?.nature && everstoneParent.nature !== ""
        ? prettyName(everstoneParent.nature)
        : null;
    const natureText =
      natureChance(gen, !!everstoneParent) +
      (everstoneNature ? ` — the egg inherits ${everstoneNature}.` : "");

    // Poké Ball: the mother's from Gen 6 (the father's when breeding
    // with Ditto); before Gen 6 every egg hatches in a plain Poké Ball.
    const ballText =
      gen <= 5
        ? "Poké Ball — Poké Balls aren't inherited before Gen 6."
        : `${prettyName(motherState.ball)} — the ${
            dittoPair ? "non-Ditto parent's" : "mother's"
          } Poké Ball.`;

    return {
      mother,
      motherState,
      otherState,
      dittoPair,
      masuda,
      knot,
      odds,
      shiny,
      offspring,
      offspringEntry,
      steps,
      abilityText,
      natureText,
      ballText,
      femaleChosen,
    };
  }, [a, b, compat, female, parentA, parentB, gen, bdsp, terarium, babyBySlug, bothCanBeFemale]);

  const parentCard = (
    label: string,
    id: string,
    parent: ParentState,
    setParent: (p: ParentState) => void
  ) => (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <PokemonSelect
        id={id}
        label={label}
        value={parent.entry}
        placeholder="Select a Pokémon..."
        filter={poolFilter}
        onChange={(entry) => setParent({ ...parent, entry, ability: "" })}
      />
      {parent.entry && (
        <dl className="mt-3 space-y-1 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Egg groups</dt>
            <dd className="font-medium capitalize">
              {parent.entry.eggGroups.map(eggGroupLabel).join(", ")}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-500">Gender ratio</dt>
            <dd className="font-medium">{genderText(parent.entry)}</dd>
          </div>
        </dl>
      )}
      <AdvancedOptions parent={parent} onChange={setParent} />
    </div>
  );

  return (
    <div className="space-y-8">
      {/* Generation + game toggles */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex-1">
          <label
            htmlFor="breed-gen"
            className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Generation
          </label>
          <select
            id="breed-gen"
            value={gen}
            onChange={(e) => changeGen(parseInt(e.target.value, 10))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
          >
            {GENERATIONS.map((g) => (
              <option key={g.gen} value={g.gen}>
                {g.label}
              </option>
            ))}
          </select>
        </div>
        {gen === 9 && (
          <div className="flex items-center gap-3 pb-1 text-sm text-slate-700 dark:text-slate-200">
            <Toggle
              checked={terarium}
              onChange={setTerarium}
              label="Blueberry Academy Terarium"
            />
            <span>
              Blueberry Academy Terarium (treated as Unova, not Paldea)
            </span>
          </div>
        )}
        {gen === 8 && (
          <div className="flex items-center gap-3 pb-1 text-sm text-slate-700 dark:text-slate-200">
            <Toggle
              checked={bdsp}
              onChange={changeBdsp}
              label="Brilliant Diamond / Shining Pearl"
            />
            <span>Brilliant Diamond / Shining Pearl</span>
          </div>
        )}
      </div>

      {/* Parents */}
      <div className="grid gap-4 md:grid-cols-2">
        {parentCard("Parent A", "breed-a", parentA, setParentA)}
        {parentCard("Parent B", "breed-b", parentB, setParentB)}
      </div>

      <div className="flex justify-center gap-3">
        <button
          type="button"
          onClick={swapParents}
          disabled={!a && !b}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ⇄ Swap
        </button>
        <button
          type="button"
          onClick={resetParents}
          disabled={!a && !b}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ↺ Reset
        </button>
      </div>

      {/* Which parent is female? */}
      {bothCanBeFemale && a && b && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-bold text-slate-900 dark:text-white">
            Which parent is female?
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            The female decides the offspring&apos;s species, form, hatch time,
            Ability and Poké Ball.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                ["a", a],
                ["b", b],
              ] as const
            ).map(([key, entry]) => (
              <button
                key={key}
                type="button"
                aria-pressed={female === key}
                onClick={() => setFemale(key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  female === key
                    ? "bg-blue-600 text-white"
                    : "border border-slate-300 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                }`}
              >
                {key === "a" ? "Parent A" : "Parent B"} —{" "}
                {prettyName(entry.name)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Compatibility banner */}
      {a && b && compat && (
        <div
          role="status"
          className={`rounded-2xl border p-5 ${
            compat.compatible
              ? "border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40"
              : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40"
          }`}
        >
          <p className="font-bold text-slate-900 dark:text-white">
            {compat.compatible
              ? "✅ These two can breed!"
              : "❌ These two can't breed together."}
          </p>
          <ul className="mt-2 space-y-1 text-sm text-slate-600 dark:text-slate-300">
            {compat.shared.length > 0 && (
              <li>
                Shared egg group{compat.shared.length > 1 ? "s" : ""}:{" "}
                {compat.shared.map((g) => (
                  <span
                    key={g}
                    className="mr-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold capitalize text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200"
                  >
                    {eggGroupLabel(g)}
                  </span>
                ))}
              </li>
            )}
            {compat.dittoPair && compat.compatible && (
              <li>
                Ditto can breed with almost any breedable Pokémon — the egg
                will always hatch into the other parent&apos;s species.
              </li>
            )}
            {compat.reasons.map((r) => (
              <li key={r}>• {r}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Breeding Paths / Results */}
      <section>
        <h2 className="text-center text-2xl font-bold text-slate-900 dark:text-white">
          {compat?.compatible ? "Breeding Results" : "Breeding Paths"}
        </h2>
        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          {(!a || !b) && (
            <p className="text-center text-slate-500 dark:text-slate-400">
              Select both parents to see breeding paths and results.
            </p>
          )}

          {a && b && compat && !compat.compatible && (
            <div>
              {path && path.length > 1 ? (
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    They can&apos;t breed directly, but this chain links them —
                    breed each pair in turn and the offspring carries the line
                    forward:
                  </p>
                  <ol className="mt-4 space-y-3">
                    {path.slice(0, -1).map((from, i) => {
                      const to = path[i + 1];
                      const shared = from.eggGroups.filter(
                        (g) =>
                          g !== "ditto" &&
                          g !== "no-eggs" &&
                          to.eggGroups.includes(g)
                      );
                      return (
                        <li key={`${from.slug}-${to.slug}`} className="flex flex-wrap items-center gap-2 text-sm">
                          <Link
                            href={`/know-your-pokemon/${from.slug}`}
                            className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-900 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          >
                            {from.sprites.front && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={from.sprites.front}
                                alt=""
                                width={28}
                                height={28}
                                loading="lazy"
                                className="h-7 w-7"
                              />
                            )}
                            {prettyName(from.name)}
                          </Link>
                          <span aria-hidden="true" className="text-slate-400">
                            →
                          </span>
                          <Link
                            href={`/know-your-pokemon/${to.slug}`}
                            className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 font-semibold text-slate-900 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                          >
                            {to.sprites.front && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={to.sprites.front}
                                alt=""
                                width={28}
                                height={28}
                                loading="lazy"
                                className="h-7 w-7"
                              />
                            )}
                            {prettyName(to.name)}
                          </Link>
                          <span className="text-slate-500 dark:text-slate-400">
                            share{shared.length > 1 ? "" : "s"} the{" "}
                            {shared.map(eggGroupLabel).join(" / ")} group
                          </span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ) : (
                <p className="text-center text-slate-500 dark:text-slate-400">
                  No chain of breedable Pokémon links these two — they share
                  no egg group with any common link.
                </p>
              )}
              {compat.reasons.length > 0 && (
                <ul className="mt-4 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {compat.reasons.map((r) => (
                    <li key={r}>• {r}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {a && b && compat?.compatible && results && (
            <div>
              <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                {results.offspringEntry?.sprites.front && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={results.offspringEntry.sprites.front}
                    alt={prettyName(results.offspring.slug)}
                    width={96}
                    height={96}
                    loading="lazy"
                    className="h-24 w-24"
                  />
                )}
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    The egg hatches into
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    <Link
                      href={`/know-your-pokemon/${results.offspring.slug}`}
                      className="text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {prettyName(results.offspring.slug)}
                    </Link>{" "}
                    <span className="text-base font-normal text-slate-500">
                      {results.offspringEntry &&
                        formatDexNumber(results.offspringEntry.id)}
                    </span>
                  </p>
                  {results.offspringEntry && (
                    <p className="mt-1 flex justify-center gap-1 sm:justify-start">
                      {results.offspringEntry.types.map((t) => (
                        <span
                          key={t}
                          className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                        >
                          {t}
                        </span>
                      ))}
                    </p>
                  )}
                  {results.offspring.formNote && (
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {results.offspring.formNote}
                    </p>
                  )}
                </div>
              </div>

              <dl className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Hatching steps
                  </dt>
                  <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                    {results.steps
                      ? `${results.steps.steps.toLocaleString()} steps`
                      : "Egg-cycle data isn't in the site's data for this species yet."}
                  </dd>
                  {results.steps && (
                    <dd className="text-sm text-slate-600 dark:text-slate-300">
                      {results.steps.withFlameBody.toLocaleString()} steps with
                      a Flame Body or Magma Armor Pokémon in your party.
                    </dd>
                  )}
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Shiny odds
                  </dt>
                  <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                    1 in {results.shiny.base.toLocaleString()}
                    {results.shiny.active !== null && (
                      <> → 1 in {results.shiny.active.toLocaleString()} with the Masuda Method</>
                    )}
                  </dd>
                  <dd className="text-sm text-slate-600 dark:text-slate-300">
                    {results.masuda
                      ? "Masuda Method active — the parents are from games in different languages."
                      : results.shiny.possible !== null
                        ? `Set the parents to different languages under Advanced Options for the Masuda Method (1 in ${results.shiny.possible.toLocaleString()}).`
                        : "The Masuda Method doesn't exist before Gen 4."}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    IVs {results.knot ? "(Destiny Knot)" : "(no Destiny Knot)"}
                  </dt>
                  <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                    5 perfect IVs: {formatOdds(results.odds.five)}
                  </dd>
                  <dd className="text-sm text-slate-600 dark:text-slate-300">
                    6 perfect IVs: {formatOdds(results.odds.six)}
                  </dd>
                  <dd className="text-sm text-slate-600 dark:text-slate-300">
                    {results.knot && gen >= 6
                      ? "A Destiny Knot passes down 5 IVs from the parents."
                      : "3 IVs are passed down from the parents; the rest are random."}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Nature
                  </dt>
                  <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                    {results.natureText}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Ability
                  </dt>
                  <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                    {results.abilityText}
                  </dd>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                  <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    Poké Ball
                  </dt>
                  <dd className="mt-1 font-bold text-slate-900 dark:text-white">
                    {results.ballText}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                The egg takes the {results.dittoPair ? "non-Ditto parent's" : "mother's"} species
                {results.femaleChosen
                  ? ` (${prettyName(results.mother.name)} was chosen as the female parent)`
                  : ""}
                . IVs, Nature, Ability and Poké Ball above follow the options
                set under Advanced Options.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
