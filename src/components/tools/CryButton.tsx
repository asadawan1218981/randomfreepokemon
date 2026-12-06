"use client";

import { useRef, useState } from "react";

/** Plays a Pokémon cry from its remote cry URL (no download, just audio). */
export default function CryButton({
  cryUrl,
  name,
}: {
  cryUrl: string | null;
  name: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  if (!cryUrl) return null;

  function play() {
    const url = cryUrl;
    if (!url) return;
    if (!audioRef.current) {
      audioRef.current = new Audio(url);
      audioRef.current.addEventListener("ended", () => setPlaying(false));
    }
    audioRef.current.currentTime = 0;
    setPlaying(true);
    void audioRef.current.play().catch(() => setPlaying(false));
  }

  return (
    <button
      type="button"
      onClick={play}
      className="rounded-full border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
      aria-label={`Play ${name} cry`}
    >
      {playing ? "🔊 Playing…" : "🔊 Cry"}
    </button>
  );
}
