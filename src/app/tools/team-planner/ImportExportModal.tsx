"use client";

import { useEffect, useState } from "react";
import {
  allAbilities,
  allItems,
  allMoves,
  allNatures,
  allPokemonIndex,
} from "@/lib/data";
import { prettyName } from "@/lib/format";
import {
  EV_ABBR,
  PANEL_TYPES,
  STAT_KEYS,
  emptySlot,
  type Slot,
  type StatKey,
} from "./analysis";

const ABBR_TO_STAT: Record<string, StatKey> = {
  hp: "hp",
  atk: "attack",
  def: "defense",
  spa: "specialAttack",
  spd: "specialDefense",
  spe: "speed",
  attack: "attack",
  defense: "defense",
  "special-attack": "specialAttack",
  "special-defense": "specialDefense",
  speed: "speed",
};

/** Lowercase + strip punctuation so "Mr. Mime", "Farfetch'd", "Nidoran♀",
 *  "Ho-Oh" and "Type: Null" all match their slugs. */
function normalizeName(s: string): string {
  return s
    .toLowerCase()
    .replace(/♀/g, "-f")
    .replace(/♂/g, "-m")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const POKEMON_BY_NORMALIZED = new Map(
  allPokemonIndex.map((p) => [normalizeName(prettyName(p.name)), p])
);
const POKEMON_BY_SLUG = new Map(allPokemonIndex.map((p) => [p.slug, p]));
const MOVE_BY_NORMALIZED = new Map(
  allMoves.map((m) => [normalizeName(prettyName(m.name)), m])
);
const ITEM_BY_NORMALIZED = new Map(
  allItems.map((it) => [normalizeName(prettyName(it.name)), it])
);
const NATURE_BY_NORMALIZED = new Map(
  allNatures.map((n) => [normalizeName(n.name), n])
);

export function findPokemon(text: string) {
  return (
    POKEMON_BY_NORMALIZED.get(normalizeName(text)) ??
    POKEMON_BY_SLUG.get(normalizeName(text)) ??
    null
  );
}

export function toShowdown(slots: Slot[]): string {
  const blocks: string[] = [];
  for (const s of slots) {
    if (!s.pokemon) continue;
    const lines: string[] = [];
    const name = prettyName(s.pokemon.name);
    lines.push(s.item ? `${name} @ ${prettyName(s.item)}` : name);
    if (s.ability) lines.push(`Ability: ${prettyName(s.ability)}`);
    lines.push("Level: 100");
    if (s.shiny) lines.push("Shiny: Yes");
    const evParts = STAT_KEYS.filter((k) => (s.evs[k] ?? 0) > 0).map(
      (k) => `${s.evs[k]} ${EV_ABBR[k]}`
    );
    if (evParts.length > 0) lines.push(`EVs: ${evParts.join(" / ")}`);
    const ivParts = STAT_KEYS.filter((k) => (s.ivs[k] ?? 31) !== 31).map(
      (k) => `${s.ivs[k]} ${EV_ABBR[k]}`
    );
    if (ivParts.length > 0) lines.push(`IVs: ${ivParts.join(" / ")}`);
    if (s.nature) lines.push(`${prettyName(s.nature)} Nature`);
    if (s.tera) lines.push(`Tera Type: ${prettyName(s.tera)}`);
    for (const m of s.moves.filter(Boolean)) {
      lines.push(`- ${prettyName(m)}`);
    }
    blocks.push(lines.join("\n"));
  }
  return blocks.join("\n\n");
}

function parseStatSpread(text: string, target: Record<StatKey, number>) {
  for (const part of text.split("/")) {
    const m = part.trim().match(/^(\d+)\s+(.+)$/);
    if (!m) continue;
    const key = ABBR_TO_STAT[normalizeName(m[2])];
    if (!key) continue;
    target[key] = Math.max(0, Math.min(252, parseInt(m[1], 10)));
  }
}

export function parseShowdown(text: string): Slot[] {
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  if (blocks.length === 0) throw new Error("Nothing to import — the text is empty.");
  if (blocks.length > 6) {
    throw new Error("Showdown teams have at most 6 Pokémon.");
  }
  const slots = Array.from({ length: 6 }, () => emptySlot());
  blocks.forEach((block, i) => {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    let first = lines[0];
    let item = "";
    const atIdx = first.lastIndexOf(" @ ");
    if (atIdx >= 0) {
      item = first.slice(atIdx + 3).trim();
      first = first.slice(0, atIdx).trim();
    }
    let species = first;
    const paren = first.match(/\(([^)]+)\)\s*$/);
    if (paren) species = paren[1];
    const entry = findPokemon(species);
    if (!entry) throw new Error(`Unknown Pokémon: "${species}".`);

    const slot = emptySlot();
    slot.pokemon = entry;
    if (item) {
      const found = ITEM_BY_NORMALIZED.get(normalizeName(item));
      if (found) slot.item = found.name;
    }
    for (const line of lines.slice(1)) {
      if (line.startsWith("Ability:")) {
        const name = line.slice("Ability:".length).trim();
        const ability = entry.abilities.find(
          (a) => normalizeName(prettyName(a.name)) === normalizeName(name)
        );
        slot.ability = ability
          ? ability.name
          : allAbilities.includes(normalizeName(name))
            ? normalizeName(name)
            : "";
      } else if (/^.+ Nature$/.test(line)) {
        const nature = NATURE_BY_NORMALIZED.get(
          normalizeName(line.replace(/ Nature$/, ""))
        );
        if (nature) slot.nature = nature.name;
      } else if (line.startsWith("EVs:")) {
        parseStatSpread(line.slice("EVs:".length), slot.evs);
      } else if (line.startsWith("IVs:")) {
        parseStatSpread(line.slice("IVs:".length), slot.ivs);
      } else if (line.startsWith("Tera Type:")) {
        const tera = line.slice("Tera Type:".length).trim().toLowerCase();
        if (PANEL_TYPES.includes(tera)) slot.tera = tera;
      } else if (line.toLowerCase() === "shiny: yes") {
        slot.shiny = true;
      } else if (line.startsWith("- ")) {
        const move = MOVE_BY_NORMALIZED.get(normalizeName(line.slice(2)));
        if (move && slot.moves.length < 4) slot.moves.push(move.name);
      }
      // "Level:" and anything else is ignored.
    }
    while (slot.moves.length < 4) slot.moves.push("");
    slots[i] = slot;
  });
  return slots;
}

