/**
 * Pokémon Roulette — journey game logic.
 *
 * Pure, UI-free rules for the full journey game: seeded RNG (the Daily
 * Run is seeded by the calendar date, so every visitor gets the same
 * wheels that day), the power formula battles run on, catch/evolution
 * pools, the journey's segment list, and localStorage persistence.
 *
 * The power formula, in plain words (the FAQ says the same):
 *   member power = round(base-stat total / 10) + level
 *   team power   = the sum of the team's member powers
 * A battle compares your team power, with a small luck swing (0.9–1.1),
 * against the opponent's power. X Attack adds 20% to your side,
 * X Defense takes 15% off the opponent's side.
 */

import { allPokemonIndex } from "@/lib/data";
import type { PokemonEntry } from "@/lib/pokemon-types";
import evolutionsData from "../../../../data/evolutions.json";
import { REGIONS, regionById, type Opponent, type RegionDef } from "./regions";

export type TrainerKind = "boy" | "girl";

export type ItemKind = "revive" | "rare-candy" | "x-attack" | "x-defense" | "lucky-egg";

export const ITEM_META: Record<ItemKind, { name: string; icon: string; text: string }> = {
  revive: {
    name: "Revive",
    icon: "✚",
    text: "Retry a battle you just lost, once.",
  },
  "rare-candy": {
    name: "Rare Candy",
    icon: "🍬",
    text: "Your lowest-level team member gains 5 levels.",
  },
  "x-attack": {
    name: "X Attack",
    icon: "⚔️",
    text: "Your team power is 20% higher in the next battle.",
  },
  "x-defense": {
    name: "X Defense",
    icon: "🛡️",
    text: "The next opponent's power is 15% lower.",
  },
  "lucky-egg": {
    name: "Lucky Egg",
    icon: "🥚",
    text: "Your team gains double levels from the next 3 spins.",
  },
};

export const ITEM_KINDS: ItemKind[] = ["revive", "rare-candy", "x-attack", "x-defense", "lucky-egg"];

/** Weighted pick: Revive 20, Rare Candy 25, X Attack 20, X Defense 15, Lucky Egg 20. */
const ITEM_WEIGHTS: [ItemKind, number][] = [
  ["revive", 20],
  ["rare-candy", 25],
  ["x-attack", 20],
  ["x-defense", 15],
  ["lucky-egg", 20],
];

export interface TeamMember {
  slug: string;
  level: number;
  shiny: boolean;
}

export type RunStatus = "playing" | "champion" | "lost";

export interface SavedRun {
  version: 1;
  /** "YYYY-MM-DD" (UTC) when this is a Daily Run, else null. */
  dailyDate: string | null;
  regionId: string;
  trainer: TrainerKind;
  regionalOnly: boolean;
  seed: number;
  rngCounter: number;
  team: TeamMember[];
  pc: TeamMember[];
  items: Record<ItemKind, number>;
  segmentIndex: number;
  advDone: number;
  log: string[];
  armedXAttack: boolean;
  armedXDefense: boolean;
  luckyEggTurns: number;
  status: RunStatus;
  startedAt: number;
}

export interface RouletteStats {
  runsStarted: number;
  champions: number;
  totalSpins: number;
  totalCatches: number;
  shiniesCaught: number;
  bestTeamPower: number;
  /** e.g. "Gym 6 · Kanto" — the furthest stage ever reached. */
  furthest: string | null;
  /** Segment index behind `furthest`, for comparing runs. */
  furthestStep: number;
}

export interface RouletteSettings {
  sound: boolean;
  speed: "normal" | "fast";
  confirmAbandon: boolean;
}

export const DEFAULT_SETTINGS: RouletteSettings = {
  sound: true,
  speed: "normal",
  confirmAbandon: true,
};

export const EMPTY_STATS: RouletteStats = {
  runsStarted: 0,
  champions: 0,
  totalSpins: 0,
  totalCatches: 0,
  shiniesCaught: 0,
  bestTeamPower: 0,
  furthest: null,
  furthestStep: -1,
};

export const RUN_KEY = "rpp-roulette-run-v1";
export const STATS_KEY = "rpp-roulette-stats-v1";
export const SETTINGS_KEY = "rpp-roulette-settings-v1";
export const WHATS_NEW_KEY = "rpp-roulette-whats-new-seen-v1";
/** Bump this when the What's New list changes so the blue dot returns. */
export const WHATS_NEW_VERSION = "v2-journey";

