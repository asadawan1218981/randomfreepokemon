// Shared logic for the Favorite Picker tool: the Ultimate Chart boxes
// (18 types x 9 generations = 162, plus 6 fun boxes), tournament
// categories, localStorage keys, and the chart-as-PNG export.
// All copy on the page itself is original wording for this site.

import { allPokemonIndex } from "@/lib/data";
import { TYPE_ORDER } from "@/lib/type-chart";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { prettyName } from "@/lib/format";

export const CHART_STORAGE_KEY = "rpp-favorite-chart";
export const TOURNAMENT_STORAGE_KEY = "rpp-favorite-tournament";

export const TOTAL_BOXES = 168; // 162 type x generation + 6 fun boxes

// ---------------------------------------------------------------------------
// Boxes
// ---------------------------------------------------------------------------

export type FunKind =
  | "starter"
  | "legendary"
  | "mythical"
  | "mega"
  | "gigantamax"
  | "baby";

export type BoxDef =
  | {
      kind: "type-gen";
      id: string;
      type: string;
      generation: number;
    }
  | { kind: "fun"; id: string; fun: FunKind };

export const FUN_BOXES: { kind: "fun"; id: string; fun: FunKind; label: string }[] = [
  { kind: "fun", id: "fun-starter", fun: "starter", label: "Starter" },
  { kind: "fun", id: "fun-legendary", fun: "legendary", label: "Legendary" },
  { kind: "fun", id: "fun-mythical", fun: "mythical", label: "Mythical" },
  { kind: "fun", id: "fun-mega", fun: "mega", label: "Mega" },
  { kind: "fun", id: "fun-gigantamax", fun: "gigantamax", label: "Gigantamax" },
  { kind: "fun", id: "fun-baby", fun: "baby", label: "Baby" },
];

export const TYPE_GEN_BOXES: BoxDef[] = TYPE_ORDER.flatMap((type) =>
  [1, 2, 3, 4, 5, 6, 7, 8, 9].map((generation) => ({
    kind: "type-gen" as const,
    id: `${type}-gen-${generation}`,
    type: type as string,
    generation,
  }))
);

export const CHART_BOXES: BoxDef[] = [
  ...TYPE_GEN_BOXES,
  ...FUN_BOXES.map((b) => ({ kind: "fun" as const, id: b.id, fun: b.fun })),
];

export function boxLabel(box: BoxDef): string {
  if (box.kind === "fun") {
    return FUN_BOXES.find((b) => b.id === box.id)?.label ?? "Favorite";
  }
  return `${box.type[0].toUpperCase()}${box.type.slice(1)} · Gen ${box.generation}`;
}

// ---------------------------------------------------------------------------
// Eligibility
// ---------------------------------------------------------------------------

/** The 27 starter Pokémon, one trio per generation. */
export const STARTER_SLUGS = [
  "bulbasaur", "charmander", "squirtle",
  "chikorita", "cyndaquil", "totodile",
  "treecko", "torchic", "mudkip",
  "turtwig", "chimchar", "piplup",
  "snivy", "tepig", "oshawott",
  "chespin", "fennekin", "froakie",
  "rowlet", "litten", "popplio",
  "grookey", "scorbunny", "sobble",
  "sprigatito", "fuecoco", "quaxly",
];

const bySlug = new Map(allPokemonIndex.map((p) => [p.slug, p]));
const defaults = allPokemonIndex.filter((p) => p.isDefault);

export function getEntry(slug: string): PokemonEntry | undefined {
  return bySlug.get(slug);
}

/**
 * Every Pokémon that fits a chart box. A dual-type Pokémon fits both of
 * its type boxes (picked separately per box), and forms are left out of
 * the 162 boxes — only default forms count there.
 */
export function eligibleForBox(box: BoxDef): PokemonEntry[] {
  if (box.kind === "type-gen") {
    return defaults.filter(
      (p) => p.generation === box.generation && p.types.includes(box.type)
    );
  }
  switch (box.fun) {
    case "starter":
      return STARTER_SLUGS.map((s) => bySlug.get(s)).filter(
        (p): p is PokemonEntry => !!p
      );
    case "legendary":
      return defaults.filter((p) => p.isLegendary);
    case "mythical":
      return defaults.filter((p) => p.isMythical);
    case "mega":
      return allPokemonIndex.filter((p) => p.isMega);
    case "gigantamax":
      return allPokemonIndex.filter((p) => p.isGigantamax);
    case "baby":
      return defaults.filter((p) => p.isBaby);
  }
}

