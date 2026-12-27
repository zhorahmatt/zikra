import confetti from "canvas-confetti";

// Celebration that stays in the palette of whichever look is on screen.
const VIVID = ["#19b877", "#ffb224", "#ff7a1a", "#8b7bff", "#55a6ff", "#ff76a6", "#f6b73c"];
const CLASSIC = ["#4a6741", "#c2e4b4", "#2f4a28", "#8fb889", "#f3ead7", "#e88a3c", "#e3a92f"];

const base = () => ({
  colors: document.documentElement.dataset.style === "classic" ? CLASSIC : VIVID,
  disableForReducedMotion: true,
});

function originOf(el?: HTMLElement | null): { x: number; y: number } {
  if (!el) return { x: 0.5, y: 0.7 };
  const rect = el.getBoundingClientRect();
  return {
    x: (rect.left + rect.width / 2) / window.innerWidth,
    y: (rect.top + rect.height / 2) / window.innerHeight,
  };
}

/** A small, quick burst from the control that completed a dzikir. */
export function celebrateItem(originEl?: HTMLElement | null): void {
  confetti({
    ...base(),
    particleCount: 36,
    spread: 62,
    origin: originOf(originEl),
    startVelocity: 26,
    gravity: 1,
    scalar: 0.8,
    ticks: 120,
  });
}

/** Two soft side showers — a whole session or a new badge. */
export function celebrateSession(): void {
  const end = Date.now() + 1400;
  const frame = () => {
    confetti({ ...base(), particleCount: 4, angle: 60, spread: 58, origin: { x: 0, y: 0.72 }, scalar: 0.9 });
    confetti({ ...base(), particleCount: 4, angle: 120, spread: 58, origin: { x: 1, y: 0.72 }, scalar: 0.9 });
    if (Date.now() < end) requestAnimationFrame(frame);
  };
  frame();
}
