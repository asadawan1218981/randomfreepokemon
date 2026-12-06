import type { PokemonStats } from "@/lib/pokemon-types";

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
  attack: "Attack",
  defense: "Defense",
  specialAttack: "Sp. Atk",
  specialDefense: "Sp. Def",
  speed: "Speed",
};

/** Short column headers used by the stats table (Lv. | HP | Atk | Def | SAt | SDf | Spd). */
export const STAT_SHORT: Record<StatKey, string> = {
  hp: "HP",
  attack: "Atk",
  defense: "Def",
  specialAttack: "SAt",
  specialDefense: "SDf",
  speed: "Spd",
};

export interface GenerationOption {
  value: number;
  label: string;
}

/**
 * The calculator covers Gen 3 onward: the stat formula is the same from
 * Ruby/Sapphire to Scarlet/Violet. Gen 1–2 used a different system (DVs,
 * 0–15), so they are not offered.
 */
export const GENERATIONS: GenerationOption[] = [
  { value: 3, label: "Gen. 3 (RSE / FRLG)" },
  { value: 4, label: "Gen. 4 (DPPt / HGSS)" },
  { value: 5, label: "Gen. 5 (BW / B2W2)" },
  { value: 6, label: "Gen. 6 (XY / ORAS)" },
  { value: 7, label: "Gen. 7 (SM / USUM)" },
  { value: 8, label: "Gen. 8 (SwSh / BDSP / LA)" },
  { value: 9, label: "Gen. 9 (SV)" },
];

export interface Characteristic {
  stat: StatKey;
  /** The highest IV mod 5 that shows this characteristic. */
  remainder: number;
  text: string;
}

/**
 * The 30 in-game Characteristics. The summary screen shows the one for the
 * stat with the highest IV (ties break in the order HP, Attack, Defense,
 * Speed, Special Attack, Special Defense); the text tells you that IV mod 5.
 */
export const CHARACTERISTICS: Characteristic[] = [
  { stat: "hp", remainder: 0, text: "Loves to eat" },
  { stat: "hp", remainder: 1, text: "Takes plenty of siestas" },
  { stat: "hp", remainder: 2, text: "Nods off a lot" },
  { stat: "hp", remainder: 3, text: "Scatters things often" },
  { stat: "hp", remainder: 4, text: "Likes to relax" },
  { stat: "attack", remainder: 0, text: "Proud of its power" },
  { stat: "attack", remainder: 1, text: "Likes to thrash about" },
  { stat: "attack", remainder: 2, text: "A little quick tempered" },
  { stat: "attack", remainder: 3, text: "Likes to fight" },
  { stat: "attack", remainder: 4, text: "Quick tempered" },
  { stat: "defense", remainder: 0, text: "Sturdy body" },
  { stat: "defense", remainder: 1, text: "Capable of taking hits" },
  { stat: "defense", remainder: 2, text: "Highly persistent" },
  { stat: "defense", remainder: 3, text: "Good endurance" },
  { stat: "defense", remainder: 4, text: "Good perseverance" },
  { stat: "specialAttack", remainder: 0, text: "Highly curious" },
  { stat: "specialAttack", remainder: 1, text: "Mischievous" },
  { stat: "specialAttack", remainder: 2, text: "Thoroughly cunning" },
  { stat: "specialAttack", remainder: 3, text: "Often lost in thought" },
  { stat: "specialAttack", remainder: 4, text: "Very finicky" },
  { stat: "specialDefense", remainder: 0, text: "Strong willed" },
  { stat: "specialDefense", remainder: 1, text: "Somewhat vain" },
  { stat: "specialDefense", remainder: 2, text: "Strongly defiant" },
  { stat: "specialDefense", remainder: 3, text: "Hates to lose" },
  { stat: "specialDefense", remainder: 4, text: "Somewhat stubborn" },
  { stat: "speed", remainder: 0, text: "Likes to run" },
  { stat: "speed", remainder: 1, text: "Alert to sounds" },
  { stat: "speed", remainder: 2, text: "Impetuous and silly" },
  { stat: "speed", remainder: 3, text: "Somewhat of a clown" },
  { stat: "speed", remainder: 4, text: "Quick to flee" },
];

/** In-game tie-break order when two stats share the highest IV. */
export const TIE_BREAK_ORDER: StatKey[] = [
  "hp",
  "attack",
  "defense",
  "speed",
  "specialAttack",
  "specialDefense",
];