// ---------------------------------------------------------------------------
// Seeded RNG (mulberry32) — deterministic from (seed, draws)
// ---------------------------------------------------------------------------

export function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An RNG that has already advanced `draws` steps — so a saved run resumes its exact sequence. */
export function rngFrom(seed: number, draws: number): () => number {
  const rng = mulberry32(seed);
  for (let i = 0; i < draws; i++) rng();
  return rng;
}

/** Today's date key, in UTC — the Daily Run seed. */
export function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

/** The region of today's Daily Run: same date -> same region for everyone. */
export function dailyRegionId(date = new Date()): string {
  const rng = mulberry32(hashString(`roulette-daily-${todayKey(date)}`));
  return REGIONS[Math.floor(rng() * REGIONS.length)].id;
}

/** Seed for a run: the date for Daily Runs, a random 32-bit number otherwise. */
export function seedForRun(dailyDate: string | null): number {
  return dailyDate ? hashString(`roulette-run-${dailyDate}`) : Math.floor(Math.random() * 0xffffffff);
}

// ---------------------------------------------------------------------------
// Power
// ---------------------------------------------------------------------------

export function memberPower(entry: PokemonEntry, level: number): number {
  return Math.round(entry.total / 10) + level;
}

export function teamPower(team: TeamMember[]): number {
  return team.reduce((sum, m) => {
    const entry = entryBySlug(m.slug);
    return sum + (entry ? memberPower(entry, m.level) : 0);
  }, 0);
}

export interface BattleOutcome {
  win: boolean;
  luck: number;
  effective: number;
  oppEffective: number;
}

export function resolveBattle(
  teamPow: number,
  oppPower: number,
  rng: () => number,
  opts: { xAttack?: boolean; xDefense?: boolean } = {},
): BattleOutcome {
  const luck = 0.9 + rng() * 0.2;
  const effective = Math.round(teamPow * luck * (opts.xAttack ? 1.2 : 1));
  const oppEffective = Math.round(oppPower * (opts.xDefense ? 0.85 : 1));
  return { win: effective >= oppEffective, luck, effective, oppEffective };
}

// ---------------------------------------------------------------------------
// Pools
// ---------------------------------------------------------------------------

const bySlug = new Map(allPokemonIndex.map((p) => [p.slug, p]));

export function entryBySlug(slug: string): PokemonEntry | undefined {
  return bySlug.get(slug);
}

/** Default-form species only — the pool every game draws from. */
export const defaultSpecies: PokemonEntry[] = allPokemonIndex
  .filter((p) => p.isDefault)
  .sort((a, b) => a.id - b.id);

/** Wild catches never include legendaries or mythicals (they get a rare separate encounter). */
export const catchableSpecies: PokemonEntry[] = defaultSpecies.filter(
  (p) => !p.isLegendary && !p.isMythical,
);

export const legendarySpecies: PokemonEntry[] = defaultSpecies.filter(
  (p) => p.isLegendary || p.isMythical,
);

/**
 * The region's own Pokédex, like its first games: the species introduced
 * in the region, plus that region's regional forms (Alolan forms in
 * Alola, Galarian in Galar, Paldean in Paldea). Mega/Gigantamax/cap
 * forms are never wild catches.
 */
export function regionalPool(region: RegionDef): PokemonEntry[] {
  return allPokemonIndex.filter((p) => {
    if (p.isLegendary || p.isMythical) return false;
    const introducedHere = p.region === region.name && p.isDefault;
    // Cap and Totem forms are flagged regional in the dataset but are
    // event/boss variants, not wild regional catches.
    const regionalForm =
      region.variant !== null &&
      p.isRegional &&
      p.variant === region.variant &&
      !p.slug.includes("-cap") &&
      !p.slug.includes("-totem");
    return introducedHere || regionalForm;
  });
}

export function catchPool(region: RegionDef, regionalOnly: boolean): PokemonEntry[] {
  return regionalOnly ? regionalPool(region) : catchableSpecies;
}

/** Level a fresh catch joins at: stronger the further into the journey you are. */
export function catchLevel(gymsBeaten: number): number {
  return Math.min(50, 5 + 3 * gymsBeaten);
}

// ---------------------------------------------------------------------------
// Evolutions (from data/evolutions.json, built by scripts/gen-evolutions.mjs)
// ---------------------------------------------------------------------------

const EVOLUTIONS = evolutionsData as Record<string, string[]>;

