"use client";

import { useMemo, useState } from "react";
import { allAbilities, allNatures, allTypes } from "@/lib/data";
import { prettyName } from "@/lib/format";
import {
  COUNT_OPTIONS,
  GENERATIONS,
  REGIONS,
  STAT_FIELDS,
  VARIANTS,
  type CountOption,
  type FilterState,
} from "@/lib/filters";
import Toggle from "./Toggle";

interface FilterPanelProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
}

/** One white card per filter group, matching the site's sidebar design. */
function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <h3 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Chip({
  selected,
  onClick,
  disabled = false,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-full px-3 py-1 text-sm font-medium transition ${
        selected
          ? "bg-blue-600 text-white"
          : "border border-slate-300 bg-white text-slate-700 hover:border-blue-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
      } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
    >
      {children}
    </button>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5 text-sm text-slate-700 dark:text-slate-200">
      <span>{label}</span>
      <Toggle checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

/** Searchable ability picker: type to filter the 313 abilities. */
function AbilitySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const matches = useMemo(() => {
    const q = text.trim().toLowerCase();
    if (!q) return allAbilities.slice(0, 8);
    return allAbilities
      .filter((a) => prettyName(a).toLowerCase().includes(q))
      .slice(0, 8);
  }, [text]);

  return (
    <div className="relative">
      <input
        type="text"
        value={open ? text : value ? prettyName(value) : ""}
        placeholder="Any Ability"
        aria-label="Ability"
        onFocus={() => {
          setText("");
          setOpen(true);
        }}
        onChange={(e) => {
          setText(e.target.value);
          setOpen(true);
        }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 pr-9 text-sm capitalize dark:border-slate-700 dark:bg-slate-900"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
      >
        ⌕
      </span>
      {value && !open && (
        <button
          type="button"
          aria-label="Clear ability"
          onMouseDown={(e) => {
            e.preventDefault();
            onChange("");
          }}
          className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          ×
        </button>
      )}
      {open && (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
          {matches.length === 0 ? (
            <li className="px-3 py-2 text-sm text-slate-500 dark:text-slate-400">
              no ability matches that
            </li>
          ) : (
            matches.map((ability) => (
              <li key={ability}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(ability);
                    setText("");
                    setOpen(false);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm capitalize text-slate-700 hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {prettyName(ability)}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

function toggleInList(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

function toggleInNumbers(list: number[], value: number): number[] {
  return list.includes(value)
    ? list.filter((v) => v !== value)
    : [...list, value];
}

export default function FilterPanel({ filters, onChange }: FilterPanelProps) {
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-4">
      <Section title="Generate">
        <select
          value={filters.count}
          aria-label="How many Pokémon to generate"
          onChange={(e) =>
            set({ count: parseInt(e.target.value, 10) as CountOption })
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          {COUNT_OPTIONS.map((count) => (
            <option key={count} value={count}>
              {count} Pokémon
            </option>
          ))}
        </select>
      </Section>

      <Section title="Types">
        <div className="flex flex-wrap gap-1.5">
          {allTypes.map((t) => (
            <Chip
              key={t.name}
              selected={filters.types.includes(t.name)}
              onClick={() => set({ types: toggleInList(filters.types, t.name) })}
            >
              {t.name.charAt(0).toUpperCase() + t.name.slice(1)}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Generation">
        <div className="flex flex-wrap gap-1.5">
          {GENERATIONS.map((gen) => (
            <Chip
              key={gen}
              selected={filters.generations.includes(gen)}
              onClick={() =>
                set({ generations: toggleInNumbers(filters.generations, gen) })
              }
            >
              Gen {gen}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Regions">
        <div className="flex flex-wrap gap-1.5">
          {REGIONS.map((region) => (
            <Chip
              key={region}
              selected={filters.regions.includes(region)}
              onClick={() =>
                set({ regions: toggleInList(filters.regions, region) })
              }
            >
              {region}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Forms">
        <ToggleRow
          label="Default Forms Only"
          checked={filters.defaultFormsOnly}
          onChange={(v) => set({ defaultFormsOnly: v })}
        />
        <ToggleRow
          label="Include Mega Forms"
          checked={filters.includeMega}
          onChange={(v) => set({ includeMega: v })}
        />
        <ToggleRow
          label="Include Gigantamax"
          checked={filters.includeGigantamax}
          onChange={(v) => set({ includeGigantamax: v })}
        />
        <ToggleRow
          label="Include Regional Variants"
          checked={filters.includeRegional}
          onChange={(v) => set({ includeRegional: v })}
        />
        <div className="mt-2 flex flex-wrap gap-1.5">
          {VARIANTS.map((variant) => (
            <Chip
              key={variant}
              selected={filters.variants.includes(variant)}
              disabled={!filters.includeRegional}
              onClick={() =>
                set({ variants: toggleInList(filters.variants, variant) })
              }
            >
              {variant.charAt(0).toUpperCase() + variant.slice(1)}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Evolution">
        <div className="flex flex-wrap gap-1.5">
          {[
            { stage: 0, label: "Unevolved" },
            { stage: 1, label: "Evolved Once" },
            { stage: 2, label: "Evolved Twice" },
          ].map((s) => (
            <Chip
              key={s.stage}
              selected={filters.evolutionStages.includes(s.stage)}
              onClick={() =>
                set({
                  evolutionStages: toggleInNumbers(
                    filters.evolutionStages,
                    s.stage
                  ),
                })
              }
            >
              {s.label}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Gender">
        <select
          value={filters.gender}
          aria-label="Gender"
          onChange={(e) =>
            set({ gender: e.target.value as FilterState["gender"] })
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
        >
          <option value="any">Any Gender</option>
          <option value="male">Male only</option>
          <option value="female">Female only</option>
          <option value="genderless">Genderless only</option>
        </select>
      </Section>

      <Section title="Minimum Stats">
        <div className="space-y-3">
          {STAT_FIELDS.map((field) => (
            <div key={field.key}>
              <div className="flex justify-between text-sm">
                <label
                  htmlFor={`min-${field.key}`}
                  className="text-slate-700 dark:text-slate-200"
                >
                  {field.label}
                </label>
                <span className="font-medium text-slate-900 dark:text-white">
                  {filters.minStats[field.key]}
                </span>
              </div>
              <input
                id={`min-${field.key}`}
                type="range"
                min={0}
                max={255}
                step={5}
                value={filters.minStats[field.key]}
                onChange={(e) =>
                  set({
                    minStats: {
                      ...filters.minStats,
                      [field.key]: parseInt(e.target.value, 10),
                    },
                  })
                }
                className="w-full accent-blue-600"
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title="Natures">
        <p className="mb-2 text-xs text-slate-500 dark:text-slate-400">
          generated pokémon get a random nature from the ones you tick (all 25
          when none are ticked).
        </p>
        <div className="flex flex-wrap gap-1.5">
          {allNatures.map((n) => (
            <Chip
              key={n.name}
              selected={filters.natures.includes(n.name)}
              onClick={() => set({ natures: toggleInList(filters.natures, n.name) })}
            >
              {n.name.charAt(0).toUpperCase() + n.name.slice(1)}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="Ability">
        <AbilitySelect
          value={filters.ability}
          onChange={(ability) => set({ ability })}
        />
      </Section>

      <Section title="Special">
        <div className="flex flex-wrap gap-1.5">
          {[
            { value: "legendary", label: "Legendary" },
            { value: "mythical", label: "Mythical" },
          ].map((opt) => (
            <Chip
              key={opt.value}
              selected={filters.special.includes(opt.value)}
              onClick={() =>
                set({ special: toggleInList(filters.special, opt.value) })
              }
            >
              {opt.label}
            </Chip>
          ))}
        </div>
      </Section>
    </div>
  );
}
