// Planner-local analysis helpers for the Team Planner tool.
// All formulas are the site's own: they are documented here because the
// original site's exact scoring formulas are not public. Where a number
// below reproduces an observed value from the original's screenshots it is
// noted; the rest is a defensible approximation, not a claim about theirs.

import { allMoves, allNatures, allTypes, typeByName } from "@/lib/data";
import type { MoveInfo, PokemonEntry, PokemonStats } from "@/lib/pokemon-types";

export const STAT_KEYS = [
  "hp",
  "attack",
  "defense",
  "specialAttack",
  "specialDefense",
  "speed",
] as const;
export type StatKey = (typeof STAT_KEYS)[number];

export const STAT_LABELS: Record<StatKey, string> = {
  hp: "HP",
  attack: "Atk",
  defense: "Def",
  specialAttack: "SpA",
  specialDefense: "SpD",
  speed: "Spe",
};

/** Showdown EV/IV spread abbreviations ("252 HP / 252 Def / 4 SpD"). */
export const EV_ABBR: Record<StatKey, string> = STAT_LABELS;

export const STAT_LONG: Record<StatKey, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  specialAttack: "Sp. Atk",
  specialDefense: "Sp. Def",
  speed: "Speed",
};

export interface Slot {
  pokemon: PokemonEntry | null;
  ability: string;
  item: string;
  moves: string[];
  evs: Record<StatKey, number>;
  ivs: Record<StatKey, number>;
  nature: string; // "" = neutral
  tera: string | null;
  shiny: boolean;
  backView: boolean;
}

export function emptySlot(): Slot {
  const evs = {} as Record<StatKey, number>;
  const ivs = {} as Record<StatKey, number>;
  for (const k of STAT_KEYS) {
    evs[k] = 0;
    ivs[k] = 31;
  }
  return {
    pokemon: null,
    ability: "",
    item: "",
    moves: [],
    evs,
    ivs,
    nature: "",
    tera: null,
    shiny: false,
    backView: false,
  };
}

// ---------------------------------------------------------------------------
// Level 100 stats
// ---------------------------------------------------------------------------

function natureStatKey(raw: string | null): StatKey | null {
  if (!raw) return null;
  const map: Record<string, StatKey> = {
    hp: "hp",
    attack: "attack",
    defense: "defense",
    "special-attack": "specialAttack",
    "special-defense": "specialDefense",
    speed: "speed",
  };
  return map[raw] ?? null;
}