export function randomEligible(box: BoxDef): PokemonEntry | null {
  const pool = eligibleForBox(box);
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Not every box can be filled: Dark-type Pokémon did not exist in
 * Generation 1 (the type was introduced in Gen 2), so Dark · Gen 1 has
 * no eligible Pokémon. Everything else is fillable.
 */
export function isBoxFillable(box: BoxDef): boolean {
  return eligibleForBox(box).length > 0;
}

export const FILLABLE_BOXES = CHART_BOXES.filter(isBoxFillable).length; // 167

export function boxUnfillableReason(box: BoxDef): string | null {
  if (isBoxFillable(box)) return null;
  if (box.kind === "type-gen") {
    const type = `${box.type[0].toUpperCase()}${box.type.slice(1)}`;
    return `No ${type}-type Pokémon exist in Generation ${box.generation}.`;
  }
  return "No Pokémon fit this box.";
}

// ---------------------------------------------------------------------------
// Tournament categories
// ---------------------------------------------------------------------------

export interface TournamentCategory {
  id: string;
  label: string;
  group: "All" | "Special" | "Type" | "Generation" | "Regional Pokédex";
  pool: PokemonEntry[];
}

const REGIONS = [
  "Kanto",
  "Johto",
  "Hoenn",
  "Sinnoh",
  "Unova",
  "Kalos",
  "Alola",
  "Galar",
  "Paldea",
];

export function tournamentCategories(): TournamentCategory[] {
  const starters = STARTER_SLUGS.map((s) => bySlug.get(s)).filter(
    (p): p is PokemonEntry => !!p
  );
  return [
    { id: "all", label: "All Pokémon", group: "All", pool: defaults },
    { id: "starters", label: "Starters", group: "Special", pool: starters },
    {
      id: "legendary",
      label: "Legendary",
      group: "Special",
      pool: defaults.filter((p) => p.isLegendary),
    },
    {
      id: "mythical",
      label: "Mythical",
      group: "Special",
      pool: defaults.filter((p) => p.isMythical),
    },
    ...TYPE_ORDER.map((type) => ({
      id: `type-${type}`,
      label: `${type[0].toUpperCase()}${type.slice(1)} type`,
      group: "Type" as const,
      pool: defaults.filter((p) => p.types.includes(type as string)),
    })),
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gen) => ({
      id: `gen-${gen}`,
      label: `Generation ${gen}`,
      group: "Generation" as const,
      pool: defaults.filter((p) => p.generation === gen),
    })),
    ...REGIONS.map((region) => ({
      id: `region-${region.toLowerCase()}`,
      label: `${region} Pokédex`,
      group: "Regional Pokédex" as const,
      pool: defaults.filter((p) => p.region === region),
    })),
  ];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Standard type colours (hex), used by the chart preview and PNG export. */
export const TYPE_HEX: Record<string, string> = {
  normal: "#A8A77A",
  fire: "#EE8130",
  water: "#6390F0",
  electric: "#F7D02C",
  grass: "#7AC74C",
  ice: "#96D9D6",
  fighting: "#C22E28",
  poison: "#A33EA1",
  ground: "#E2BF65",
  flying: "#A98FF3",
  psychic: "#F95587",
  bug: "#A6B91A",
  rock: "#B6A136",
  ghost: "#735797",
  dragon: "#6F35FC",
  dark: "#705746",
  steel: "#B7B7CE",
  fairy: "#D685AD",
};

export function typeHex(type: string): string {
  return TYPE_HEX[type.toLowerCase()] ?? "#94A3B8";
}

// ---------------------------------------------------------------------------
// Chart as one picture (PNG export, drawn on a canvas — a real download,
// not a screenshot instruction)
// ---------------------------------------------------------------------------

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // sprite host sends Access-Control-Allow-Origin: *
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Draws the whole Ultimate Chart (162 type x generation boxes + 6 fun
 * boxes) onto a canvas and downloads it as ultimate-chart.png.
 * Returns how many boxes had a Pokémon drawn. Sprites that fail to load
 * fall back to a coloured tile with the Pokémon's initial, so the export
 * still completes.
 */
