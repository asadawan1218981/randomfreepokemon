"use client";

import { useRef, useState } from "react";

export default function CryButton({ cryUrl, name }: { cryUrl: string; name: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  function play() {
    try {
      if (!audioRef.current) {
        audioRef.current = new Audio(cryUrl);
        audioRef.current.addEventListener("ended", () => setPlaying(false));
        audioRef.current.addEventListener("error", () => setPlaying(false));
      }
      const p = audioRef.current.play();
      if (p) {
        setPlaying(true);
        p.catch(() => setPlaying(false));
      }
    } catch {
      setPlaying(false);
    }
  }

  return (
    <button
      type="button"
      onClick={play}
      aria-label={`play ${name}'s cry`}
      className="rounded-full bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-60 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
    >
      {playing ? "♪ playing…" : "▶ play cry"}
    </button>
  );
}
