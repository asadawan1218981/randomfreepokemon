/**
 * Tiny WebAudio sound effects for the Picture Puzzle game.
 *
 * No audio files — every sound is a small oscillator beep built on the
 * fly. The AudioContext is created lazily on first use (always from a
 * user gesture or a game event, never during render), and every call is
 * a no-op when sound is off or the browser has no WebAudio support.
 */

export type PuzzleSoundKind = "correct" | "wrong" | "win" | "click";

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AC) return null;
  if (!audioCtx) audioCtx = new AC();
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

function beep(
  ctx: AudioContext,
  freq: number,
  startAt: number,
  duration: number,
  type: OscillatorType,
  volume: number,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.05);
}

export function playPuzzleSound(
  kind: PuzzleSoundKind,
  enabled: boolean,
): void {
  if (!enabled) return;
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  switch (kind) {
    case "correct":
      // Pleasant two-note chime.
      beep(ctx, 660, now, 0.12, "sine", 0.15);
      beep(ctx, 880, now + 0.12, 0.18, "sine", 0.15);
      break;
    case "wrong":
      // Soft low buzz.
      beep(ctx, 140, now, 0.25, "sawtooth", 0.07);
      break;
    case "win":
      // Short rising arpeggio.
      [523, 659, 784, 1047].forEach((freq, i) =>
        beep(ctx, freq, now + i * 0.13, 0.2, "sine", 0.15),
      );
      break;
    case "click":
      // Tiny blip for taps and buttons.
      beep(ctx, 500, now, 0.06, "sine", 0.08);
      break;
  }
}