/**
 * What `slug` can evolve into, on this run: default forms, plus the
 * regional form that matches the run's region (Pikachu becomes Alolan
 * Raichu in Alola). Mega, Gigantamax, cap and cosplay forms are never
 * evolution targets.
 */
export function nextEvolutions(slug: string, variant: RegionDef["variant"]): string[] {
  const targets = EVOLUTIONS[slug] ?? [];
  const valid = targets.filter((t) => {
    const entry = bySlug.get(t);
    if (!entry) return false;
    if (entry.isDefault) return true;
    return entry.isRegional && variant !== null && entry.variant === variant;
  });
  // Prefer the regional form when the region has one (Pikachu -> Alolan Raichu in Alola).
  const regional = valid.filter((t) => {
    const entry = bySlug.get(t);
    return entry && entry.isRegional;
  });
  return regional.length > 0 ? regional : valid;
}

// ---------------------------------------------------------------------------
// Journey segments
// ---------------------------------------------------------------------------

export type Segment =
  | { type: "starter" }
  | { type: "rival"; power: number; label: string }
  | { type: "adventures"; count: number; before: string }
  | { type: "battle"; opp: Opponent; kind: "gym" | "elite" | "champion"; label: string };

/**
 * The journey, as a flat list of segments: starter spin, first rival,
 * then (3 adventures + a battle) per gym/kahuna, a second rival after
 * the fourth gym, (2 adventures + a battle) per Elite Four / Cup round,
 * then (2 adventures +) the Champion.
 */
export function buildSegments(region: RegionDef, trainer: TrainerKind): Segment[] {
  const segments: Segment[] = [{ type: "starter" }];
  const rivalName = trainer === "boy" ? region.rivalBoy : region.rivalGirl;
  segments.push({ type: "rival", power: 40, label: `Rival ${rivalName}` });

  region.gyms.forEach((opp, i) => {
    segments.push({
      type: "adventures",
      count: region.adventuresPerGym ?? 3,
      before: `${region.gymLabel} ${i + 1}: ${opp.name}`,
    });
    segments.push({
      type: "battle",
      opp,
      kind: "gym",
      label: `${region.gymLabel} ${i + 1}: ${opp.name}`,
    });
    if (i === 3) {
      segments.push({ type: "rival", power: 200, label: `Rival ${rivalName}` });
    }
  });

  region.elite.forEach((opp, i) => {
    segments.push({
      type: "adventures",
      count: 2,
      before: `${region.eliteLabel} ${i + 1}: ${opp.name}`,
    });
    segments.push({
      type: "battle",
      opp,
      kind: "elite",
      label: `${region.eliteLabel} ${i + 1}: ${opp.name}`,
    });
  });

  segments.push({
    type: "adventures",
    count: 2,
    before: `Champion: ${region.champion.name}`,
  });
  segments.push({
    type: "battle",
    opp: region.champion,
    kind: "champion",
    label: `Champion: ${region.champion.name}`,
  });
  return segments;
}

/** Human progress label for a segment index, e.g. "Gym 3 of 8 · Kanto". */
export function segmentLabel(region: RegionDef, segment: Segment | undefined): string {
  if (!segment) return "Journey complete";
  if (segment.type === "starter") return "Pick your starter";
  if (segment.type === "rival") return segment.label;
  if (segment.type === "adventures") return `On the road — next: ${segment.before}`;
  return segment.label;
}

/** How many gym/kahuna battles are done at this segment index. */
export function gymsBeaten(segments: Segment[], segmentIndex: number): number {
  return segments
    .slice(0, segmentIndex)
    .filter((s) => s.type === "battle" && s.kind === "gym").length;
}

// ---------------------------------------------------------------------------
// Spin outcomes
// ---------------------------------------------------------------------------

export type SpinOutcome =
  | { kind: "catch"; slug: string; shiny: boolean; level: number; toPc: boolean; legendary: boolean }
  | { kind: "item"; item: ItemKind }
  | { kind: "evolution"; fromSlug: string; toSlug: string }
  | { kind: "rocket"; power: number; win: boolean; itemGained: ItemKind | null; itemLost: ItemKind | null };

export function randomItem(rng: () => number): ItemKind {
  const total = ITEM_WEIGHTS.reduce((n, [, w]) => n + w, 0);
  let roll = rng() * total;
  for (const [item, w] of ITEM_WEIGHTS) {
    roll -= w;
    if (roll <= 0) return item;
  }
  return "rare-candy";
}

function pick<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length)];
}