export function level100Stats(
  entry: PokemonEntry,
  evs: Record<StatKey, number>,
  ivs: Record<StatKey, number>,
  natureName: string
): PokemonStats {
  const nature = allNatures.find((n) => n.name === natureName);
  const inc = natureStatKey(nature?.increasedStat ?? null);
  const dec = natureStatKey(nature?.decreasedStat ?? null);
  const out = {} as PokemonStats;
  for (const k of STAT_KEYS) {
    const base = entry.stats[k];
    const iv = ivs[k] ?? 31;
    const ev = Math.floor((evs[k] ?? 0) / 4);
    if (k === "hp") {
      // Shedinja's HP is always 1.
      out.hp = base === 1 ? 1 : 2 * base + iv + ev + 110;
    } else {
      let v = 2 * base + iv + ev + 5;
      if (inc === k) v = Math.floor(v * 1.1);
      else if (dec === k) v = Math.floor(v * 0.9);
      out[k] = v;
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Types: the standard 18, plus Stellar (planner-local, display only).
// Stellar is neutral against everything in the standard chart, so it
// always scores 0.0 — it is shown because the original's panels list it.
// ---------------------------------------------------------------------------

export const PANEL_TYPES: string[] = [...allTypes.map((t) => t.name), "stellar"];

export const STELLAR_BADGE = "bg-fuchsia-600 text-white";

/** Effectiveness multiplier of an attacking type against defending types. */
export function effectiveness(attacking: string, defending: string[]): number {
  let mult = 1;
  for (const def of defending) {
    const info = typeByName.get(def);
    if (!info) continue; // unknown type (stellar) is neutral
    if (info.noDamageFrom.includes(attacking)) mult *= 0;
    else if (info.doubleDamageFrom.includes(attacking)) mult *= 2;
    else if (info.halfDamageFrom.includes(attacking)) mult *= 0.5;
  }
  return mult;
}

/** Defensive value of one multiplier: 0x = +2, 0.25x = +1.5, 0.5x = +1,
 *  1x = 0, 2x = -1, 4x = -2. */
function defenseValue(mult: number): number {
  if (mult === 0) return 2;
  if (mult === 0.25) return 1.5;
  if (mult === 0.5) return 1;
  if (mult === 1) return 0;
  if (mult === 2) return -1;
  return -2;
}

/** A member's defensive types: its Tera type when set, else its own types. */
export function defensiveTypes(slot: Slot): string[] {
  if (!slot.pokemon) return [];
  return slot.tera ? [slot.tera] : slot.pokemon.types;
}

export interface DefenseScore {
  type: string;
  score: number;
}

/** Per attacking type, the sum of defense values across filled members. */
export function defenseScores(slots: Slot[]): DefenseScore[] {
  const filled = slots.filter((s) => s.pokemon);
  return PANEL_TYPES.map((type) => ({
    type,
    score: filled.reduce(
      (sum, s) => sum + defenseValue(effectiveness(type, defensiveTypes(s))),
      0
    ),
  }));
}

/**
 * Defensive Rating out of 100: 50 + 15 x (resistances - weaknesses) summed
 * over filled members, clamped to 0-100. A resistance is an attacking type
 * the member takes 0.5x or less from; a weakness is 2x or more. Anchored to
 * the original's observed value: a lone Bulbasaur (3 resists, 4 weaknesses)
 * scores 35/100.
 */
export function defensiveRating(slots: Slot[]): number | null {
  const filled = slots.filter((s) => s.pokemon);
  if (filled.length === 0) return null;
  let total = 0;
  for (const s of filled) {
    const types = defensiveTypes(s);
    let resists = 0;
    let weak = 0;
    for (const atk of PANEL_TYPES) {
      const m = effectiveness(atk, types);
      if (m <= 0.5) resists++;
      else if (m >= 2) weak++;
    }
    total += resists - weak;
  }
  return Math.max(0, Math.min(100, 50 + 15 * total));
}

/** Types the team does not resist (defense score <= 0) — the Warning line. */
export function weakTypes(slots: Slot[]): string[] {
  if (!slots.some((s) => s.pokemon)) return [];
  return defenseScores(slots)
    .filter((d) => d.score <= 0)
    .map((d) => d.type);
}

// ---------------------------------------------------------------------------
// Coverage
// ---------------------------------------------------------------------------

/** Damaging moves a slot has selected (status moves don't hit anything). */
export function slotMoves(slot: Slot): MoveInfo[] {
  return slot.moves
    .map((name) => allMoves.find((m) => m.name === name))
    .filter((m): m is MoveInfo => !!m && m.power != null);
}

export function teamMoves(slots: Slot[]): MoveInfo[] {
  return slots.flatMap((s) => (s.pokemon ? slotMoves(s) : []));
}

/** Best super-effective multiplier the team's moves reach vs one type
 *  (2.0 when covered, 0.0 otherwise — a 1x or resisted best hit is not
 *  coverage). */
export function coverageScores(slots: Slot[]): DefenseScore[] {
  const moves = teamMoves(slots);
  return PANEL_TYPES.map((type) => {
    let best = 0;
    for (const m of moves) best = Math.max(best, effectiveness(m.type, [type]));
    return { type, score: best >= 2 ? best : 0 };
  });
}

/** Unordered dual-type combos: C(19,2) = 171 including Stellar. A combo is
 *  covered when some team move hits it super-effectively. */
export function dualCoverage(slots: Slot[]): {
  covered: number;
  total: number;
  uncovered: [string, string][];
} {
  const moves = teamMoves(slots);
  const pairs: [string, string][] = [];
  for (let i = 0; i < PANEL_TYPES.length; i++) {
    for (let j = i + 1; j < PANEL_TYPES.length; j++) {
      pairs.push([PANEL_TYPES[i], PANEL_TYPES[j]]);
    }
  }
  let covered = 0;
  const uncovered: [string, string][] = [];
  for (const [a, b] of pairs) {
    let best = 0;
    for (const m of moves) best = Math.max(best, effectiveness(m.type, [a, b]));
    if (best >= 2) covered++;
    else uncovered.push([a, b]);
  }
  return { covered, total: pairs.length, uncovered };
}

// ---------------------------------------------------------------------------
// Speed tiers
// ---------------------------------------------------------------------------

export interface SpeedEntry {
  name: string;
  slug: string;
  speed: number;
  sprite: string | null;
}

export function speedTiers(
  slots: Slot[],
  weather: string,
  tailwind: boolean,
  paralysis: boolean,
  trickRoom: boolean
): SpeedEntry[] {
  const entries: SpeedEntry[] = [];
  for (const s of slots) {
    if (!s.pokemon) continue;
    const stats = level100Stats(s.pokemon, s.evs, s.ivs, s.nature);
    let speed = stats.speed;
    const ability = s.ability;
    if (weather === "sun" && ability === "chlorophyll") speed *= 2;
    if (weather === "rain" && ability === "swift-swim") speed *= 2;
    if (weather === "sand" && ability === "sand-rush") speed *= 2;
    if (weather === "snow" && ability === "slush-rush") speed *= 2;
    if (tailwind) speed *= 2;
    if (paralysis) speed = Math.floor(speed / 2);
    entries.push({
      name: s.pokemon.name,
      slug: s.pokemon.slug,
      speed: Math.floor(speed),
      sprite: s.pokemon.sprites.front,
    });
  }
  entries.sort((a, b) => (trickRoom ? a.speed - b.speed : b.speed - a.speed));
  return entries;
}

// ---------------------------------------------------------------------------
// EV optimization: 252/252 spreads for the two best defensive pairings.
// The % is the bulk (HP x Def, or HP x SpD) gained over the current spread.
// ---------------------------------------------------------------------------

export interface EvSuggestion {
  label: string;
  from: string;
  to: string;
  pct: number;
  evs: Record<StatKey, number>;
}

export function evSuggestions(slot: Slot): EvSuggestion[] {
  if (!slot.pokemon) return [];
  const out: EvSuggestion[] = [];
  const pairs: [string, StatKey, StatKey][] = [
    ["HP × Def", "hp", "defense"],
    ["HP × SpD", "hp", "specialDefense"],
  ];
  for (const [label, a, b] of pairs) {
    const cur = level100Stats(slot.pokemon, slot.evs, slot.ivs, slot.nature);
    const curBulkValue = cur.hp * cur[b];
    const nextEvs = { ...slot.evs };
    for (const k of STAT_KEYS) nextEvs[k] = 0;
    nextEvs.hp = 252;
    nextEvs[b] = 252;
    const next = level100Stats(slot.pokemon, nextEvs, slot.ivs, slot.nature);
    const nextBulk = next.hp * next[b];
    const pct = ((nextBulk - curBulkValue) / curBulkValue) * 100;
    if (pct > 0) {
      out.push({
        label,
        from: `${slot.evs.hp}/${slot.evs[b]}`,
        to: "252/252",
        pct,
        evs: nextEvs,
      });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Tera Type optimizer
// ---------------------------------------------------------------------------

export interface TeraSuggestion {
  type: string;
  kind: "defense" | "stab";
  /** Defense: 5 per newly resisted type minus 10 per newly weak type.
   *  STAB: total STAB power boost (sum of power x 0.5) / 100. */
  score: number;
  fixes: string[];
  moves: string[];
}

export function teraSuggestions(slot: Slot, allSlots: Slot[]): TeraSuggestion[] {
  if (!slot.pokemon) return [];
  const out: TeraSuggestion[] = [];
  const currentTypes = defensiveTypes(slot);
  const currentResists = new Set(
    PANEL_TYPES.filter((at) => effectiveness(at, currentTypes) <= 0.5)
  );

  const scored: { type: string; score: number; fixes: string[] }[] = [];
  for (const t of allTypes.map((x) => x.name)) {
    const newlyResisted = PANEL_TYPES.filter(
      (at) =>
        !currentResists.has(at) && effectiveness(at, [t]) <= 0.5
    );
    const newlyWeak = PANEL_TYPES.filter(
      (at) =>
        effectiveness(at, currentTypes) < 2 && effectiveness(at, [t]) >= 2
    );
    scored.push({
      type: t,
      score: 5 * newlyResisted.length - 10 * newlyWeak.length,
      fixes: newlyResisted,
    });
  }
  scored.sort((a, b) => b.score - a.score);
  for (const s of scored.slice(0, 2)) {
    if (s.score <= 0) continue;
    out.push({ type: s.type, kind: "defense", score: s.score, fixes: s.fixes, moves: [] });
  }

  // STAB: the type of the member's strongest STAB moves, with the total
  // STAB power boost. (For Bulbasaur's four Grass moves this is
  // (130+130+130+120) x 0.5 / 100 = 2.55 -> +2.6 STAB, as on the original.)
  const stabMoves = slotMoves(slot).filter((m) =>
    slot.pokemon!.types.includes(m.type)
  );
  if (stabMoves.length > 0) {
    const byType = new Map<string, MoveInfo[]>();
    for (const m of stabMoves) {
      const list = byType.get(m.type) ?? [];
      list.push(m);
      byType.set(m.type, list);
    }
    let bestType = "";
    let bestPower = -1;
    for (const [type, list] of byType) {
      const total = list.reduce((sum, m) => sum + (m.power ?? 0), 0);
      if (total > bestPower) {
        bestPower = total;
        bestType = type;
      }
    }
    const score =
      (byType.get(bestType) ?? []).reduce((sum, m) => sum + (m.power ?? 0) * 0.5, 0) / 100;
    out.push({
      type: bestType,
      kind: "stab",
      score,
      fixes: [],
      moves: (byType.get(bestType) ?? []).map((m) => m.name),
    });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Team checklist
// ---------------------------------------------------------------------------

const HAZARD_MOVES = new Set(["stealth-rock", "spikes", "toxic-spikes", "sticky-web"]);
const RECOVERY_MOVES = new Set([
  "recover", "roost", "slack-off", "moonlight", "morning-sun", "synthesis",
  "shore-up", "wish", "heal-order", "milk-drink", "soft-boiled",
  "jungle-healing", "life-dew", "floral-healing",
]);
const HAZARD_CONTROL_MOVES = new Set([
  "rapid-spin", "defog", "mortal-spin", "tidy-up", "court-change",
]);
const SETUP_MOVES = new Set([
  "swords-dance", "dragon-dance", "calm-mind", "nasty-plot", "bulk-up",
  "quiver-dance", "shell-smash", "agility", "rock-polish", "iron-defense",
  "amnesia", "cosmic-power", "curse", "tail-glow", "belly-drum", "shift-gear",
  "coil", "work-up", "hone-claws", "growth", "meditate", "dragon-cheer",
]);
const WEATHER_MOVES = new Set(["sunny-day", "rain-dance", "sandstorm", "snowscape", "hail"]);
const WEATHER_ABILITIES = new Set(["drought", "drizzle", "sand-stream", "snow-warning"]);
const CHOICE_ITEMS = new Set(["choice-scarf", "choice-band", "choice-specs"]);

export interface ChecklistItem {
  label: string;
  done: boolean;
}

export interface ChecklistGroup {
  title: string;
  items: ChecklistItem[];
}

export function teamChecklist(slots: Slot[]): ChecklistGroup[] {
  const filled = slots.filter((s) => s.pokemon);
  const moveNames = new Set(filled.flatMap((s) => s.moves));
  const allSelectedMoves = filled.flatMap((s) => slotMoves(s));
  const hasMove = (set: Set<string>) => [...moveNames].some((m) => set.has(m));
  const hasStatusMove = allSelectedMoves.some((m) => m.damageClass === "status");
  const hasChoiceItem = filled.some((s) => CHOICE_ITEMS.has(s.item));
  const hasWeather =
    hasMove(WEATHER_MOVES) ||
    filled.some((s) => WEATHER_ABILITIES.has(s.ability));
  const hasRevengeKiller =
    hasChoiceItem && filled.some((s) => s.item === "choice-scarf") ||
    filled.some((s) => s.pokemon!.stats.speed >= 110);

  const hasPhysicalBreaker = filled.some((s) => {
    if (!s.pokemon || s.pokemon.stats.attack < 120) return false;
    return slotMoves(s).some(
      (m) => m.damageClass === "physical" && (m.power ?? 0) >= 90
    );
  });
  const hasSpecialBreaker = filled.some((s) => {
    if (!s.pokemon || s.pokemon.stats.specialAttack < 120) return false;
    return slotMoves(s).some(
      (m) => m.damageClass === "special" && (m.power ?? 0) >= 90
    );
  });
  const hasMixedBreaker = filled.some((s) => {
    if (!s.pokemon) return false;
    if (s.pokemon.stats.attack < 100 || s.pokemon.stats.specialAttack < 100)
      return false;
    const moves = slotMoves(s);
    const phys = moves.some((m) => m.damageClass === "physical" && (m.power ?? 0) >= 80);
    const spec = moves.some((m) => m.damageClass === "special" && (m.power ?? 0) >= 80);
    return phys && spec;
  });

  const wall = (stat: StatKey) =>
    filled.some((s) => {
      if (!s.pokemon) return false;
      const st = level100Stats(s.pokemon, s.evs, s.ivs, s.nature);
      return st.hp >= 240 && st[stat] >= 240;
    });

  return [
    {
      title: "General Coverage",
      items: [
        { label: "Entry Hazard", done: hasMove(HAZARD_MOVES) },
        { label: "Recovery", done: hasMove(RECOVERY_MOVES) },
        { label: "Hazard Control", done: hasMove(HAZARD_CONTROL_MOVES) },
      ],
    },
    {
      title: "Strategic",
      items: [
        { label: "Status", done: hasStatusMove },
        { label: "Setup", done: hasMove(SETUP_MOVES) },
        { label: "Choice", done: hasChoiceItem },
        { label: "Revenge Killer", done: hasRevengeKiller },
        { label: "Weather", done: hasWeather },
      ],
    },
    {
      title: "Wall Breaking",
      items: [
        { label: "Physical Wallbreaker", done: hasPhysicalBreaker },
        { label: "Special Wallbreaker", done: hasSpecialBreaker },
        { label: "Mixed Wallbreaker", done: hasMixedBreaker },
      ],
    },
    {
      title: "Damage Mitigation",
      items: [
        { label: "Physical Wall", done: wall("defense") },
        { label: "Special Wall", done: wall("specialDefense") },
      ],
    },
  ];
}
