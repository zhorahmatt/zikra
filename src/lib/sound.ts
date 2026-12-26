/**
 * Audio + haptic feedback. Every call respects the user's settings and
 * fails silently where the platform blocks or lacks the capability.
 */
import { getState } from "@/lib/store";

function playAudio(src: string): void {
  if (typeof window === "undefined" || !getState().settings.sound) return;
  try {
    const audio = new Audio(src);
    audio.volume = 0.85;
    audio.play().catch(() => {
      /* autoplay blocked */
    });
  } catch {
    /* audio unsupported */
  }
}

/** Pool of clips picked at random when a single dzikir is completed. */
const CARD_DONE_SOUNDS = ["/masyaallah.mp3", "/alhamdulillah.mp3"];

export function playItemDone(): void {
  playAudio(CARD_DONE_SOUNDS[Math.floor(Math.random() * CARD_DONE_SOUNDS.length)]);
}

/** Always "Alhamdulillah" — when a whole session is complete. */
export function playSessionDone(): void {
  playAudio("/alhamdulillah.mp3");
}

let audioCtx: AudioContext | null = null;

/** A soft wooden-bead tick, synthesised so it needs no asset and has no latency. */
export function playTick(accent = false): void {
  if (typeof window === "undefined" || !getState().settings.tapSound) return;
  try {
    audioCtx ??= new AudioContext();
    const ctx = audioCtx;
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(accent ? 920 : 640, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 520 : 300, now + 0.06);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } catch {
    /* Web Audio unavailable */
  }
}

export function haptic(pattern: number | number[] = 10): void {
  if (typeof navigator === "undefined" || !getState().settings.haptics) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* unsupported */
  }
}
