"use client";

import { useRef, useState } from "react";
import { getPokemonBySlug } from "@/lib/data";
import { typeBadgeClass } from "@/lib/type-colors";
import type { PokemonEntry } from "@/lib/pokemon-types";

const LETTERS: { letter: string; slug: string }[] = [
  { letter: "A", slug: "abra" },
  { letter: "B", slug: "bulbasaur" },
  { letter: "C", slug: "charmander" },
  { letter: "D", slug: "dragonite" },
  { letter: "E", slug: "eevee" },
  { letter: "F", slug: "flareon" },
  { letter: "G", slug: "growlithe" },
  { letter: "H", slug: "horsea" },
  { letter: "I", slug: "igglybuff" },
  { letter: "J", slug: "jigglypuff" },
  { letter: "K", slug: "krabby" },
  { letter: "L", slug: "lapras" },
  { letter: "M", slug: "meowth" },
  { letter: "N", slug: "nidoran-f" },
  { letter: "O", slug: "oddish" },
  { letter: "P", slug: "pikachu" },
  { letter: "Q", slug: "quaxly" },
  { letter: "R", slug: "raichu" },
  { letter: "S", slug: "squirtle" },
  { letter: "T", slug: "togepi" },
  { letter: "U", slug: "unown" },
  { letter: "V", slug: "vulpix" },
  { letter: "W", slug: "wooper" },
  { letter: "X", slug: "xatu" },
  { letter: "Y", slug: "yamper" },
  { letter: "Z", slug: "zigzagoon" },
];

/** The 26 alphabet picks, resolved once from the local index. A missing
 * entry is a data error, so fail loudly instead of silently dropping a
 * letter from the alphabet. */
const PICKS: { letter: string; entry: PokemonEntry }[] = LETTERS.map(
  ({ letter, slug }) => {
    const entry = getPokemonBySlug(slug);
    if (!entry) {
      throw new Error(`Missing Pokémon for letter ${letter}: ${slug}`);
    }
    return { letter, entry };
  },
);

function formatNumber(id: number): string {
  return `#${String(id).padStart(3, "0")}`;
}

export default function PokemonAlphabetClient() {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  /** Plays a Pokémon's cry from its local audio file. `force` is for the
   * explicit "Play cry" button, which always plays (and turns sound back
   * on); tapping a letter card only plays when sound is on. */
  function playCry(entry: PokemonEntry, force = false) {
    if (!force && !soundOn) return;
    const url = entry.cryUrl;
    if (!url) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(url);
      audioRef.current.addEventListener("ended", () => setPlaying(false));
    } else {
      audioRef.current.src = url;
    }
    audioRef.current.currentTime = 0;
    setPlaying(true);
    void audioRef.current.play().catch(() => setPlaying(false));
  }

  function select(index: number) {
    setSelected(index);
    playCry(PICKS[index].entry);
  }

  function goNext() {
    select((selected + 1) % PICKS.length);
  }

  function goPrevious() {
    select((selected + PICKS.length - 1) % PICKS.length);
  }

  const current = PICKS[selected];
  const previous = PICKS[(selected + PICKS.length - 1) % PICKS.length];
  const next = PICKS[(selected + 1) % PICKS.length];

  return (
    <div className="space-y-8">
      {/* Detail view for the selected letter */}
      <section
        aria-label="Selected letter"
        className="rounded-2xl border border-blue-200 bg-blue-50 p-6 text-center dark:border-blue-900 dark:bg-blue-950/40"
      >
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-8">
          <span
            aria-hidden="true"
            className="flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-blue-600 text-7xl font-extrabold text-white"
          >
            {current.letter}
          </span>
          {current.entry.sprites.official && (
            <img
              src={current.entry.sprites.official}
              alt={current.entry.name}
              width={192}
              height={192}
              className="h-48 w-48 object-contain"
            />
          )}
          <div className="text-center sm:text-left">
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              <span className="capitalize">{current.letter} is for </span>
              <span className="capitalize">{current.entry.name}</span>
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-300">
              {formatNumber(current.entry.id)}
            </p>
            <p className="mt-2 flex flex-wrap justify-center gap-1 sm:justify-start">
              {current.entry.types.map((t) => (
                <span
                  key={t}
                  className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${typeBadgeClass(t)}`}
                >
                  {t}
                </span>
              ))}
            </p>
            <button
              type="button"
              onClick={() => {
                setSoundOn(true);
                playCry(current.entry, true);
              }}
              className="mt-4 rounded-full bg-blue-600 px-6 py-2.5 font-bold text-white hover:bg-blue-700"
              aria-label={`Play ${current.entry.name} cry`}
            >
              {playing ? "🔊 Playing…" : "🔊 Play cry"}
            </button>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={goPrevious}
            className="rounded-full border border-blue-300 bg-white px-5 py-2 font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
            aria-label={`Previous letter ${previous.letter} — ${previous.entry.name}`}
          >
            ← {previous.letter} · <span className="capitalize">{previous.entry.name}</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            className="rounded-full border border-blue-300 bg-white px-5 py-2 font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-slate-800"
            aria-label={`Next letter ${next.letter} — ${next.entry.name}`}
          >
            <span className="capitalize">{next.entry.name}</span> · {next.letter} →
          </button>
          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-pressed={soundOn}
            className="rounded-full border border-slate-300 bg-white px-5 py-2 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          >
            {soundOn ? "🔊 Sound on" : "🔇 Sound off"}
          </button>
        </div>
      </section>

      {/* A–Z grid */}
      <section aria-label="Alphabet">
        <p className="text-center text-slate-600 dark:text-slate-300">
          Tap a letter to meet its Pokémon and hear its cry!
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {PICKS.map(({ letter, entry }, i) => {
            const isSelected = i === selected;
            return (
              <button
                key={letter}
                type="button"
                onClick={() => select(i)}
                aria-pressed={isSelected}
                aria-label={`Letter ${letter} — ${entry.name}, play its cry`}
                className={`flex flex-col items-center rounded-xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-slate-900 ${
                  isSelected
                    ? "border-blue-600 ring-2 ring-blue-600 dark:border-blue-400 dark:ring-blue-400"
                    : "border-slate-200 dark:border-slate-700"
                }`}
              >
                <span className="text-4xl font-extrabold text-blue-600 dark:text-blue-400">
                  {letter}
                </span>
                {entry.sprites.official && (
                  <img
                    src={entry.sprites.official}
                    alt=""
                    width={120}
                    height={120}
                    loading="lazy"
                    className="mt-1 h-24 w-24 object-contain"
                  />
                )}
                <span className="mt-1 font-bold capitalize text-slate-900 dark:text-white">
                  {entry.name}
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  {formatNumber(entry.id)}
                </span>
                <span className="mt-2 flex flex-wrap justify-center gap-1">
                  {entry.types.map((t) => (
                    <span
                      key={t}
                      className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${typeBadgeClass(t)}`}
                    >
                      {t}
                    </span>
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
