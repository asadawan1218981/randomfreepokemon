"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { allPokemonIndex, allTypes } from "@/lib/data";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import PokemonSelect from "@/components/tools/PokemonSelect";
import CryButton from "@/components/tools/CryButton";

const STARTER_SLUGS = new Set([
  "bulbasaur", "charmander", "squirtle",
  "chikorita", "cyndaquil", "totodile",
  "treecko", "torchic", "mudkip",
  "turtwig", "chimchar", "piplup",
  "snivy", "tepig", "oshawott",
  "chespin", "fennekin", "froakie",
  "rowlet", "litten", "popplio",
  "grookey", "scorbunny", "sobble",
  "sprigatito", "fuecoco", "quaxly",
]);

const TYPE_HEX: Record<string, string> = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C",
  grass: "#7AC74C", ice: "#96D9D6", fighting: "#C22E28", poison: "#A33EA1",
  ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A",
  rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", dark: "#705746",
  steel: "#B7B7CE", fairy: "#D685AD",
};

const TYPE_NAMES = allTypes.map((t) => t.name);
const GEN_LABELS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const CHANCES_LIMIT = 200;

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

function beep(ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 700;
  gain.gain.setValueAtTime(0.08, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.06);
}

function drawWheel(
  canvas: HTMLCanvasElement,
  items: { label: string; color: string }[],
  rotation: number,
  hub: { top: string; bottom: string }
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const size = canvas.width;
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 4;
  ctx.clearRect(0, 0, size, size);
  if (items.length === 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("No Pokémon in this pool", cx, cy);
    return;
  }
  const seg = (Math.PI * 2) / items.length;
  items.forEach((item, i) => {
    const start = rotation + i * seg;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + seg);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 1;
    ctx.stroke();
    if (items.length <= 24) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + seg / 2);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(item.label.slice(0, 14), r * 0.35, 0);
      ctx.restore();
    }
  });
  // Hub with the entry count
  ctx.beginPath();
  ctx.arc(cx, cy, 36, 0, Math.PI * 2);
  ctx.fillStyle = "#1e293b";
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText(hub.top, cx, cy - 8);
  ctx.font = "bold 9px sans-serif";
  ctx.fillText(hub.bottom, cx, cy + 8);
}