/**
 * Roll one adventure spin. Returns the outcome; the caller applies it
 * (levels, team/PC, items, log) and advances `advDone`.
 * Weights: Catch 45%, Item 25%, Evolution 15%, Team Rocket 15%.
 * The very first adventure spin of a run is always a catch, so the
 * first gym is never faced with a lone starter.
 */
export function rollAdventure(
  rng: () => number,
  region: RegionDef,
  regionalOnly: boolean,
  team: TeamMember[],
  gyms: number,
  forceCatch = false,
): SpinOutcome {
  const roll = forceCatch ? 0 : rng();
  if (roll < 0.45) {
    const legendary = rng() < 0.02;
    const pool = legendary ? legendarySpecies : catchPool(region, regionalOnly);
    const entry = pick(rng, pool);
    return {
      kind: "catch",
      slug: entry.slug,
      shiny: rng() < 1 / 128,
      level: catchLevel(gyms),
      toPc: team.length >= 6,
      legendary,
    };
  }
  if (roll < 0.7) {
    return { kind: "item", item: randomItem(rng) };
  }
  if (roll < 0.85) {
    const eligible = team
      .map((m) => ({ member: m, next: nextEvolutions(m.slug, region.variant) }))
      .filter((e) => e.next.length > 0);
    if (eligible.length > 0) {
      const chosen = pick(rng, eligible);
      return {
        kind: "evolution",
        fromSlug: chosen.member.slug,
        toSlug: pick(rng, chosen.next),
      };
    }
    return { kind: "item", item: randomItem(rng) };
  }
  // Team Rocket ambush: grunt power scales with your team.
  const teamPow = teamPower(team);
  const gruntPower = Math.max(20, Math.round(teamPow * 0.6));
  const battle = resolveBattle(teamPow, gruntPower, rng);
  let itemGained: ItemKind | null = null;
  let itemLost: ItemKind | null = null;
  if (battle.win) {
    itemGained = randomItem(rng);
  } else {
    // A lost ambush costs you one item, if you have any.
    itemLost = randomItem(rng);
  }
  return { kind: "rocket", power: gruntPower, win: battle.win, itemGained, itemLost };
}

// ---------------------------------------------------------------------------
// Persistence (localStorage, guarded — the page also works without it)
// ---------------------------------------------------------------------------

function readJson<T>(key: string): T | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — the run just lives in memory. */
  }
}

export function loadRun(): SavedRun | null {
  const run = readJson<SavedRun>(RUN_KEY);
  if (!run || run.version !== 1 || !Array.isArray(run.team)) return null;
  return run;
}

export function saveRun(run: SavedRun): void {
  writeJson(RUN_KEY, run);
}

export function clearRun(): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(RUN_KEY);
  } catch {
    /* ignore */
  }
}

export function loadStats(): RouletteStats {
  const saved = readJson<RouletteStats>(STATS_KEY);
  return { ...EMPTY_STATS, ...(saved ?? {}) };
}

export function saveStats(stats: RouletteStats): void {
  writeJson(STATS_KEY, stats);
}

export function loadSettings(): RouletteSettings {
  const saved = readJson<Partial<RouletteSettings>>(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS, ...(saved ?? {}) };
}

export function saveSettings(settings: RouletteSettings): void {
  writeJson(SETTINGS_KEY, settings);
}

export function whatsNewSeen(): boolean {
  if (typeof localStorage === "undefined") return true;
  try {
    return localStorage.getItem(WHATS_NEW_KEY) === WHATS_NEW_VERSION;
  } catch {
    return true;
  }
}

export function markWhatsNewSeen(): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(WHATS_NEW_KEY, WHATS_NEW_VERSION);
  } catch {
    /* ignore */
  }
}

/** A fresh run's saved state, before the starter is spun. */
export function newRunState(opts: {
  regionId: string;
  trainer: TrainerKind;
  regionalOnly: boolean;
  dailyDate: string | null;
}): SavedRun {
  return {
    version: 1,
    dailyDate: opts.dailyDate,
    regionId: opts.regionId,
    trainer: opts.trainer,
    regionalOnly: opts.regionalOnly,
    seed: seedForRun(opts.dailyDate),
    rngCounter: 0,
    team: [],
    pc: [],
    items: { revive: 0, "rare-candy": 0, "x-attack": 0, "x-defense": 0, "lucky-egg": 0 },
    segmentIndex: 0,
    advDone: 0,
    log: [],
    armedXAttack: false,
    armedXDefense: false,
    luckyEggTurns: 0,
    status: "playing",
    startedAt: Date.now(),
  };
}
