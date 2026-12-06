"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { allPokemonIndex, baseKeyOf, getPokemonById } from "@/lib/data";
import type { PokemonEntry, PokemonStats } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import { STAT_LABELS, statBarColor } from "@/components/tools/StatBars";
import ParentPicker from "./ParentPicker";

/**
 * Fuse two names: first part of A + second part of B
 * (Garchomp + Toxtricity -> Garchicity). Names are the base species names,
 * so forms fuse under their species name ("toxtricity-low-key-gmax" fuses
 * as "toxtricity").
 */
function fuseNames(a: string, b: string): string {
  const clean = (s: string) => s.replace(/[^a-z]/gi, "");
  const x = clean(a);
  const y = clean(b);
  if (!x || !y) return prettyName(a) + prettyName(b);
  const first = x.slice(0, Math.ceil((x.length + 1) / 2));
  const second = y.slice(Math.floor(y.length / 2));
  const fused = first + second;
  return fused[0].toUpperCase() + fused.slice(1);
}

/**
 * Fusion stats lean toward the base Pokémon (about 60/40), rounded to the
 * nearest whole number. (HP 108 + 75 -> 95, as on the original's example.)
 */
function fusionStats(a: PokemonStats, b: PokemonStats): PokemonStats {
  const mix = (x: number, y: number) => Math.round(x * 0.6 + y * 0.4);
  return {
    hp: mix(a.hp, b.hp),
    attack: mix(a.attack, b.attack),
    defense: mix(a.defense, b.defense),
    specialAttack: mix(a.specialAttack, b.specialAttack),
    specialDefense: mix(a.specialDefense, b.specialDefense),
    speed: mix(a.speed, b.speed),
  };
}