/** Small on/off switch. */
function Toggle({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${
        checked ? "bg-blue-600" : "bg-slate-300 dark:bg-slate-600"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
          checked ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function ToggleRow({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{label}</p>
        {hint && <p className="text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={label} disabled={disabled} />
    </div>
  );
}

/** Selectable pill. Selected = solid blue, unselected = white with border. */
function Chip({
  selected,
  disabled,
  onClick,
  children,
}: {
  selected: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm font-medium disabled:opacity-50 ${
        selected
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      }`}
    >
      {children}
    </button>
  );
}

/** One white sidebar card. */
function SidebarCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
      <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200";

export default function WheelClient() {
  const [tab, setTab] = useState<"pokemon" | "type">("pokemon");
  const [mode, setMode] = useState<"one" | "team" | "custom">("one");
  const [elimination, setElimination] = useState(false);
  const [sound, setSound] = useState(true);
  const [gens, setGens] = useState<Set<number>>(new Set(GEN_LABELS));
  const [types, setTypes] = useState<Set<string>>(new Set());
  const [stage, setStage] = useState<"any" | "0" | "1" | "2">("any");
  const [startersOnly, setStartersOnly] = useState(false);
  const [includeLegendary, setIncludeLegendary] = useState(true);
  const [includeMythical, setIncludeMythical] = useState(true);
  const [includeBaby, setIncludeBaby] = useState(true);
  const [customPool, setCustomPool] = useState<PokemonEntry[]>([]);
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<PokemonEntry | null>(null);
  const [teamResults, setTeamResults] = useState<PokemonEntry[]>([]);
  const [typeResult, setTypeResult] = useState<string | null>(null);
  const [shiny, setShiny] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rotationRef = useRef(0);
  rotationRef.current = rotation;

  const pool = useMemo(() => {
    if (mode === "custom") return customPool.filter((p) => !excluded.has(p.slug));
    return allPokemonIndex.filter((p) => {
      if (!p.isDefault) return false;
      if (excluded.has(p.slug)) return false;
      if (!gens.has(p.generation)) return false;
      if (types.size > 0 && !p.types.some((t) => types.has(t))) return false;
      if (stage !== "any" && p.evolutionStage !== Number(stage)) return false;
      if (startersOnly && !STARTER_SLUGS.has(p.slug)) return false;
      if (!includeLegendary && p.isLegendary) return false;
      if (!includeMythical && p.isMythical) return false;
      if (!includeBaby && p.isBaby) return false;
      return true;
    });
  }, [mode, customPool, excluded, gens, types, stage, startersOnly, includeLegendary, includeMythical, includeBaby]);

  const wheelItems = useMemo(
    () =>
      tab === "type"
        ? TYPE_NAMES.map((t) => ({ label: t, color: TYPE_HEX[t] ?? "#94a3b8", key: t }))
        : pool.map((p) => ({
            label: prettyName(p.name),
            color: TYPE_HEX[p.types[0]] ?? "#94a3b8",
            key: p.slug,
          })),
    [tab, pool]
  );

  const hub = useMemo(
    () =>
      tab === "type"
        ? { top: "18", bottom: "TYPES" }
        : { top: pool.length.toLocaleString(), bottom: "POKÉMON" },
    [tab, pool.length]
  );

  useEffect(() => {
    if (canvasRef.current) drawWheel(canvasRef.current, wheelItems, rotation, hub);
  }, [wheelItems, rotation, hub]);

  const spinToIndex = useCallback(
    (targetIndex: number, items: number): Promise<void> => {
      return new Promise((resolve) => {
        if (items === 0) return resolve();
        const seg = (Math.PI * 2) / items;
        const pointer = -Math.PI / 2;
        const start = rotationRef.current;
        const desired = pointer - (targetIndex + 0.5) * seg;
        const twoPi = Math.PI * 2;
        let delta = (desired - start) % twoPi;
        if (delta < 0) delta += twoPi;
        const end = start + 5 * twoPi + delta;
        const duration = 5000;
        const t0 = performance.now();
        let lastSeg = -1;
        const tick = (now: number) => {
          const t = Math.min(1, (now - t0) / duration);
          const rot = start + (end - start) * easeOutQuint(t);
          setRotation(rot);
          if (sound) {
            const segIdx = Math.floor(((pointer - rot) % twoPi + twoPi) % twoPi / seg);
            if (segIdx !== lastSeg) {
              lastSeg = segIdx;
              if (!audioCtxRef.current) {
                audioCtxRef.current = new AudioContext();
              }
              beep(audioCtxRef.current);
            }
          }
          if (t < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
    },
    [sound]
  );

  async function spinOnce() {
    if (spinning || pool.length === 0) return;
    setSpinning(true);
    setTeamResults([]);
    const target = Math.floor(Math.random() * pool.length);
    await spinToIndex(target, pool.length);
    const landed = pool[target];
    setResult(landed);
    setShiny(false);
    if (elimination) setExcluded((prev) => new Set(prev).add(landed.slug));
    setSpinning(false);
  }

  async function spinTeam() {
    if (spinning || pool.length < 6) return;
    setSpinning(true);
    setTeamResults([]);
    setResult(null);
    const remaining = [...pool];
    const picked: PokemonEntry[] = [];
    for (let i = 0; i < 6; i++) {
      const idx = Math.floor(Math.random() * remaining.length);
      const targetInPool = pool.indexOf(remaining[idx]);
      await spinToIndex(targetInPool, pool.length);
      picked.push(remaining[idx]);
      setTeamResults([...picked]);
      remaining.splice(idx, 1);
      await new Promise((r) => setTimeout(r, 400));
    }
    setSpinning(false);
  }

  async function spinType() {
    if (spinning) return;
    setSpinning(true);
    const target = Math.floor(Math.random() * TYPE_NAMES.length);
    await spinToIndex(target, TYPE_NAMES.length);
    setTypeResult(TYPE_NAMES[target]);
    setSpinning(false);
  }

  function resetFilters() {
    setGens(new Set(GEN_LABELS));
    setTypes(new Set());
    setStage("any");
    setStartersOnly(false);
    setIncludeLegendary(true);
    setIncludeMythical(true);
    setIncludeBaby(true);
    setExcluded(new Set());
    setResult(null);
    setTeamResults([]);
  }

  function toggleIn<T>(set: Set<T>, value: T, setter: (s: Set<T>) => void) {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  }

  const spinDisabled =
    spinning || (tab === "pokemon" && (mode === "custom" ? customPool.length < 2 : pool.length === 0)) || (tab === "pokemon" && mode === "team" && pool.length < 6);
  const spinLabel =
    tab === "type"
      ? "Spin the type wheel"
      : mode === "team"
        ? "Spin a team of 6"
        : "Spin the wheel";

  function handleSpin() {
    if (tab === "type") void spinType();
    else if (mode === "team") void spinTeam();
    else void spinOnce();
  }

  // Entries listed in the chances box: names + odds. Big wheels show the
  // first 200 only — every entry on a wheel has the same odds.
  const chanceEntries: { name: string }[] =
    tab === "type"
      ? TYPE_NAMES.map((t) => ({ name: t }))
      : pool.map((p) => ({ name: prettyName(p.name) }));
  const chanceTotal = chanceEntries.length;
  const chanceShown = chanceEntries.slice(0, CHANCES_LIMIT);
  const chancePct = chanceTotal > 0 ? 100 / chanceTotal : 0;

  // Filters only shape the Pokémon wheel, not the type wheel or a custom one.
  const filtersDisabled = tab === "type" || spinning;
  const poolFiltersDisabled = tab === "type" || mode === "custom" || spinning;

  return (
    <div>
      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Wheel type"
        className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-800"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "pokemon"}
          onClick={() => setTab("pokemon")}
          className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            tab === "pokemon"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          ◉ Pokémon wheel
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "type"}
          onClick={() => setTab("type")}
          className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            tab === "type"
              ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
              : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
          }`}
        >
          ⬡ Type wheel
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 space-y-4 lg:w-80">
          <SidebarCard title="Wheel">
            <label htmlFor="wheel-mode" className="sr-only">
              Wheel mode
            </label>
            <select
              id="wheel-mode"
              value={mode}
              disabled={tab === "type" || spinning}
              onChange={(e) => setMode(e.target.value as "one" | "team" | "custom")}
              className={selectClass}
            >
              <option value="one">Spin one</option>
              <option value="team">Spin a team (6)</option>
              <option value="custom">Custom wheel</option>
            </select>
            <div className="mt-3">
              <ToggleRow
                label="Elimination mode"
                hint="Landed Pokémon leave the wheel"
                checked={elimination}
                onChange={setElimination}
                disabled={tab === "type" || spinning}
              />
            </div>
          </SidebarCard>

          <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-900/40 dark:bg-blue-950/40">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-5 w-5 text-blue-600 dark:text-blue-400"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 4h18l-7 8v6l-4 2v-8L3 4z"
              />
            </svg>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Filters</h2>
          </div>
          {tab === "type" && (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Filters shape the Pokémon wheel only — the type wheel always has all 18 types.
            </p>
          )}

          <SidebarCard title="Generation">
            <div className="flex flex-wrap gap-2">
              {GEN_LABELS.map((g) => (
                <Chip
                  key={g}
                  selected={gens.has(g)}
                  disabled={poolFiltersDisabled}
                  onClick={() => toggleIn(gens, g, setGens)}
                >
                  Gen {g}
                </Chip>
              ))}
            </div>
          </SidebarCard>

          <SidebarCard title="Types">
            <div className="flex flex-wrap gap-2">
              {TYPE_NAMES.map((t) => (
                <Chip
                  key={t}
                  selected={types.has(t)}
                  disabled={poolFiltersDisabled}
                  onClick={() => toggleIn(types, t, setTypes)}
                >
                  <span className="capitalize">{t}</span>
                </Chip>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              No type selected = all types.
            </p>
          </SidebarCard>

          <SidebarCard title="Evolution">
            <label htmlFor="wheel-stage" className="sr-only">
              Evolution stage
            </label>
            <select
              id="wheel-stage"
              value={stage}
              disabled={poolFiltersDisabled}
              onChange={(e) => setStage(e.target.value as "any" | "0" | "1" | "2")}
              className={selectClass}
            >
              <option value="any">Any stage</option>
              <option value="0">Basic (stage 1)</option>
              <option value="1">Stage 2</option>
              <option value="2">Stage 3</option>
            </select>
          </SidebarCard>

          <SidebarCard title="Special">
            <div className="space-y-1">
              <ToggleRow
                label="Starters only"
                checked={startersOnly}
                onChange={setStartersOnly}
                disabled={poolFiltersDisabled}
              />
              <ToggleRow
                label="Include Legendaries"
                checked={includeLegendary}
                onChange={setIncludeLegendary}
                disabled={poolFiltersDisabled}
              />
              <ToggleRow
                label="Include Mythicals"
                checked={includeMythical}
                onChange={setIncludeMythical}
                disabled={poolFiltersDisabled}
              />
              <ToggleRow
                label="Include Baby Pokémon"
                checked={includeBaby}
                onChange={setIncludeBaby}
                disabled={poolFiltersDisabled}
              />
            </div>
          </SidebarCard>

          <button
            type="button"
            onClick={resetFilters}
            disabled={spinning}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            ↺ Reset Filters
          </button>

          <SidebarCard title="Display">
            <ToggleRow
              label="🔊 Sound Effects"
              checked={sound}
              onChange={setSound}
            />
          </SidebarCard>

          <p className="text-right text-sm">
            <Link
              href="/contact"
              title="Report a problem via the contact page"
              className="text-slate-500 hover:text-blue-600 hover:underline dark:text-slate-400 dark:hover:text-blue-400"
            >
              ⚙ Report a problem
            </Link>
          </p>
        </aside>

        {/* Main column */}
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={handleSpin}
            disabled={spinDisabled}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-base font-bold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              className="h-5 w-5"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"
              />
            </svg>
            {spinning ? "Spinning…" : spinLabel}
          </button>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            {/* Wheel card */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {tab === "type" ? "Type wheel" : "Pokémon wheel"}
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {tab === "type"
                  ? "18 types on the wheel"
                  : `${pool.length.toLocaleString()} Pokémon on the wheel`}
              </p>
              <div className="relative mx-auto mt-4 max-w-md">
                <div
                  className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 text-2xl text-blue-600"
                  aria-hidden
                >
                  ▼
                </div>
                <canvas
                  ref={canvasRef}
                  width={420}
                  height={420}
                  className="h-auto w-full"
                  aria-label={tab === "type" ? "Type wheel" : "Pokémon wheel"}
                />
              </div>

              <details className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800/60">
                <summary className="cursor-pointer font-semibold text-slate-800 dark:text-slate-100">
                  Chances on this wheel ({chanceTotal.toLocaleString()})
                </summary>
                {chanceTotal === 0 ? (
                  <p className="mt-2 text-slate-600 dark:text-slate-300">
                    No entries on this wheel — loosen the filters or add Pokémon to a custom wheel.
                  </p>
                ) : (
                  <>
                    <ul className="mt-2 max-h-72 space-y-1 overflow-y-auto pr-1">
                      {chanceShown.map((entry) => (
                        <li
                          key={entry.name}
                          className="flex items-center justify-between gap-2 rounded px-1 py-0.5 text-slate-600 dark:text-slate-300"
                        >
                          <span className="capitalize">{entry.name}</span>
                          <span className="shrink-0 text-xs text-slate-500 dark:text-slate-400">
                            1 in {chanceTotal.toLocaleString()} ({chancePct.toFixed(2)}%)
                          </span>
                        </li>
                      ))}
                    </ul>
                    {chanceTotal > CHANCES_LIMIT && (
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Showing the first {CHANCES_LIMIT} of {chanceTotal.toLocaleString()} — every
                        entry on the wheel has the same odds.
                      </p>
                    )}
                  </>
                )}
              </details>
            </section>

            {/* Result column */}
            <div className="space-y-6">
              {tab === "type" ? (
                typeResult ? (
                  <section className="rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-900">
                    <p className="text-sm text-slate-500 dark:text-slate-400">Your type is</p>
                    <span
                      className={`mt-2 inline-block rounded-full px-4 py-2 text-xl font-bold capitalize ${typeBadgeClass(typeResult)}`}
                    >
                      {typeResult}
                    </span>
                    <p className="mt-4">
                      <Link
                        href="/tools/random-type-generator"
                        className="text-sm font-semibold text-blue-600 hover:underline dark:text-blue-400"
                      >
                        See this type&apos;s strengths &amp; weaknesses →
                      </Link>
                    </p>
                  </section>
                ) : (
                  <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
                    Spin the wheel to land on one of the 18 types — great for challenge runs and
                    themed teams.
                  </p>
                )
              ) : result ? (
                <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex gap-4">
                    <div className="flex h-36 w-36 shrink-0 items-center justify-center rounded-lg bg-slate-100 sm:h-44 sm:w-44 dark:bg-slate-800">
                      {result.sprites.official && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={
                            shiny && result.sprites.frontShiny
                              ? result.sprites.frontShiny
                              : result.sprites.official
                          }
                          alt={prettyName(result.name)}
                          width={176}
                          height={176}
                          className="h-36 w-36 object-contain sm:h-44 sm:w-44"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <h2 className="truncate text-2xl font-bold text-slate-900 dark:text-white">
                          {prettyName(result.name)}
                        </h2>
                        <span className="shrink-0 text-sm text-slate-400">
                          #{String(result.id).padStart(4, "0")}
                        </span>
                      </div>
                      <p className="mt-1.5 flex flex-wrap gap-1">
                        {result.types.map((t) => (
                          <span
                            key={t}
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                          >
                            {t}
                          </span>
                        ))}
                      </p>
                      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                        Gen {result.generation} · {result.region}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <CryButton cryUrl={result.cryUrl} name={prettyName(result.name)} />
                        <button
                          type="button"
                          onClick={() => setShiny(!shiny)}
                          aria-pressed={shiny}
                          className={`rounded-full border px-3 py-1 text-sm font-medium ${
                            shiny
                              ? "border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-300"
                              : "border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          ✨ Shiny
                        </button>
                      </div>
                      <Link
                        href={`/know-your-pokemon/${result.slug}`}
                        className="mt-3 inline-block rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        About {prettyName(result.name)} ↗
                      </Link>
                    </div>
                  </div>
                </section>
              ) : (
                <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  Spin the wheel to reveal a Pokémon — it will show up here with its type,
                  generation and cry.
                </p>
              )}

              {tab === "pokemon" && teamResults.length > 0 && (
                <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Your team ({teamResults.length}/6)
                  </h2>
                  <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {teamResults.map((p) => (
                      <li
                        key={p.slug}
                        className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 dark:bg-slate-800"
                      >
                        {p.sprites.front && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.sprites.front}
                            alt=""
                            width={40}
                            height={40}
                            loading="lazy"
                            className="h-10 w-10"
                          />
                        )}
                        <span className="text-sm font-medium">{prettyName(p.name)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {tab === "pokemon" && mode === "custom" && (
                <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Custom wheel</h2>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Add Pokémon to build your own wheel (at least 2). The filters on the left
                    don&apos;t apply to a custom wheel.
                  </p>
                  <div className="mt-3">
                    <PokemonSelect
                      id="custom-add"
                      label="Add a Pokémon"
                      value={null}
                      onChange={(p) => {
                        if (p && !customPool.some((x) => x.slug === p.slug)) {
                          setCustomPool([...customPool, p]);
                        }
                      }}
                    />
                  </div>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {customPool.map((p) => (
                      <li
                        key={p.slug}
                        className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm dark:bg-slate-800"
                      >
                        {prettyName(p.name)}
                        <button
                          type="button"
                          onClick={() => setCustomPool(customPool.filter((x) => x.slug !== p.slug))}
                          aria-label={`Remove ${prettyName(p.name)}`}
                          className="text-slate-500 hover:text-red-600"
                        >
                          ✕
                        </button>
                      </li>
                    ))}
                  </ul>
                  {customPool.length < 2 && (
                    <p className="mt-2 text-sm text-amber-600">Add at least 2 Pokémon to spin.</p>
                  )}
                </section>
              )}

              {tab === "pokemon" && pool.length === 0 && mode !== "custom" && (
                <p className="text-sm text-red-600">
                  No Pokémon match these filters — loosen them to spin.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