export const ALL_IVS: number[] = Array.from({ length: 32 }, (_, i) => i);

/**
 * Standard stat formula (Gen 3+). HP: floor((2B + IV + floor(EV/4)) * L/100)
 * + L + 10. Other stats: floor((floor((2B + IV + floor(EV/4)) * L/100) + 5)
 * * nature), where nature is 1.1, 0.9 or 1.0.
 */
export function calcStat(
  base: number,
  iv: number,
  ev: number,
  level: number,
  stat: StatKey,
  mult: number
): number {
  const inner = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100);
  if (stat === "hp") return inner + level + 10;
  return Math.floor((inner + 5) * mult);
}

/** All IVs (0–31) that produce the observed stat, trying each multiplier. */
export function ivsForObserved(
  base: number,
  observed: number,
  ev: number,
  level: number,
  stat: StatKey,
  mults: number[]
): number[] {
  const out: number[] = [];
  for (let iv = 0; iv <= 31; iv++) {
    if (mults.some((m) => calcStat(base, iv, ev, level, stat, m) === observed)) {
      out.push(iv);
    }
  }
  return out;
}

export function intersectSets(a: number[], b: number[]): number[] {
  const setB = new Set(b);
  return a.filter((iv) => setB.has(iv));
}

/**
 * Nature multipliers to try per stat. When the Nature is known, each stat
 * has exactly one multiplier. When it is ignored, non-HP stats are tried
 * with all three (0.9, 1.0, 1.1) so the ranges stay honest — wider, not
 * wrong. HP is never affected by Nature.
 */
export function multipliersForNature(
  nature: { increasedStat: string | null; decreasedStat: string | null } | null
): Record<StatKey, number[]> {
  const out = {} as Record<StatKey, number[]>;
  for (const key of STAT_KEYS) {
    if (key === "hp") {
      out[key] = [1];
      continue;
    }
    if (!nature) {
      out[key] = [0.9, 1, 1.1];
      continue;
    }
    const kebab =
      key === "specialAttack"
        ? "special-attack"
        : key === "specialDefense"
          ? "special-defense"
          : key;
    if (nature.increasedStat === kebab) out[key] = [1.1];
    else if (nature.decreasedStat === kebab) out[key] = [0.9];
    else out[key] = [1];
  }
  return out;
}

function applyCharacteristicOnce(
  sets: Record<StatKey, number[]>,
  char: Characteristic
): Record<StatKey, number[]> {
  const rank = (s: StatKey) => TIE_BREAK_ORDER.indexOf(s);
  const s = char.stat;
  const others = STAT_KEYS.filter((k) => k !== s);
  // The characteristic stat: its IV must end in the right remainder, and it
  // must be able to be the highest IV (ties go to the earlier stat).
  const filteredS = sets[s].filter(
    (iv) =>
      iv % 5 === char.remainder &&
      others.every((t) =>
        sets[t].some((ivT) => ivT < iv || (ivT === iv && rank(s) < rank(t)))
      )
  );
  const next: Record<StatKey, number[]> = { ...sets, [s]: filteredS };
  // Every other stat must be able to sit at or below the characteristic
  // stat (again with the tie-break rule).
  for (const t of others) {
    next[t] = sets[t].filter((ivT) =>
      filteredS.some((ivS) => ivT < ivS || (ivT === ivS && rank(s) < rank(t)))
    );
  }
  return next;
}

/** Apply a Characteristic, iterating to a fixed point (sets only shrink). */
export function applyCharacteristic(
  sets: Record<StatKey, number[]>,
  char: Characteristic
): Record<StatKey, number[]> {
  let cur = sets;
  for (let i = 0; i < 6; i++) {
    const next = applyCharacteristicOnce(cur, char);
    const same = STAT_KEYS.every(
      (k) =>
        next[k].length === cur[k].length &&
        next[k].every((v, j) => v === cur[k][j])
    );
    cur = next;
    if (same) break;
  }
  return cur;
}

export interface StatObservation {
  level: number;
  value: number;
}

export interface IvCalcInput {
  baseStats: PokemonStats;
  isShedinja: boolean;
  natureMults: Record<StatKey, number[]>;
  evs: Record<StatKey, number>;
  observations: Record<StatKey, StatObservation[]>;
  characteristic: Characteristic | null;
}

