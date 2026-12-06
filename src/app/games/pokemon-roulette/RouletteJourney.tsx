"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import type { PokemonEntry } from "@/lib/pokemon-types";
import { formatDexNumber, prettyName } from "@/lib/format";
import { typeBadgeClass } from "@/lib/type-colors";
import { gamePool } from "@/components/games/game-utils";
import HowToPlayModal from "@/components/games/HowToPlayModal";
import Toggle from "@/components/Toggle";
import { GAME_INSTRUCTIONS } from "@/lib/game-instructions";
import { REGIONS, regionById, type Opponent, type RegionDef } from "./regions";
import {
  EMPTY_STATS,
  ITEM_KINDS,
  ITEM_META,
  buildSegments,
  catchPool,
  clearRun,
  dailyRegionId,
  entryBySlug,
  gymsBeaten,
  loadRun,
  loadSettings,
  loadStats,
  markWhatsNewSeen,
  memberPower,
  newRunState,
  randomItem,
  resolveBattle,
  rngFrom,
  rollAdventure,
  saveRun,
  saveSettings,
  saveStats,
  segmentLabel,
  teamPower,
  todayKey,
  whatsNewSeen,
  type BattleOutcome,
  type ItemKind,
  type RouletteSettings,
  type RouletteStats,
  type SavedRun,
  type Segment,
  type SpinOutcome,
  type TeamMember,
  type TrainerKind,
} from "./journey";

/** Pokémon Showdown trainer sprites, stored locally (same source the Team Planner credits). */
const TRAINER_SPRITES: Record<TrainerKind, { src: string; label: string }> = {
  boy: { src: "/pokemon-sprites/trainers/red.webp", label: "Boy" },
  girl: { src: "/pokemon-sprites/trainers/hilda.webp", label: "Girl" },
};

const WHATS_NEW_ITEMS: string[] = [
  "The full journey is here — pick a region, spin for your starter, then battle all 8 gym leaders, the Elite Four and the Champion.",
  "Daily Run — one seeded run a day. Everyone gets the same region and the same wheels.",
  "Regional Pokédex only — catch only Pokémon from the region's own Pokédex, like its first games.",
  "PC box — extra catches wait in the PC. Swap them into your team any time.",
  "Team Rocket ambushes, rival battles, and items: Revives, Rare Candies, X Attack, X Defense and Lucky Eggs.",
];

function displayName(entry: PokemonEntry): string {
  return prettyName(entry.name);
}