export async function exportChartPng(
  chart: Record<string, string>
): Promise<number> {
  const CELL = 68;
  const LABEL_W = 118;
  const HEADER_H = 34;
  const TITLE_H = 84;
  const GAP = 26;
  const FUN_LABEL_H = 26;
  const PAD = 24;
  const COLS = 9;
  const ROWS = TYPE_ORDER.length;

  const gridW = LABEL_W + COLS * CELL;
  const width = PAD * 2 + gridW;
  const gridH = HEADER_H + ROWS * CELL;
  const funH = FUN_LABEL_H + CELL;
  const height = PAD * 2 + TITLE_H + gridH + GAP + funH;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot draw pictures (no canvas support).");

  // Background + title
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 30px system-ui, sans-serif";
  ctx.fillText("The Ultimate Chart", PAD, PAD + 34);
  ctx.fillStyle = "#64748b";
  ctx.font = "15px system-ui, sans-serif";
  const filled = CHART_BOXES.filter((b) => chart[b.id]).length;
  ctx.fillText(
    `My favorite Pokémon of every type, in every generation — ${filled} of ${FILLABLE_BOXES} fillable boxes`,
    PAD,
    PAD + 60
  );

  const gridTop = PAD + TITLE_H;

  // Generation header
  ctx.fillStyle = "#334155";
  ctx.font = "bold 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  for (let g = 0; g < COLS; g++) {
    ctx.fillText(`Gen ${g + 1}`, PAD + LABEL_W + g * CELL + CELL / 2, gridTop + 22);
  }

  // Load every picked sprite first (in parallel).
  const slugs = [...new Set(Object.values(chart))];
  const images = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    slugs.map(async (slug) => {
      const entry = bySlug.get(slug);
      images.set(
        slug,
        entry?.sprites.official ? await loadImage(entry.sprites.official) : null
      );
    })
  );

  const drawCell = (
    x: number,
    y: number,
    w: number,
    h: number,
    hex: string,
    slug: string | undefined
  ) => {
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = hex;
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = hex;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    if (!slug) return;
    const entry = bySlug.get(slug);
    const img = images.get(slug);
    if (entry && img) {
      const size = Math.min(w, h) - 10;
      ctx.drawImage(img, x + (w - size) / 2, y + (h - size) / 2, size, size);
    } else if (entry) {
      ctx.fillStyle = hex;
      ctx.font = "bold 26px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(prettyName(entry.name)[0], x + w / 2, y + h / 2 + 9);
    }
  };

  // Type rows
  ctx.textAlign = "left";
  TYPE_ORDER.forEach((type, r) => {
    const y = gridTop + HEADER_H + r * CELL;
    const hex = typeHex(type as string);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.fillText(
      `${(type as string)[0].toUpperCase()}${(type as string).slice(1)}`,
      PAD + 4,
      y + CELL / 2 + 5
    );
    for (let g = 0; g < COLS; g++) {
      const box = TYPE_GEN_BOXES[r * COLS + g];
      drawCell(
        PAD + LABEL_W + g * CELL + 2,
        y + 2,
        CELL - 4,
        CELL - 4,
        hex,
        chart[box.id]
      );
    }
  });

  // Fun boxes row
  const funTop = gridTop + gridH + GAP;
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 15px system-ui, sans-serif";
  ctx.fillText("Fun favorites", PAD, funTop + 16);
  const funW = gridW / FUN_BOXES.length;
  FUN_BOXES.forEach((fun, i) => {
    const x = PAD + i * funW;
    const y = funTop + FUN_LABEL_H;
    ctx.fillStyle = "#334155";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(fun.label, x + funW / 2, y - 6);
    drawCell(x + 3, y, funW - 6, CELL, "#2563eb", chart[fun.id]);
  });

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png")
  );
  if (!blob) {
    throw new Error("The picture could not be created in this browser — please try again.");
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ultimate-chart.png";
  a.click();
  URL.revokeObjectURL(url);
  return filled;
}