/** One decimal, trailing ".0" trimmed: 12.95 -> "13", 547.5 -> "547.5". */
function formatOneDecimal(value: number, unit: string): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded} ${unit}`;
}

function randomEntry(): PokemonEntry {
  return allPokemonIndex[Math.floor(Math.random() * allPokemonIndex.length)];
}

export default function FusionGeneratorClient({
  initialAId,
  initialBId,
}: {
  initialAId: number | null;
  initialBId: number | null;
}) {
  const router = useRouter();
  const [a, setA] = useState<PokemonEntry | null>(() =>
    initialAId !== null ? getPokemonById(initialAId) ?? null : null
  );
  const [b, setB] = useState<PokemonEntry | null>(() =>
    initialBId !== null ? getPokemonById(initialBId) ?? null : null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [playingCry, setPlayingCry] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  /** Keep the URL in sync so Share copies a link that re-opens this fusion. */
  const syncUrl = useCallback(
    (pa: PokemonEntry | null, pb: PokemonEntry | null) => {
      const q = new URLSearchParams();
      if (pa) q.set("pokemon-1", String(pa.id));
      if (pb) q.set("pokemon-2", String(pb.id));
      const s = q.toString();
      router.replace(
        s ? `/tools/fusion-generator?${s}` : "/tools/fusion-generator",
        { scroll: false }
      );
    },
    [router]
  );

  const changeA = (next: PokemonEntry | null) => {
    setA(next);
    syncUrl(next, b);
  };
  const changeB = (next: PokemonEntry | null) => {
    setB(next);
    syncUrl(a, next);
  };

  const randomFusion = () => {
    const first = randomEntry();
    let second = randomEntry();
    while (second.id === first.id) second = randomEntry();
    setA(first);
    setB(second);
    syncUrl(first, second);
  };

  const shuffleSide = (side: "a" | "b") => {
    const other = side === "a" ? b : a;
    let next = randomEntry();
    while (other && next.id === other.id) next = randomEntry();
    if (side === "a") {
      setA(next);
      syncUrl(next, b);
    } else {
      setB(next);
      syncUrl(a, next);
    }
  };

  const swap = () => {
    setA(b);
    setB(a);
    syncUrl(b, a);
  };

  const fusion = useMemo(() => {
    if (!a || !b) return null;
    const stats = fusionStats(a.stats, b.stats);
    const total = Object.values(stats).reduce((sum, v) => sum + v, 0);
    const normalAbilities = [
      ...new Set([
        ...a.abilities.filter((ab) => !ab.isHidden).map((ab) => ab.name),
        ...b.abilities.filter((ab) => !ab.isHidden).map((ab) => ab.name),
      ]),
    ];
    const hiddenAbility =
      a.abilities.find((ab) => ab.isHidden)?.name ??
      b.abilities.find((ab) => ab.isHidden)?.name ??
      null;
    return {
      name: fuseNames(baseKeyOf(a.slug), baseKeyOf(b.slug)),
      types: [a.types[0], b.types[0]].filter(
        (t, i, arr) => arr.indexOf(t) === i
      ),
      normalAbilities,
      hiddenAbility,
      stats,
      total,
      heightM: (a.height + b.height) / 2 / 10,
      weightKg: (a.weight + b.weight) / 2 / 10,
    };
  }, [a, b]);

  const playCry = () => {
    // The fusion has no cry of its own — play the base Pokémon's cry.
    if (!a?.cryUrl) return;
    const url = a.cryUrl;
    if (!audioRef.current) {
      audioRef.current = new Audio(url);
      audioRef.current.addEventListener("ended", () => setPlayingCry(false));
    }
    audioRef.current.currentTime = 0;
    setPlayingCry(true);
    void audioRef.current.play().catch(() => setPlayingCry(false));
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Link copied to clipboard!");
    } catch {
      showToast("Could not copy the link — copy the URL from the address bar.");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={randomFusion}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-blue-700"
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
            <rect x="3" y="3" width="18" height="18" rx="4" />
            <circle cx="8.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="15.5" cy="8.5" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="8.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
            <circle cx="15.5" cy="15.5" r="1.3" fill="currentColor" stroke="none" />
          </svg>
          Random Fusion
        </button>
        <button
          type="button"
          onClick={swap}
          className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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
            <polyline points="17 1 21 5 17 9" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <polyline points="7 23 3 19 7 15" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
          Swap
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.5fr_1fr]">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Base Pokémon
            </span>
            <button
              type="button"
              onClick={() => shuffleSide("a")}
              aria-label="Re-roll base Pokémon"
              title="Re-roll base Pokémon"
              className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
                <polyline points="16 3 21 3 21 8" />
                <line x1="4" y1="20" x2="21" y2="3" />
                <polyline points="21 16 21 21 16 21" />
                <line x1="15" y1="15" x2="21" y2="21" />
                <line x1="4" y1="4" x2="9" y2="9" />
              </svg>
            </button>
          </div>
          <ParentPicker
            id="fusion-a"
            value={a}
            onChange={changeA}
            excludeId={b?.id ?? null}
          />
        </div>

        <div>
          {fusion && a && b ? (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center justify-center gap-4 rounded-xl bg-violet-100 p-4 dark:bg-violet-950/60">
                {a.sprites.official && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.sprites.official}
                    alt={prettyName(a.name)}
                    width={144}
                    height={144}
                    className="h-32 w-32 object-contain sm:h-36 sm:w-36"
                  />
                )}
                {b.sprites.official && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.sprites.official}
                    alt={prettyName(b.name)}
                    width={144}
                    height={144}
                    className="h-32 w-32 object-contain sm:h-36 sm:w-36"
                  />
                )}
              </div>

              <h2 className="mt-4 text-center text-2xl font-extrabold text-slate-900 dark:text-white">
                {fusion.name}
              </h2>
              <p className="mt-2 flex justify-center gap-1">
                {fusion.types.map((t) => (
                  <span
                    key={t}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                  >
                    {t}
                  </span>
                ))}
              </p>
              <p className="mt-3 text-center text-sm text-slate-600 dark:text-slate-300">
                {fusion.normalAbilities.map((ab) => prettyName(ab)).join(", ")}
                {fusion.hiddenAbility &&
                  ` (Hidden: ${prettyName(fusion.hiddenAbility)})`}
              </p>
              <p className="mt-1 text-center text-sm text-slate-500 dark:text-slate-400">
                Height: {formatOneDecimal(fusion.heightM, "m")} · Weight:{" "}
                {formatOneDecimal(fusion.weightKg, "kg")}
              </p>

              <div className="mt-4 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={playCry}
                  disabled={!a.cryUrl}
                  className="flex items-center gap-1.5 rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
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
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  </svg>
                  {playingCry ? "Playing…" : "Play Cry"}
                </button>
                <button
                  type="button"
                  onClick={share}
                  className="flex items-center gap-1.5 rounded-full border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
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
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                  </svg>
                  Share
                </button>
              </div>

              <dl className="mt-6 space-y-2">
                {STAT_LABELS.map(({ key, label }) => {
                  const value = fusion.stats[key];
                  return (
                    <div
                      key={key}
                      className="grid grid-cols-[4rem_1fr_6.5rem] items-center gap-2 text-sm"
                    >
                      <dt className="text-slate-600 dark:text-slate-300">
                        {key === "hp" ? "♥ " : ""}
                        {label}
                      </dt>
                      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full ${statBarColor(value)}`}
                          style={{
                            width: `${Math.min(100, (value / 255) * 100)}%`,
                          }}
                        />
                      </div>
                      <dd className="flex justify-between tabular-nums">
                        <span className="text-slate-400">{a.stats[key]}</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {value}
                        </span>
                        <span className="text-slate-400">{b.stats[key]}</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                Stats are a weighted average of {prettyName(a.name)} and{" "}
                {prettyName(b.name)} (leaning toward the base) · total{" "}
                {fusion.total}
              </p>
            </section>
          ) : (
            <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
              Select two Pokémon or click &ldquo;Random Fusion&rdquo; to create a
              fusion
            </p>
          )}
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Secondary Pokémon
            </span>
            <button
              type="button"
              onClick={() => shuffleSide("b")}
              aria-label="Re-roll secondary Pokémon"
              title="Re-roll secondary Pokémon"
              className="rounded-md p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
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
                <polyline points="16 3 21 3 21 8" />
                <line x1="4" y1="20" x2="21" y2="3" />
                <polyline points="21 16 21 21 16 21" />
                <line x1="15" y1="15" x2="21" y2="21" />
                <line x1="4" y1="4" x2="9" y2="9" />
              </svg>
            </button>
          </div>
          <ParentPicker
            id="fusion-b"
            value={b}
            onChange={changeB}
            excludeId={a?.id ?? null}
          />
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white shadow-lg dark:bg-white dark:text-slate-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