export interface StatResult {
  key: StatKey;
  base: number;
  /** Candidate IVs, or null when no stat was entered for this stat. */
  ivs: number[] | null;
  /** No IV 0–31 can produce the entered stat(s). */
  impossible: boolean;
  /** Shedinja always has 1 HP, so its HP IV can't be read from its HP stat. */
  fixedHp: boolean;
  /** True when the range comes only from the Characteristic, not from a stat. */
  fromCharacteristicOnly: boolean;
  observed: StatObservation[];
}

export interface IvCalcOutput {
  results: StatResult[];
  /** The Characteristic contradicts the entered stats, so it was ignored. */
  characteristicConflict: boolean;
}

export function computeIvRanges(input: IvCalcInput): IvCalcOutput {
  const raw: Record<StatKey, number[] | null> = {
    hp: null,
    attack: null,
    defense: null,
    specialAttack: null,
    specialDefense: null,
    speed: null,
  };
  let anyImpossible = false;

  for (const key of STAT_KEYS) {
    const obs = input.observations[key];
    if (key === "hp" && input.isShedinja) {
      // Shedinja's HP is always 1, whatever its IVs.
      raw[key] = obs.some((o) => o.value !== 1) ? [] : null;
      if (raw[key]?.length === 0) anyImpossible = true;
      continue;
    }
    if (obs.length === 0) {
      raw[key] = null;
      continue;
    }
    let set = ALL_IVS;
    for (const o of obs) {
      set = intersectSets(
        set,
        ivsForObserved(
          input.baseStats[key],
          o.value,
          input.evs[key],
          o.level,
          key,
          input.natureMults[key]
        )
      );
    }
    raw[key] = set;
    if (set.length === 0) anyImpossible = true;
  }

  let characteristicConflict = false;
  let finalSets: Record<StatKey, number[] | null> = raw;

  // A Characteristic can only narrow results that are consistent. If the
  // entered stats already contradict each other, or the Characteristic
  // contradicts them, the Characteristic is set aside and the raw ranges
  // are shown with a warning instead of inventing an empty answer.
  if (input.characteristic && !anyImpossible) {
    const full: Record<StatKey, number[]> = {
      hp: raw.hp ?? ALL_IVS,
      attack: raw.attack ?? ALL_IVS,
      defense: raw.defense ?? ALL_IVS,
      specialAttack: raw.specialAttack ?? ALL_IVS,
      specialDefense: raw.specialDefense ?? ALL_IVS,
      speed: raw.speed ?? ALL_IVS,
    };
    const filtered = applyCharacteristic(full, input.characteristic);
    if (STAT_KEYS.some((k) => filtered[k].length === 0)) {
      characteristicConflict = true;
    } else {
      finalSets = filtered;
    }
  }

  const results: StatResult[] = STAT_KEYS.map((key) => {
    const fixedHp = key === "hp" && input.isShedinja && raw[key]?.length !== 0;
    return {
      key,
      base: input.baseStats[key],
      ivs: fixedHp ? null : finalSets[key],
      impossible: raw[key]?.length === 0,
      fixedHp,
      fromCharacteristicOnly:
        raw[key] === null && finalSets[key] !== null && !fixedHp,
      observed: input.observations[key],
    };
  });

  return { results, characteristicConflict };
}

/** How tight a result is: 1 IV exact, 2 nearly exact, 3–8 partly narrowed, 9+ still wide. */
export type IvBand = "exact" | "narrow" | "wide" | "very-wide" | "none";

export function bandFor(ivs: number[] | null): IvBand {
  if (ivs === null) return "none";
  if (ivs.length === 1) return "exact";
  if (ivs.length === 2) return "narrow";
  if (ivs.length <= 8) return "wide";
  return "very-wide";
}

/** "IV 31", "IV 28–31", or "IV 0, 5, 10, 15, 20, 25, 30" for stepped sets. */
export function formatIvSet(ivs: number[]): string {
  if (ivs.length === 0) return "No match";
  if (ivs.length === 1) return `IV ${ivs[0]}`;
  const contiguous = ivs.every((v, i) => i === 0 || v === ivs[i - 1] + 1);
  if (contiguous) return `IV ${ivs[0]}–${ivs[ivs.length - 1]}`;
  return `IV ${ivs.join(", ")}`;
}
