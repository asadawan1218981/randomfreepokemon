"use client";

import { useMemo, useState } from "react";
import {
  allMoves,
  allTypes,
} from "@/lib/data";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import MemberCard from "./MemberCard";
import AnalysisPanels from "./AnalysisPanels";
import ImportExportModal from "./ImportExportModal";
import SearchSelect from "./SearchSelect";
import {
  emptySlot,
  type Slot,
  type StatKey,
} from "./analysis";

const FORMATS = ["OU", "UU", "RU", "NU", "PU", "VGC", "Doubles OU", "Random Battle"];
const REGIONS = ["Kanto", "Johto", "Hoenn", "Sinnoh", "Unova", "Kalos", "Alola", "Galar", "Paldea"];

export default function TeamPlannerClient() {
  const [team, setTeam] = useState<Slot[]>(() =>
    Array.from({ length: 6 }, () => emptySlot())
  );
  const [format, setFormat] = useState("");
  const [topType, setTopType] = useState("");
  const [topRegion, setTopRegion] = useState("");
  const [topMove, setTopMove] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [weather, setWeather] = useState("none");
  const [tailwind, setTailwind] = useState(false);
  const [paralysis, setParalysis] = useState(false);
  const [trickRoom, setTrickRoom] = useState(false);

  function updateSlot(i: number, patch: Partial<Slot>) {
    setTeam((prev) => prev.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  }

  function clearSlot(i: number) {
    setTeam((prev) => prev.map((s, j) => (j === i ? emptySlot() : s)));
  }

  // Top-bar move filter: the lightweight on-device index has no learnsets,
  // so this shows Pokémon that share the chosen move's type (STAB on it).
  const moveTypeFilter = topMove
    ? allMoves.find((m) => m.name === topMove)?.type
    : undefined;

  const pokemonFilter = useMemo(
    () =>
      (p: PokemonEntry) => {
        if (topType && !p.types.includes(topType)) return false;
        if (topRegion && p.region !== topRegion) return false;
        if (moveTypeFilter && !p.types.includes(moveTypeFilter)) return false;
        return true;
      },
    [topType, topRegion, moveTypeFilter]
  );

  const moveOptions = useMemo(
    () =>
      allMoves
        .filter((m) => m.damageClass !== "status")
        .map((m) => ({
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
    []
  );

  const hasFilters = format !== "" || topType !== "" || topRegion !== "" || topMove !== "";

  function resetFilters() {
    setFormat("");
    setTopType("");
    setTopRegion("");
    setTopMove("");
  }

  return (
    <div className="space-y-6">
      {/* Top filter bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="planner-format"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Format
            </label>
            <select
              id="planner-format"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">All Formats</option>
              {FORMATS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="planner-type"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Type
            </label>
            <select
              id="planner-type"
              value={topType}
              onChange={(e) => setTopType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">All Types</option>
              {allTypes.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="planner-region"
              className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Region
            </label>
            <select
              id="planner-region"
              value={topRegion}
              onChange={(e) => setTopRegion(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="">All Regions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
              Move
            </span>
            <SearchSelect
              value={topMove}
              options={moveOptions}
              onChange={setTopMove}
              placeholder="All Moves"
              ariaLabel="Filter Pokémon by move"
            />
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            The format is saved with your export. The move filter lists
            Pokémon that share the move&apos;s type (they get STAB on it) —
            the on-device data has no per-Pokémon learnsets for the picker
            list.
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="shrink-0 rounded-full border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Reset filters
            </button>
          )}
        </div>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            Import / Export Team
          </button>
        </div>
      </div>

      {/* Members + analysis */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {team.map((slot, i) => (
            <MemberCard
              key={i}
              index={i}
              slot={slot}
              onChange={(patch) => updateSlot(i, patch)}
              onClear={() => clearSlot(i)}
              pokemonFilter={pokemonFilter}
            />
          ))}
        </div>
        <AnalysisPanels
          slots={team}
          weather={weather}
          onWeatherChange={setWeather}
          tailwind={tailwind}
          onTailwindChange={setTailwind}
          paralysis={paralysis}
          onParalysisChange={setParalysis}
          trickRoom={trickRoom}
          onTrickRoomChange={setTrickRoom}
          onApplyEvs={(i, evs: Record<StatKey, number>) => updateSlot(i, { evs })}
          onApplyTera={(i, tera) => updateSlot(i, { tera })}
        />
      </div>

      {modalOpen && (
        <ImportExportModal
          slots={team}
          format={format || "All Formats"}
          onImport={(slots) => setTeam(slots)}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