export default function RouletteJourney() {
  const [tab, setTab] = useState<"play" | "settings" | "stats">("play");
  const [showHelp, setShowHelp] = useState(true);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [whatsNewDot, setWhatsNewDot] = useState(false);
  const [settings, setSettings] = useState<RouletteSettings>({
    sound: true,
    speed: "normal",
    confirmAbandon: true,
  });
  const [stats, setStats] = useState<RouletteStats>({ ...EMPTY_STATS });
  // Setup choices
  const [regionId, setRegionId] = useState<string | null>(null);
  const [trainer, setTrainer] = useState<TrainerKind>("boy");
  const [regionalOnly, setRegionalOnly] = useState(false);
  const [savedRun, setSavedRun] = useState<SavedRun | null>(null);
  const [dailyRegion, setDailyRegion] = useState<RegionDef | null>(null);
  const [confirmNewRun, setConfirmNewRun] = useState<{
    regionId: string;
    dailyDate: string | null;
  } | null>(null);
  // Active run
  const [run, setRun] = useState<SavedRun | null>(null);
  // Spin / battle UI
  const [cycling, setCycling] = useState<PokemonEntry | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<
    | SpinOutcome
    | { kind: "starter"; slug: string; shiny: boolean }
    | null
  >(null);
  const [battleResult, setBattleResult] = useState<{
    outcome: BattleOutcome;
    opp: Opponent;
    label: string;
    kind: "gym" | "elite" | "champion" | "rival";
  } | null>(null);
  const [battling, setBattling] = useState(false);
  const [swapIndex, setSwapIndex] = useState<number | null>(null);
  const [confirmAbandonRun, setConfirmAbandonRun] = useState(false);
  const [confirmErase, setConfirmErase] = useState(false);
  const [confirmResetStats, setConfirmResetStats] = useState(false);

  const timersRef = useRef<number[]>([]);
  // Seeded RNG for the active run: created on start/resume from
  // (seed, rngCounter), advanced by every draw, persisted on save.
  const rngRef = useRef<{ seed: number; counter: number; fn: () => number } | null>(null);

  // Load persisted state after mount (avoids SSR/hydration mismatches).
  useEffect(() => {
    setSettings(loadSettings());
    setStats(loadStats());
    setSavedRun(loadRun());
    setDailyRegion(regionById(dailyRegionId()));
    setWhatsNewDot(!whatsNewSeen());
  }, []);

  // Persist the active run (with the RNG's current counter) on every change,
  // and track the best team power seen.
  useEffect(() => {
    if (!run) return;
    saveRun({ ...run, rngCounter: rngRef.current?.counter ?? run.rngCounter });
    const tp = teamPower(run.team);
    setStats((prev) => {
      if (prev.bestTeamPower >= tp) return prev;
      const next = { ...prev, bestTeamPower: tp };
      saveStats(next);
      return next;
    });
  }, [run]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const region: RegionDef | null = useMemo(
    () => (run ? regionById(run.regionId) : null),
    [run],
  );
  const segments: Segment[] = useMemo(
    () => (region && run ? buildSegments(region, run.trainer) : []),
    [region, run],
  );
  const currentSegment: Segment | undefined = run ? segments[run.segmentIndex] : undefined;
  const teamPow = useMemo(() => (run ? teamPower(run.team) : 0), [run]);
  const spinDelay = settings.speed === "fast" ? 55 : 110;
  const spinTicks = settings.speed === "fast" ? 10 : 14;

  function initRng(state: SavedRun): void {
    rngRef.current = {
      seed: state.seed,
      counter: state.rngCounter,
      fn: rngFrom(state.seed, state.rngCounter),
    };
  }

  /** One seeded draw for the active run. */
  function draw(): number {
    const r = rngRef.current;
    if (!r) throw new Error("No active run to draw from");
    const value = r.fn();
    r.counter += 1;
    return value;
  }

  function playCry(entry: PokemonEntry | undefined): void {
    if (!settings.sound || !entry?.cryUrl) return;
    try {
      const audio = new Audio(entry.cryUrl);
      void audio.play().catch(() => undefined);
    } catch {
      /* audio unavailable — the game plays on silently. */
    }
  }

  function updateStats(patch: Partial<RouletteStats>): void {
    setStats((prev) => {
      const next = { ...prev, ...patch };
      saveStats(next);
      return next;
    });
  }

  function pushLog(prev: SavedRun, line: string): string[] {
    return [line, ...prev.log].slice(0, 30);
  }

  /** Record the furthest stage reached (called whenever a segment is cleared). */
  function noteProgress(nextIndex: number, segmentsList: Segment[], regionDef: RegionDef): void {
    const label =
      nextIndex >= segmentsList.length
        ? `Champion · ${regionDef.name}`
        : segmentLabel(regionDef, segmentsList[nextIndex]);
    setStats((prev) => {
      if (nextIndex <= prev.furthestStep) return prev;
      const next = { ...prev, furthestStep: nextIndex, furthest: label };
      saveStats(next);
      return next;
    });
  }

  // ------------------------------------------------------------------
  // Starting / resuming runs
  // ------------------------------------------------------------------

  function startRun(nextRegionId: string, dailyDate: string | null): void {
    const state = newRunState({
      regionId: nextRegionId,
      trainer,
      regionalOnly,
      dailyDate,
    });
    initRng(state);
    setRun(state);
    setSavedRun(null);
    setConfirmNewRun(null);
    setLastOutcome(null);
    setBattleResult(null);
    setSwapIndex(null);
    setConfirmAbandonRun(false);
    updateStats({ runsStarted: stats.runsStarted + 1 });
  }

  function requestStart(nextRegionId: string, dailyDate: string | null): void {
    if (savedRun) {
      setConfirmNewRun({ regionId: nextRegionId, dailyDate });
      return;
    }
    startRun(nextRegionId, dailyDate);
  }

  function resumeRun(): void {
    if (!savedRun) return;
    initRng(savedRun);
    setRun(savedRun);
    setSavedRun(null);
    setLastOutcome(null);
    setBattleResult(null);
    setSwapIndex(null);
  }

  function abandonRun(): void {
    rngRef.current = null;
    clearRun();
    setRun(null);
    setSavedRun(null);
    setLastOutcome(null);
    setBattleResult(null);
    setSwapIndex(null);
    setConfirmAbandonRun(false);
  }

  // ------------------------------------------------------------------
  // Spins
  // ------------------------------------------------------------------

  function cycleSprites(
    pool: PokemonEntry[],
    onLand: () => void,
  ): void {
    setSpinning(true);
    setBattleResult(null);
    timersRef.current = [];
    let elapsed = 0;
    for (let i = 0; i < spinTicks; i++) {
      elapsed += spinDelay;
      timersRef.current.push(
        window.setTimeout(() => {
          setCycling(pool[Math.floor(Math.random() * pool.length)]);
        }, elapsed),
      );
    }
    timersRef.current.push(
      window.setTimeout(() => {
        setSpinning(false);
        onLand();
      }, elapsed + 120),
    );
  }

  function levelUpAll(prev: SavedRun): SavedRun {
    const gain = prev.luckyEggTurns > 0 ? 2 : 1;
    return {
      ...prev,
      luckyEggTurns: Math.max(0, prev.luckyEggTurns - (prev.luckyEggTurns > 0 ? 1 : 0)),
      team: prev.team.map((m) => ({ ...m, level: Math.min(100, m.level + gain) })),
    };
  }

  function spinStarter(): void {
    if (!run || !region || spinning || currentSegment?.type !== "starter") return;
    const starters = region.starters
      .map((slug) => entryBySlug(slug))
      .filter((e): e is PokemonEntry => !!e);
    cycleSprites(starters, () => {
      const picked = starters[Math.floor(draw() * starters.length)];
      const member: TeamMember = { slug: picked.slug, level: 5, shiny: false };
      playCry(picked);
      setLastOutcome({ kind: "starter", slug: picked.slug, shiny: false });
      setCycling(picked);
      setRun((prev) => {
        if (!prev) return prev;
        const next: SavedRun = {
          ...prev,
          team: [member],
          segmentIndex: prev.segmentIndex + 1,
          log: pushLog(prev, `${displayName(picked)} joined your team!`),
        };
        return next;
      });
      noteProgress(1, segments, region);
    });
  }

  function spinAdventure(): void {
    if (!run || !region || spinning || currentSegment?.type !== "adventures") return;
    const forceCatch = run.segmentIndex === 2 && run.advDone === 0;
    const pool = catchPool(region, run.regionalOnly);
    cycleSprites(pool.length > 0 ? pool : gamePool, () => {
      const outcome = rollAdventure(
        draw,
        region,
        run.regionalOnly,
        run.team,
        gymsBeaten(segments, run.segmentIndex),
        forceCatch,
      );
      setLastOutcome(outcome);
      const caughtEntry = outcome.kind === "catch" ? entryBySlug(outcome.slug) : undefined;
      const evolvedTo =
        outcome.kind === "evolution" ? entryBySlug(outcome.toSlug) : undefined;
      if (caughtEntry) {
        playCry(caughtEntry);
        setCycling(caughtEntry);
      } else if (evolvedTo) {
        playCry(evolvedTo);
        setCycling(evolvedTo);
      } else {
        setCycling(null);
      }
      // Apply the outcome to the run (computed from the current run value;
      // nothing else can change the run while a spin is in flight).
      let next: SavedRun = { ...run };
      let logLine = "";
      if (outcome.kind === "catch") {
        const entry = entryBySlug(outcome.slug);
        const name = entry ? displayName(entry) : outcome.slug;
        const member: TeamMember = {
          slug: outcome.slug,
          level: outcome.level,
          shiny: outcome.shiny,
        };
        if (outcome.toPc) {
          next = { ...next, pc: [...next.pc, member] };
          logLine = `Caught ${name} (Lv ${outcome.level}) — sent to the PC.`;
        } else {
          next = { ...next, team: [...next.team, member] };
          logLine = `Caught ${name} (Lv ${outcome.level})!`;
        }
        if (outcome.shiny) logLine = `✨ Shiny! ${logLine}`;
        if (outcome.legendary) logLine = `🌟 Legendary encounter! ${logLine}`;
      } else if (outcome.kind === "item") {
        next = {
          ...next,
          items: { ...next.items, [outcome.item]: next.items[outcome.item] + 1 },
        };
        logLine = `Found a ${ITEM_META[outcome.item].name}!`;
      } else if (outcome.kind === "evolution") {
        const from = entryBySlug(outcome.fromSlug);
        const to = entryBySlug(outcome.toSlug);
        next = {
          ...next,
          team: next.team.map((m) =>
            m.slug === outcome.fromSlug
              ? { ...m, slug: outcome.toSlug, level: Math.min(100, m.level + 2) }
              : m,
          ),
        };
        logLine = `${from ? displayName(from) : outcome.fromSlug} evolved into ${
          to ? displayName(to) : outcome.toSlug
        }!`;
      } else {
        // Team Rocket ambush
        if (outcome.itemGained) {
          next = {
            ...next,
            items: { ...next.items, [outcome.itemGained]: next.items[outcome.itemGained] + 1 },
          };
          logLine = `Team Rocket ambushed you — you won and found a ${ITEM_META[outcome.itemGained].name}!`;
        } else {
          const lost = outcome.itemLost;
          if (lost && next.items[lost] > 0) {
            next = {
              ...next,
              items: { ...next.items, [lost]: next.items[lost] - 1 },
            };
            logLine = `Team Rocket ambushed you — you lost and they stole your ${ITEM_META[lost].name}!`;
          } else {
            logLine = `Team Rocket ambushed you — you lost, but they found nothing to steal.`;
          }
        }
      }
      next = levelUpAll(next);
      const seg = segments[next.segmentIndex];
      const advDone = next.advDone + 1;
      const segmentDone = seg?.type === "adventures" && advDone >= seg.count;
      next = {
        ...next,
        advDone: segmentDone ? 0 : advDone,
        segmentIndex: segmentDone ? next.segmentIndex + 1 : next.segmentIndex,
        log: pushLog(next, logLine),
      };
      if (segmentDone) noteProgress(next.segmentIndex, segments, region);
      setRun(next);
      setStats((prev) => {
        const next = {
          ...prev,
          totalSpins: prev.totalSpins + 1,
          totalCatches: prev.totalCatches + (outcome.kind === "catch" ? 1 : 0),
          shiniesCaught: prev.shiniesCaught + (outcome.kind === "catch" && outcome.shiny ? 1 : 0),
        };
        saveStats(next);
        return next;
      });
    });
  }

  // ------------------------------------------------------------------
  // Battles
  // ------------------------------------------------------------------

  function currentOpponent(): { opp: Opponent; label: string; kind: "gym" | "elite" | "champion" | "rival" } | null {
    if (!run || !region) return null;
    const seg = currentSegment;
    if (!seg) return null;
    if (seg.type === "battle") return { opp: seg.opp, label: seg.label, kind: seg.kind };
    if (seg.type === "rival") {
      const rivalName = run.trainer === "boy" ? region.rivalBoy : region.rivalGirl;
      return {
        opp: { name: rivalName, type: "normal", power: seg.power },
        label: seg.label,
        kind: "rival",
      };
    }
    return null;
  }

  function startBattle(): void {
    const target = currentOpponent();
    if (!run || !target || battling || battleResult) return;
    setBattling(true);
    const delay = settings.speed === "fast" ? 500 : 1000;
    timersRef.current.push(
      window.setTimeout(() => {
        const outcome = resolveBattle(teamPow, target.opp.power, draw, {
          xAttack: run.armedXAttack,
          xDefense: run.armedXDefense,
        });
        setRun((prev) => {
          if (!prev) return prev;
          // Armed X items were already spent when they were armed —
          // starting the battle just clears the armed flags.
          return { ...prev, armedXAttack: false, armedXDefense: false };
        });
        setBattleResult({ outcome, opp: target.opp, label: target.label, kind: target.kind });
        setBattling(false);
      }, delay),
    );
  }

  /** Apply a won battle: reward item, advance, or become Champion. Rival wins give no item. */
  function applyBattleWin(): void {
    if (!run || !region || !battleResult || !battleResult.outcome.win) return;
    const isRival = battleResult.kind === "rival";
    const reward = isRival ? null : randomItem(draw);
    const isLast = run.segmentIndex >= segments.length - 1;
    setRun((prev) => {
      if (!prev) return prev;
      const next: SavedRun = {
        ...prev,
        items: reward ? { ...prev.items, [reward]: prev.items[reward] + 1 } : prev.items,
        segmentIndex: prev.segmentIndex + 1,
        status: isLast ? "champion" : prev.status,
        log: pushLog(
          prev,
          isLast
            ? `You beat ${battleResult.opp.name} — CHAMPION of ${region.name}!`
            : isRival
              ? `You beat Rival ${battleResult.opp.name}!`
              : `You beat ${battleResult.label} and found a ${reward ? ITEM_META[reward].name : "prize"}!`,
        ),
      };
      return next;
    });
    if (isLast) {
      updateStats({ champions: stats.champions + 1 });
      noteProgress(segments.length, segments, region);
    } else {
      noteProgress(run.segmentIndex + 1, segments, region);
    }
    setBattleResult(null);
  }

  /** A rival loss costs nothing — just move on. */
  function applyRivalLoss(): void {
    if (!run || !region || !battleResult) return;
    setRun((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        segmentIndex: prev.segmentIndex + 1,
        log: pushLog(prev, `Lost to ${battleResult.opp.name} — a rival loss costs nothing. Onward!`),
      };
    });
    noteProgress(run.segmentIndex + 1, segments, region);
    setBattleResult(null);
  }

  function useReviveAndRetry(): void {
    if (!run || !battleResult) return;
    setRun((prev) => {
      if (!prev || prev.items.revive <= 0) return prev;
      return {
        ...prev,
        items: { ...prev.items, revive: prev.items.revive - 1 },
        log: pushLog(prev, `Used a Revive — one more try against ${battleResult.opp.name}!`),
      };
    });
    setBattleResult(null);
  }

  function giveUpAfterLoss(): void {
    if (!run || !region || !battleResult) return;
    setRun((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: "lost",
        log: pushLog(prev, `Lost to ${battleResult.opp.name} with no Revives left. The run ends here.`),
      };
    });
    setBattleResult(null);
  }

  // ------------------------------------------------------------------
  // Items & team management
  // ------------------------------------------------------------------

  function useItem(kind: ItemKind): void {
    if (!run || spinning || battling) return;
    if (kind === "rare-candy") {
      if (run.items["rare-candy"] <= 0 || run.team.length === 0) return;
      setRun((prev) => {
        if (!prev) return prev;
        let lowest = 0;
        prev.team.forEach((m, i) => {
          if (m.level < prev.team[lowest].level) lowest = i;
        });
        const member = prev.team[lowest];
        const entry = entryBySlug(member.slug);
        return {
          ...prev,
          items: { ...prev.items, "rare-candy": prev.items["rare-candy"] - 1 },
          team: prev.team.map((m, i) =>
            i === lowest ? { ...m, level: Math.min(100, m.level + 5) } : m,
          ),
          log: pushLog(
            prev,
            `Rare Candy: ${entry ? displayName(entry) : member.slug} gained 5 levels!`,
          ),
        };
      });
    } else if (kind === "lucky-egg") {
      if (run.items["lucky-egg"] <= 0) return;
      setRun((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          items: { ...prev.items, "lucky-egg": prev.items["lucky-egg"] - 1 },
          luckyEggTurns: 3,
          log: pushLog(prev, "Lucky Egg: double levels from the next 3 spins!"),
        };
      });
    } else if (kind === "x-attack" || kind === "x-defense") {
      const armedKey = kind === "x-attack" ? "armedXAttack" : "armedXDefense";
      setRun((prev) => {
        if (!prev) return prev;
        const armed = prev[armedKey];
        // Arming spends the item now; disarming gives it back.
        if (!armed && prev.items[kind] <= 0) return prev;
        return {
          ...prev,
          [armedKey]: !armed,
          items: { ...prev.items, [kind]: prev.items[kind] + (armed ? 1 : -1) },
          log: pushLog(
            prev,
            armed
              ? `${ITEM_META[kind].name} put away.`
              : `${ITEM_META[kind].name} ready for the next battle!`,
          ),
        };
      });
    }
  }

  function swapIn(pcIndex: number): void {
    if (!run || spinning || battling) return;
    const pcMember = run.pc[pcIndex];
    if (!pcMember) return;
    const teamIndex = swapIndex ?? run.team.length - 1;
    if (teamIndex < 0 || teamIndex >= run.team.length) return;
    const teamMember = run.team[teamIndex];
    const pcEntry = entryBySlug(pcMember.slug);
    const teamEntry = entryBySlug(teamMember.slug);
    setRun((prev) => {
      if (!prev) return prev;
      const team = [...prev.team];
      const pc = [...prev.pc];
      team[teamIndex] = pcMember;
      pc[pcIndex] = teamMember;
      return {
        ...prev,
        team,
        pc,
        log: pushLog(
          prev,
          `${pcEntry ? displayName(pcEntry) : pcMember.slug} joined the team; ${
            teamEntry ? displayName(teamEntry) : teamMember.slug
          } went to the PC.`,
        ),
      };
    });
    setSwapIndex(null);
  }

  function releasePc(pcIndex: number): void {
    if (!run || spinning || battling) return;
    const member = run.pc[pcIndex];
    if (!member) return;
    const entry = entryBySlug(member.slug);
    setRun((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        pc: prev.pc.filter((_, i) => i !== pcIndex),
        log: pushLog(prev, `${entry ? displayName(entry) : member.slug} was released from the PC.`),
      };
    });
  }

  // ------------------------------------------------------------------
  // Setup actions
  // ------------------------------------------------------------------

  function randomRun(): void {
    const picked = REGIONS[Math.floor(Math.random() * REGIONS.length)];
    setRegionId(picked.id);
    requestStart(picked.id, null);
  }

  function playDaily(): void {
    if (!dailyRegion) return;
    if (savedRun && savedRun.dailyDate === todayKey()) {
      resumeRun();
      return;
    }
    requestStart(dailyRegion.id, todayKey());
  }

  function changeSetting(next: Partial<RouletteSettings>): void {
    setSettings((prev) => {
      const merged = { ...prev, ...next };
      saveSettings(merged);
      return merged;
    });
  }

  // ------------------------------------------------------------------
  // Render helpers
  // ------------------------------------------------------------------

  function teamSlot(member: TeamMember | null, index: number): ReactNode {
    if (!member) {
      return (
        <div
          key={`empty-${index}`}
          className="flex h-28 flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 text-xs text-slate-400 dark:border-slate-700"
        >
          <span className="text-2xl" aria-hidden="true">
            ○
          </span>
          Empty slot
        </div>
      );
    }
    const entry = entryBySlug(member.slug);
    const selected = swapIndex === index;
    return (
      <button
        key={`${member.slug}-${index}`}
        type="button"
        onClick={() => setSwapIndex(selected ? null : index)}
        title="Tap to pick this member, then tap Swap in on a PC Pokémon"
        className={`flex h-28 flex-col items-center justify-center rounded-xl border-2 p-2 text-center transition ${
          selected
            ? "border-blue-600 bg-blue-50 dark:bg-blue-950/40"
            : "border-slate-200 bg-white hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900"
        }`}
      >
        {entry && (
          <img
            src={member.shiny ? entry.sprites.frontShiny ?? entry.sprites.front ?? "" : entry.sprites.front ?? ""}
            alt={displayName(entry)}
            width={56}
            height={56}
            className="h-14 w-14 object-contain"
            loading="lazy"
          />
        )}
        <span className="mt-1 w-full truncate text-xs font-bold text-slate-900 dark:text-white">
          {member.shiny ? "✨ " : ""}
          {entry ? displayName(entry) : member.slug}
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Lv {member.level} · Pwr {entry ? memberPower(entry, member.level) : "?"}
        </span>
      </button>
    );
  }

  function itemChip(kind: ItemKind): ReactNode {
    if (!run) return null;
    const count = run.items[kind];
    const meta = ITEM_META[kind];
    const armed =
      (kind === "x-attack" && run.armedXAttack) || (kind === "x-defense" && run.armedXDefense);
    const usable = kind !== "revive";
    return (
      <div
        key={kind}
        className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
          armed
            ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100"
            : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
        }`}
      >
        <span aria-hidden="true">{meta.icon}</span>
        <span className="font-semibold text-slate-900 dark:text-white">{meta.name}</span>
        <span className="text-slate-500 dark:text-slate-400">×{count}</span>
        {usable && (
          <button
            type="button"
            onClick={() => useItem(kind)}
            disabled={
              count <= 0 ||
              (kind === "rare-candy" && run.team.length === 0) ||
              spinning ||
              battling
            }
            className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {armed ? "Put away" : kind === "x-attack" || kind === "x-defense" ? "Arm" : "Use"}
          </button>
        )}
        {!usable && (
          <span className="text-xs text-slate-400">used on loss</span>
        )}
      </div>
    );
  }

  function outcomeCard(): ReactNode {
    if (!lastOutcome) return null;
    if (lastOutcome.kind === "starter") {
      const entry = entryBySlug(lastOutcome.slug);
      return (
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-4 text-center dark:border-blue-800 dark:bg-blue-950/40">
          <p className="text-sm font-bold text-blue-900 dark:text-blue-100">
            Your starter is {entry ? displayName(entry) : lastOutcome.slug}!
          </p>
          <p className="mt-1 text-xs text-blue-800/80 dark:text-blue-200/80">
            A journey of a thousand spins begins with one Pokémon.
          </p>
        </div>
      );
    }
    if (lastOutcome.kind === "catch") {
      const entry = entryBySlug(lastOutcome.slug);
      return (
        <div className="mt-4 flex items-center gap-4 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-800 dark:bg-green-950/40">
          {entry && (
            <img
              src={lastOutcome.shiny ? entry.sprites.frontShiny ?? entry.sprites.front ?? "" : entry.sprites.front ?? ""}
              alt={displayName(entry)}
              width={72}
              height={72}
              className="h-18 w-18 object-contain"
            />
          )}
          <div>
            <p className="font-bold text-slate-900 dark:text-white">
              {lastOutcome.legendary ? "🌟 Legendary encounter! " : ""}
              {lastOutcome.shiny ? "✨ Shiny! " : ""}
              Caught {entry ? displayName(entry) : lastOutcome.slug}!
            </p>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
              Level {lastOutcome.level} · {formatDexNumber(entry?.id ?? 0)}
              {lastOutcome.toPc ? " — your team is full, so it went to the PC." : " — it joined your team!"}
            </p>
          </div>
        </div>
      );
    }
    if (lastOutcome.kind === "item") {
      const meta = ITEM_META[lastOutcome.item];
      return (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-center dark:border-amber-800 dark:bg-amber-950/40">
          <p className="font-bold text-slate-900 dark:text-white">
            {meta.icon} Found a {meta.name}!
          </p>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{meta.text}</p>
        </div>
      );
    }
    if (lastOutcome.kind === "evolution") {
      const from = entryBySlug(lastOutcome.fromSlug);
      const to = entryBySlug(lastOutcome.toSlug);
      return (
        <div className="mt-4 flex items-center justify-center gap-3 rounded-xl border border-purple-200 bg-purple-50 p-4 text-center dark:border-purple-800 dark:bg-purple-950/40">
          {from && (
            <img src={from.sprites.front ?? ""} alt={displayName(from)} width={56} height={56} className="h-14 w-14 object-contain" />
          )}
          <span className="text-2xl" aria-hidden="true">
            →
          </span>
          {to && (
            <img src={to.sprites.front ?? ""} alt={displayName(to)} width={56} height={56} className="h-14 w-14 object-contain" />
          )}
          <p className="font-bold text-slate-900 dark:text-white">
            {from ? displayName(from) : lastOutcome.fromSlug} evolved into{" "}
            {to ? displayName(to) : lastOutcome.toSlug}!
          </p>
        </div>
      );
    }
    // Team Rocket
    return (
      <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-center dark:border-red-800 dark:bg-red-950/40">
        <p className="font-bold text-slate-900 dark:text-white">
          🚀 Team Rocket ambushed you! (Grunt power {lastOutcome.power})
        </p>
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
          {lastOutcome.win
            ? `You won!${lastOutcome.itemGained ? ` They dropped a ${ITEM_META[lastOutcome.itemGained].name}.` : ""}`
            : lastOutcome.itemLost
              ? `You lost — they stole your ${ITEM_META[lastOutcome.itemLost].name}.`
              : "You lost, but they found nothing to steal."}
        </p>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------

  const target = run ? currentOpponent() : null;
  const battleSegments = segments
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.type === "battle");
  const today = todayKey();

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ⓘ How to Play
        </button>
        <button
          type="button"
          onClick={() => {
            setShowWhatsNew(true);
            markWhatsNewSeen();
            setWhatsNewDot(false);
          }}
          className="relative rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          ✦ What&apos;s New
          {whatsNewDot && (
            <span
              aria-label="New updates"
              className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900"
            />
          )}
        </button>
      </div>

      <div className="mt-6 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
        {(
          [
            { id: "play", label: "▶ Play" },
            { id: "settings", label: "⚙ Settings" },
            { id: "stats", label: "📊 Stats" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 rounded-lg py-2 text-sm font-bold transition ${
              tab === t.id
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "play" && !run && (
        <div className="mt-6 space-y-8">
          {confirmNewRun && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 dark:border-amber-700 dark:bg-amber-950/40">
              <p className="font-bold text-amber-900 dark:text-amber-100">
                You already have a saved run — starting a new one will abandon it.
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => startRun(confirmNewRun.regionId, confirmNewRun.dailyDate)}
                  className="rounded-full bg-amber-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-amber-700"
                >
                  Start the new run anyway
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmNewRun(null)}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                >
                  Keep my saved run
                </button>
              </div>
            </div>
          )}

          {savedRun && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 dark:border-blue-800 dark:bg-blue-950/40">
              <p className="text-sm font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                {savedRun.dailyDate ? "Daily Run in progress" : "Run in progress"}
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {regionById(savedRun.regionId).name} —{" "}
                {segmentLabel(regionById(savedRun.regionId), buildSegments(regionById(savedRun.regionId), savedRun.trainer)[savedRun.segmentIndex])}
              </p>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                Team of {savedRun.team.length} · Power {teamPower(savedRun.team)}
                {savedRun.status !== "playing" ? ` · ${savedRun.status === "champion" ? "Champion!" : "Run ended"}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={resumeRun}
                  className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  {savedRun.status === "playing" ? "Resume run" : "View results"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearRun();
                    setSavedRun(null);
                  }}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                >
                  Abandon saved run
                </button>
              </div>
            </div>
          )}

          {dailyRegion && (
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 dark:border-blue-900 dark:bg-blue-950/30">
              <p className="text-sm font-bold uppercase tracking-wide text-blue-700 dark:text-blue-300">
                📅 Daily Run
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-lg font-bold text-blue-900 dark:text-blue-100">
                    Today: {dailyRegion.name}, same luck for every trainer
                  </p>
                  <p className="mt-1 text-sm text-blue-800/80 dark:text-blue-200/80">
                    New wheels every day at 00:00 UTC. Your own results live in the Stats tab —
                    there is no shared leaderboard, just the same seeded run for everyone.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={playDaily}
                  className="shrink-0 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  📅 {savedRun?.dailyDate === today ? "Continue today’s run" : "Play today’s run"}
                </button>
              </div>
            </div>
          )}

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Choose a region</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Its gym leaders, Elite Four and wild Pokémon are what you&apos;ll face.
                </p>
              </div>
              <button
                type="button"
                onClick={randomRun}
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
              >
                🎲 Random run
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {REGIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegionId(r.id)}
                  aria-pressed={regionId === r.id}
                  className={`rounded-2xl border-2 bg-white p-4 text-left transition dark:bg-slate-900 ${
                    regionId === r.id
                      ? "border-blue-600 ring-2 ring-blue-200 dark:ring-blue-800"
                      : "border-slate-200 hover:border-blue-300 dark:border-slate-700"
                  }`}
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                    Gen {r.gen}
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{r.name}</p>
                  <div className="mt-2 flex gap-1">
                    {r.starters.map((slug) => {
                      const entry = entryBySlug(slug);
                      return entry ? (
                        <img
                          key={slug}
                          src={entry.sprites.front ?? ""}
                          alt={displayName(entry)}
                          width={48}
                          height={48}
                          className="h-12 w-12 object-contain"
                          loading="lazy"
                        />
                      ) : null;
                    })}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Regional Pokédex only</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Catch only Pokémon from the region&apos;s own Pokédex, like its first games.
              </p>
            </div>
            <Toggle
              checked={regionalOnly}
              onChange={setRegionalOnly}
              label="Regional Pokédex only"
            />
          </div>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Choose your trainer</h2>
            <div className="mt-4 flex gap-4">
              {(["boy", "girl"] as TrainerKind[]).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setTrainer(kind)}
                  aria-pressed={trainer === kind}
                  className={`w-32 rounded-2xl border-2 bg-white p-4 transition dark:bg-slate-900 ${
                    trainer === kind
                      ? "border-blue-600 ring-2 ring-blue-200 dark:ring-blue-800"
                      : "border-slate-200 hover:border-blue-300 dark:border-slate-700"
                  }`}
                >
                  <img
                    src={TRAINER_SPRITES[kind].src}
                    alt={`${TRAINER_SPRITES[kind].label} trainer`}
                    width={80}
                    height={80}
                    className="mx-auto h-20 w-20 object-contain"
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                  <p className="mt-2 text-center font-bold text-slate-900 dark:text-white">
                    {TRAINER_SPRITES[kind].label}
                  </p>
                </button>
              ))}
            </div>
          </section>

          <button
            type="button"
            disabled={!regionId}
            onClick={() => regionId && requestStart(regionId, null)}
            className="w-full max-w-sm rounded-full bg-blue-600 px-6 py-3 text-base font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            ▶ {regionId ? `Start your journey in ${regionById(regionId).name}` : "Pick a region to start"}
          </button>

          <p className="text-right text-sm">
            <Link href="/contact" className="text-slate-500 underline hover:text-slate-700 dark:text-slate-400">
              🐞 Report a problem
            </Link>
          </p>
        </div>
      )}

      {tab === "play" && run && region && (
        <div className="mt-6 space-y-6">
          {run.status === "champion" && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-8 text-center dark:border-amber-700 dark:bg-amber-950/40">
              <p className="text-5xl" aria-hidden="true">
                🏆
              </p>
              <h2 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
                Champion of {region.name}!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-slate-600 dark:text-slate-300">
                You beat {region.champion.name} and every leader before them. Your team is
                officially the strongest in {region.name}.
              </p>
              <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3 sm:grid-cols-6">
                {run.team.map((m) => {
                  const entry = entryBySlug(m.slug);
                  return entry ? (
                    <div key={m.slug} className="flex flex-col items-center">
                      <img
                        src={m.shiny ? entry.sprites.frontShiny ?? entry.sprites.front ?? "" : entry.sprites.front ?? ""}
                        alt={displayName(entry)}
                        width={56}
                        height={56}
                        className="h-14 w-14 object-contain"
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {displayName(entry)}
                      </span>
                    </div>
                  ) : null;
                })}
              </div>
              <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                Team power {teamPow} · {run.team.length} Pokémon
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startRun(region.id, null)}
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Play again in {region.name}
                </button>
                <button
                  type="button"
                  onClick={abandonRun}
                  className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                >
                  Choose a new region
                </button>
              </div>
            </div>
          )}

          {run.status === "lost" && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center dark:border-red-800 dark:bg-red-950/40">
              <p className="text-5xl" aria-hidden="true">
                💔
              </p>
              <h2 className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">
                The run ends here
              </h2>
              <p className="mx-auto mt-2 max-w-md text-slate-600 dark:text-slate-300">
                Your journey through {region.name} stopped at{" "}
                {segmentLabel(region, segments[run.segmentIndex])}. A stronger team, a few more
                levels, or a saved X Attack might turn it around next time.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startRun(region.id, null)}
                  className="rounded-full bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Try again in {region.name}
                </button>
                <button
                  type="button"
                  onClick={abandonRun}
                  className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                >
                  Choose a new region
                </button>
              </div>
            </div>
          )}

          {run.status === "playing" && (
            <>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                      {region.name} · {trainer === "boy" ? "Boy" : "Girl"} trainer
                      {run.dailyDate ? " · Daily Run" : ""}
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                      {currentSegment ? segmentLabel(region, currentSegment) : "Journey complete"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Team power</p>
                    <p className="text-2xl font-extrabold text-blue-600">{teamPow}</p>
                  </div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-blue-600 transition-all"
                    style={{ width: `${Math.min(100, (run.segmentIndex / segments.length) * 100)}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Step {Math.min(run.segmentIndex + 1, segments.length)} of {segments.length}
                  {currentSegment?.type === "adventures"
                    ? ` · Adventure ${run.advDone + 1} of ${currentSegment.count} before ${currentSegment.before}`
                    : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {battleSegments.map(({ s, i }) => {
                    const done = i < run.segmentIndex;
                    const current = i === run.segmentIndex;
                    const label =
                      s.type === "battle"
                        ? s.kind === "champion"
                          ? "Champion"
                          : `${s.kind === "gym" ? region.gymLabel : region.eliteLabel} ${s.opp.name}`
                        : "";
                    return (
                      <span
                        key={`${label}-${i}`}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          done
                            ? "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200"
                            : current
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        {done ? "✓ " : ""}
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <section>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Your team {swapIndex !== null ? "— tap a PC Pokémon to swap it in" : ""}
                </h2>
                <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
                  {Array.from({ length: 6 }, (_, i) => teamSlot(run.team[i] ?? null, i))}
                </div>
                {run.pc.length > 0 && (
                  <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
                    <p className="font-bold text-slate-900 dark:text-white">
                      PC box ({run.pc.length})
                    </p>
                    <ul className="mt-2 space-y-2">
                      {run.pc.map((m, i) => {
                        const entry = entryBySlug(m.slug);
                        return (
                          <li key={`${m.slug}-${i}`} className="flex items-center gap-3 text-sm">
                            {entry && (
                              <img
                                src={m.shiny ? entry.sprites.frontShiny ?? entry.sprites.front ?? "" : entry.sprites.front ?? ""}
                                alt={displayName(entry)}
                                width={40}
                                height={40}
                                className="h-10 w-10 object-contain"
                                loading="lazy"
                              />
                            )}
                            <span className="flex-1 font-semibold text-slate-900 dark:text-white">
                              {m.shiny ? "✨ " : ""}
                              {entry ? displayName(entry) : m.slug} · Lv {m.level} · Pwr{" "}
                              {entry ? memberPower(entry, m.level) : "?"}
                            </span>
                            <button
                              type="button"
                              onClick={() => swapIn(i)}
                              disabled={spinning || battling}
                              className="rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-40"
                            >
                              Swap in
                            </button>
                            <button
                              type="button"
                              onClick={() => releasePc(i)}
                              disabled={spinning || battling}
                              className="rounded-full border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-300"
                            >
                              Release
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
              </section>

              <section>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Items</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ITEM_KINDS.map((kind) => itemChip(kind))}
                  {ITEM_KINDS.every((k) => run.items[k] === 0) && (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      No items yet — adventure spins find them.
                    </p>
                  )}
                </div>
                {run.luckyEggTurns > 0 && (
                  <p className="mt-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
                    🥚 Lucky Egg active: double levels for {run.luckyEggTurns} more spin
                    {run.luckyEggTurns === 1 ? "" : "s"}.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                {currentSegment?.type === "starter" && (
                  <>
                    <div className="flex h-56 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                      {cycling ? (
                        <img
                          src={cycling.sprites.official ?? cycling.sprites.front ?? ""}
                          alt={cycling.name}
                          width={224}
                          height={224}
                          className="h-52 w-52 object-contain"
                        />
                      ) : (
                        <p className="text-6xl" aria-hidden="true">
                          🎰
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={spinStarter}
                      disabled={spinning}
                      className="mt-4 w-full rounded-full bg-blue-600 py-3 text-base font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {spinning ? "Spinning…" : "Spin for your starter"}
                    </button>
                    <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                      The wheel picks one of {region.name}&apos;s three starters.
                    </p>
                  </>
                )}

                {currentSegment?.type === "adventures" && (
                  <>
                    <div className="flex h-56 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
                      {cycling ? (
                        <img
                          src={cycling.sprites.official ?? cycling.sprites.front ?? ""}
                          alt={cycling.name}
                          width={224}
                          height={224}
                          className="h-52 w-52 object-contain"
                        />
                      ) : (
                        <p className="text-6xl" aria-hidden="true">
                          🎰
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={spinAdventure}
                      disabled={spinning}
                      className="mt-4 w-full rounded-full bg-blue-600 py-3 text-base font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {spinning
                        ? "Spinning…"
                        : `Spin! (Adventure ${run.advDone + 1} of ${currentSegment.count} before ${currentSegment.before})`}
                    </button>
                    <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                      Every spin finds a catch, an item, an evolution — or Team Rocket.
                    </p>
                    {outcomeCard()}
                  </>
                )}

                {(currentSegment?.type === "battle" || currentSegment?.type === "rival") &&
                  target && (
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                            {target.kind === "rival"
                              ? "Rival battle"
                              : target.kind === "champion"
                                ? "Champion battle"
                                : target.kind === "elite"
                                  ? region.eliteLabel
                                  : region.gymLabel}
                          </p>
                          <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
                            {target.opp.name}
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-bold capitalize ${typeBadgeClass(target.opp.type)}`}
                            >
                              {target.opp.type}
                            </span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs uppercase tracking-wide text-slate-400">
                            Opponent power
                          </p>
                          <p className="text-2xl font-extrabold text-red-600">{target.opp.power}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Your power: {teamPow}
                          </p>
                        </div>
                      </div>

                      {!battleResult && (
                        <>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {run.items["x-attack"] > 0 || run.armedXAttack ? (
                              <button
                                type="button"
                                onClick={() => useItem("x-attack")}
                                disabled={battling}
                                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                                  run.armedXAttack
                                    ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100"
                                    : "border-slate-300 dark:border-slate-600"
                                }`}
                              >
                                ⚔️ X Attack {run.armedXAttack ? "(armed)" : `×${run.items["x-attack"]}`}
                              </button>
                            ) : null}
                            {run.items["x-defense"] > 0 || run.armedXDefense ? (
                              <button
                                type="button"
                                onClick={() => useItem("x-defense")}
                                disabled={battling}
                                className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
                                  run.armedXDefense
                                    ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950/50 dark:text-blue-100"
                                    : "border-slate-300 dark:border-slate-600"
                                }`}
                              >
                                🛡️ X Defense {run.armedXDefense ? "(armed)" : `×${run.items["x-defense"]}`}
                              </button>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            onClick={startBattle}
                            disabled={battling}
                            className="mt-4 w-full rounded-full bg-blue-600 py-3 text-base font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {battling ? "Battling…" : `Battle ${target.opp.name}!`}
                          </button>
                          <p className="mt-2 text-center text-xs text-slate-500 dark:text-slate-400">
                            {target.kind === "rival"
                              ? "Losing to a rival costs nothing — the journey goes on either way."
                              : "Lose with no Revives left and the run ends. Arm X items first if you have them."}
                          </p>
                        </>
                      )}

                      {battleResult && (
                        <div
                          className={`mt-4 rounded-xl border p-4 ${
                            battleResult.outcome.win
                              ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/40"
                              : "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/40"
                          }`}
                        >
                          <p className="font-bold text-slate-900 dark:text-white">
                            {battleResult.outcome.win ? "🎉 You won!" : "💥 You lost."}
                          </p>
                          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                            Your power {battleResult.outcome.effective} (luck ×
                            {battleResult.outcome.luck.toFixed(2)}) vs {battleResult.opp.name}{" "}
                            {battleResult.outcome.oppEffective}.
                          </p>
                          <div className="mt-3 flex flex-wrap gap-3">
                            {battleResult.outcome.win && (
                              <button
                                type="button"
                                onClick={applyBattleWin}
                                className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
                              >
                                Continue
                              </button>
                            )}
                            {!battleResult.outcome.win && battleResult.kind === "rival" && (
                              <button
                                type="button"
                                onClick={applyRivalLoss}
                                className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
                              >
                                Continue — a rival loss costs nothing
                              </button>
                            )}
                            {!battleResult.outcome.win &&
                              battleResult.kind !== "rival" &&
                              run.items.revive > 0 && (
                                <button
                                  type="button"
                                  onClick={useReviveAndRetry}
                                  className="rounded-full bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-700"
                                >
                                  ✚ Use a Revive &amp; retry ({run.items.revive} left)
                                </button>
                              )}
                            {!battleResult.outcome.win && battleResult.kind !== "rival" && (
                              <button
                                type="button"
                                onClick={giveUpAfterLoss}
                                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
                              >
                                {run.items.revive > 0 ? "Give up this run" : "See how the run ended"}
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
              </section>

              {run.log.length > 0 && (
                <section>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">Journey log</h2>
                  <ul className="mt-2 space-y-1 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    {run.log.slice(0, 8).map((line, i) => (
                      <li key={`${i}-${line.slice(0, 24)}`}>• {line}</li>
                    ))}
                  </ul>
                </section>
              )}

              <div className="flex justify-between">
                <p className="text-sm">
                  <Link href="/contact" className="text-slate-500 underline hover:text-slate-700 dark:text-slate-400">
                    🐞 Report a problem
                  </Link>
                </p>
                <button
                  type="button"
                  disabled={spinning || battling}
                  onClick={() => {
                    if (!settings.confirmAbandon || confirmAbandonRun) {
                      abandonRun();
                    } else {
                      setConfirmAbandonRun(true);
                    }
                  }}
                  className="rounded-full border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-red-800 dark:hover:bg-red-950/40"
                >
                  {confirmAbandonRun ? "Click again to abandon this run" : "Abandon run"}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "settings" && (
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Sound effects</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Play a Pokémon&apos;s cry when you catch it, or when it evolves.
              </p>
            </div>
            <Toggle
              checked={settings.sound}
              onChange={(next) => changeSetting({ sound: next })}
              label="Sound effects"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <p className="font-bold text-slate-900 dark:text-white">Wheel speed</p>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              How fast the wheel cycles before it lands.
            </p>
            <div className="mt-3 flex gap-2">
              {(["normal", "fast"] as const).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => changeSetting({ speed })}
                  aria-pressed={settings.speed === speed}
                  className={`rounded-full px-4 py-2 text-sm font-bold capitalize transition ${
                    settings.speed === speed
                      ? "bg-blue-600 text-white"
                      : "border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200"
                  }`}
                >
                  {speed}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">Confirm before abandoning</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Ask twice before an Abandon button ends a run.
              </p>
            </div>
            <Toggle
              checked={settings.confirmAbandon}
              onChange={(next) => changeSetting({ confirmAbandon: next })}
              label="Confirm before abandoning"
            />
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-950/40">
            <p className="font-bold text-red-900 dark:text-red-100">Erase all Roulette data</p>
            <p className="text-sm text-red-800/80 dark:text-red-200/80">
              Deletes your saved run, your statistics and your settings from this browser.
            </p>
            <button
              type="button"
              onClick={() => {
                if (!confirmErase) {
                  setConfirmErase(true);
                  return;
                }
                clearRun();
                saveStats({ ...EMPTY_STATS });
                setStats({ ...EMPTY_STATS });
                setRun(null);
                setSavedRun(null);
                changeSetting({ sound: true, speed: "normal", confirmAbandon: true });
                setConfirmErase(false);
              }}
              className="mt-3 rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700"
            >
              {confirmErase ? "Click again to erase everything" : "Erase all Roulette data"}
            </button>
          </div>
        </div>
      )}

      {tab === "stats" && (
        <div className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Runs started", value: String(stats.runsStarted) },
              { label: "Champions", value: String(stats.champions) },
              { label: "Total spins", value: String(stats.totalSpins) },
              { label: "Total catches", value: String(stats.totalCatches) },
              { label: "Shinies caught", value: String(stats.shiniesCaught) },
              { label: "Best team power", value: String(stats.bestTeamPower) },
              { label: "Furthest stage", value: stats.furthest ?? "—" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900"
              >
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">{s.label}</p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{s.value}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Stats live only in this browser — there is no account and no shared leaderboard.
          </p>
          <button
            type="button"
            onClick={() => {
              if (!confirmResetStats) {
                setConfirmResetStats(true);
                return;
              }
              saveStats({ ...EMPTY_STATS });
              setStats({ ...EMPTY_STATS });
              setConfirmResetStats(false);
            }}
            className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
          >
            {confirmResetStats ? "Click again to reset stats" : "Reset stats"}
          </button>
        </div>
      )}

      {showHelp && (
        <HowToPlayModal
          instructions={GAME_INSTRUCTIONS.roulette}
          onClose={() => setShowHelp(false)}
        />
      )}

      {showWhatsNew && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="What's new in Pokémon Roulette"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowWhatsNew(false)}
        >
          <div
            className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                What&apos;s New in Pokémon Roulette
              </h2>
              <button
                type="button"
                onClick={() => setShowWhatsNew(false)}
                aria-label="Close what's new"
                className="shrink-0 rounded-full border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                ✕
              </button>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {WHATS_NEW_ITEMS.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => setShowWhatsNew(false)}
              className="mt-6 w-full rounded-full bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
