"use client";

import { useState } from "react";
import { allTypes, typeByName } from "@/lib/data";
import { typeBadgeClass } from "@/lib/type-colors";

const TYPE_NAMES = allTypes.map((t) => t.name);

function TypeChips({ types, label, emptyText }: { types: string[]; label: string; emptyText?: string }) {
  return (
    <div>
      <h3 className="font-semibold text-slate-900 dark:text-white">{label}</h3>
      {types.length === 0 ? (
        <p className="mt-1 text-sm text-slate-500">{emptyText ?? "None."}</p>
      ) : (
        <p className="mt-1 flex flex-wrap gap-1">
          {types.map((t) => (
            <span key={t} className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}>{t}</span>
          ))}
        </p>
      )}
    </div>
  );
}

export default function RandomTypeGeneratorClient() {
  const [type, setType] = useState<string | null>(null);
  const [rolls, setRolls] = useState(0);

  function generate() {
    setType(TYPE_NAMES[Math.floor(Math.random() * TYPE_NAMES.length)]);
    setRolls((r) => r + 1);
  }

  const info = type ? typeByName.get(type) : undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={generate}
          className="rounded-full bg-blue-600 px-8 py-3 font-bold text-white hover:bg-blue-700"
        >
          {type ? "↻ Generate again" : "🎲 Generate a random type"}
        </button>
        {rolls > 0 && (
          <p className="text-sm text-slate-500">
            {rolls} roll{rolls === 1 ? "" : "s"} · 1 in 18 chance ({(100 / 18).toFixed(1)}%) per type
          </p>
        )}
      </div>

      {type && info ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-center">
            <span className={`inline-block rounded-full px-6 py-3 text-3xl font-extrabold capitalize ${typeBadgeClass(type)}`}>
              {type}
            </span>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              One of the 18 Pokémon types, picked at random from local data.
            </p>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Offense</h2>
              <TypeChips types={info.doubleDamageTo} label="Super-effective against" emptyText="Not super-effective against any type." />
              <TypeChips types={info.halfDamageTo} label="Not very effective against" />
              <TypeChips types={info.noDamageTo} label="No effect against" />
            </div>
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Defense</h2>
              <TypeChips types={info.doubleDamageFrom} label="Weak to" emptyText="No weaknesses — nothing hits it super-effectively." />
              <TypeChips types={info.halfDamageFrom} label="Resists" />
              <TypeChips types={info.noDamageFrom} label="Immune to" />
            </div>
          </div>
          <p className="mt-6 text-center text-sm">
            Want a whole team of this type?{" "}
            <a href="/tools/team-planner" className="font-semibold text-blue-600 hover:underline dark:text-blue-400">
              Plan it in the Team Planner →
            </a>
          </p>
        </section>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500 dark:border-slate-700">
          Press the button to roll one of the 18 types — great for monotype challenges and themed teams.
        </p>
      )}
    </div>
  );
}