export function toJson(slots: Slot[], format: string): string {
  return JSON.stringify(
    {
      format,
      team: slots
        .filter((s) => s.pokemon)
        .map((s) => ({
          slug: s.pokemon!.slug,
          ability: s.ability,
          item: s.item,
          moves: s.moves.filter(Boolean),
          evs: s.evs,
          ivs: s.ivs,
          nature: s.nature,
          tera: s.tera,
          shiny: s.shiny,
          backView: s.backView,
        })),
    },
    null,
    2
  );
}

export function parseJson(text: string): Slot[] {
  const parsed = JSON.parse(text) as {
    team?: Array<{
      slug: string;
      ability?: string;
      item?: string;
      moves?: string[];
      evs?: Partial<Record<StatKey, number>>;
      ivs?: Partial<Record<StatKey, number>>;
      nature?: string;
      tera?: string | null;
      shiny?: boolean;
      backView?: boolean;
    }>;
  };
  if (!parsed || !Array.isArray(parsed.team)) {
    throw new Error("JSON must have a \"team\" array.");
  }
  const slots = Array.from({ length: 6 }, () => emptySlot());
  parsed.team.slice(0, 6).forEach((member, i) => {
    const entry = POKEMON_BY_SLUG.get(member.slug);
    if (!entry) throw new Error(`Unknown Pokémon slug: "${member.slug}".`);
    const slot = emptySlot();
    slot.pokemon = entry;
    if (member.ability) slot.ability = member.ability;
    if (member.item) slot.item = member.item;
    if (Array.isArray(member.moves)) {
      slot.moves = member.moves
        .filter((m) => allMoves.some((x) => x.name === m))
        .slice(0, 4);
    }
    if (member.evs) {
      for (const k of STAT_KEYS) {
        if (typeof member.evs[k] === "number") slot.evs[k] = member.evs[k];
      }
    }
    if (member.ivs) {
      for (const k of STAT_KEYS) {
        if (typeof member.ivs[k] === "number") slot.ivs[k] = member.ivs[k];
      }
    }
    if (member.nature) slot.nature = member.nature;
    if (member.tera && PANEL_TYPES.includes(member.tera.toLowerCase())) {
      slot.tera = member.tera.toLowerCase();
    }
    if (typeof member.shiny === "boolean") slot.shiny = member.shiny;
    if (typeof member.backView === "boolean") slot.backView = member.backView;
    while (slot.moves.length < 4) slot.moves.push("");
    slots[i] = slot;
  });
  return slots;
}

export default function ImportExportModal({
  slots,
  format,
  onImport,
  onClose,
}: {
  slots: Slot[];
  format: string;
  onImport: (slots: Slot[]) => void;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"showdown" | "json">("showdown");
  const [text, setText] = useState(() => toShowdown(slots));
  const [status, setStatus] = useState("");

  useEffect(() => {
    setText(mode === "showdown" ? toShowdown(slots) : toJson(slots, format));
    setStatus("");
    // Refresh the export whenever the modal's format tab changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  async function copyText() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied to clipboard.");
    } catch {
      setStatus("Could not copy — select the text and copy it manually.");
    }
  }

  function download() {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = mode === "showdown" ? "team.txt" : "team.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Download started.");
  }

  function doImport() {
    try {
      const trimmed = text.trim();
      if (!trimmed) {
        setStatus("Nothing to import — paste a team first.");
        return;
      }
      const imported =
        trimmed.startsWith("{") || mode === "json"
          ? parseJson(trimmed)
          : parseShowdown(trimmed);
      onImport(imported);
      setStatus(
        `Imported ${imported.filter((s) => s.pokemon).length} Pokémon.`
      );
    } catch (err) {
      setStatus(
        `Import failed: ${err instanceof Error ? err.message : "invalid team."}`
      );
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Import or export team"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Import / Export Team
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md px-2 py-1 text-xl leading-none text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            ×
          </button>
        </div>

        <div className="mt-3 flex gap-2" role="tablist" aria-label="Export format">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "showdown"}
            onClick={() => setMode("showdown")}
            className={`rounded-full px-3 py-1.5 text-sm font-bold ${
              mode === "showdown"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            Pokémon Showdown
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "json"}
            onClick={() => setMode("json")}
            className={`rounded-full px-3 py-1.5 text-sm font-bold ${
              mode === "json"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
            }`}
          >
            JSON
          </button>
        </div>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={14}
          aria-label="Team text"
          placeholder={
            mode === "showdown"
              ? "Paste a Pokémon Showdown team here…"
              : "Paste a JSON team here…"
          }
          className="mt-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
        />
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Showdown format: one Pokémon per block, with lines like{" "}
          <code>Ability:</code>, <code>EVs:</code>, <code>Modest Nature</code>,{" "}
          <code>Tera Type:</code> and <code>- Move</code>. JSON paste is
          detected automatically.
        </p>

        {status && (
          <p role="status" className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            {status}
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={doImport}
            className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700"
          >
            Import Team
          </button>
          <button
            type="button"
            onClick={copyText}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={download}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Download
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
