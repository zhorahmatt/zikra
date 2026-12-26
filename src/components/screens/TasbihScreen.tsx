"use client";

import { useRef } from "react";
import gsap from "gsap";
import Icon from "@/components/ui/Icon";
import Segmented from "@/components/ui/Segmented";
import ScreenHeader from "@/components/ui/ScreenHeader";
import { announceBadges } from "@/components/ui/BadgeToast";
import { prefersReducedMotion } from "@/components/motion/MotionProvider";
import { usePageMotion } from "@/components/motion/usePageMotion";
import { celebrateItem } from "@/lib/celebrate";
import { useNow } from "@/lib/clock";
import { haptic, playTick } from "@/lib/sound";
import { setTasbih, tasbihTap, tasbihUndo, useAppState } from "@/lib/store";
import { dateKey } from "@/lib/time";

const PRESETS = [
  { id: "subhanallah", latin: "Subhanallah", arabic: "سُبْحَانَ اللَّهِ", meaning: "Maha Suci Allah" },
  { id: "alhamdulillah", latin: "Alhamdulillah", arabic: "الْحَمْدُ لِلَّهِ", meaning: "Segala puji bagi Allah" },
  { id: "allahuakbar", latin: "Allahu Akbar", arabic: "اللَّهُ أَكْبَرُ", meaning: "Allah Maha Besar" },
  { id: "tahlil", latin: "La ilaha illallah", arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ", meaning: "Tiada tuhan selain Allah" },
  { id: "istighfar", latin: "Astaghfirullah", arabic: "أَسْتَغْفِرُ اللَّهَ", meaning: "Aku memohon ampun kepada Allah" },
] as const;

const TARGETS = [
  { value: 33, label: "33" },
  { value: 99, label: "99" },
  { value: 100, label: "100" },
  { value: 0, label: "Bebas" },
];

const BEADS = 33;
const SIZE = 300;
const CENTER = SIZE / 2;
const RING = 132;

export default function TasbihScreen() {
  const scope = useRef<HTMLElement>(null);
  const padRef = useRef<HTMLButtonElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const rippleRef = useRef<HTMLSpanElement>(null);
  usePageMotion(scope);

  const state = useAppState();
  const now = useNow();
  const { tasbih } = state;
  const preset = PRESETS.find((p) => p.id === tasbih.presetId) ?? PRESETS[0];
  const todayTaps = now ? (state.days[dateKey(now)]?.taps ?? 0) : 0;

  // 33 beads; on longer targets they fill once per 33 counts, like a real strand.
  const lit = tasbih.count === 0 ? 0 : ((tasbih.count - 1) % BEADS) + 1;

  const tap = () => {
    const result = tasbihTap();
    haptic(result.roundDone ? [14, 50, 22] : 8);
    playTick(result.roundDone);
    announceBadges(result.newBadges);
    if (result.roundDone) celebrateItem(padRef.current);

    if (prefersReducedMotion()) return;
    gsap.fromTo(padRef.current, { scale: 0.965 }, { scale: 1, duration: 0.6, ease: "power3.out", overwrite: true });
    gsap.fromTo(numberRef.current, { yPercent: 22, opacity: 0.25 }, { yPercent: 0, opacity: 1, duration: 0.42, ease: "power3.out", overwrite: true });
    gsap.fromTo(rippleRef.current, { scale: 1, opacity: 0.6 }, { scale: 1.22, opacity: 0, duration: 0.8, ease: "power2.out", overwrite: true });
  };

  const reset = () => {
    setTasbih({ count: 0 });
    haptic(20);
  };

  return (
    <main ref={scope} style={{ paddingBottom: "var(--tabbar-space)" }}>
      <ScreenHeader
        eyebrow="Tasbih digital"
        title="Hitung dzikirmu"
        action={
          <div className="flex gap-2 pb-1">
            <button type="button" className="icon-btn disabled:opacity-35" onClick={tasbihUndo} disabled={tasbih.count === 0} aria-label="Kurangi satu hitungan">
              <Icon name="arrow-left" size={20} />
            </button>
            <button type="button" className="icon-btn disabled:opacity-35" onClick={reset} disabled={tasbih.count === 0} aria-label="Ulangi hitungan dari nol">
              <Icon name="restart" size={22} />
            </button>
          </div>
        }
      />

      {/* Preset picker */}
      <div className="hide-scrollbar flex gap-2 overflow-x-auto px-5 pb-1" data-reveal="fade-up" data-reveal-delay="0.1" role="group" aria-label="Pilih bacaan">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === preset.id}
            onClick={() => setTasbih({ presetId: p.id, count: 0 })}
            className={`chip min-h-10 px-4 text-[0.8125rem] transition-colors duration-300 ${
              p.id === preset.id ? "bg-brand text-on-brand" : "border border-line bg-card text-ink-2"
            }`}
          >
            {p.latin}
          </button>
        ))}
      </div>

      <div className="px-5 pt-6 text-center" data-reveal="fade-up" data-reveal-delay="0.18">
        <p className="arabic-inline text-[2.375rem] leading-[1.7] text-ink" lang="ar">
          {preset.arabic}
        </p>
        <p className="text-sm text-ink-3">{preset.meaning}</p>
      </div>

      {/* The pad: the whole circle is the button */}
      <div className="mt-5 grid place-items-center px-5" data-reveal="scale" data-reveal-delay="0.26">
        <div className="relative" style={{ width: "min(100%, 19.5rem)", aspectRatio: "1" }}>
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            {Array.from({ length: BEADS }, (_, i) => {
              const angle = (i / BEADS) * Math.PI * 2 - Math.PI / 2;
              const on = i < lit;
              return (
                <circle
                  key={i}
                  className="bead"
                  data-on={on}
                  data-head={on && i === lit - 1}
                  cx={CENTER + Math.cos(angle) * RING}
                  cy={CENTER + Math.sin(angle) * RING}
                  r={on && i === lit - 1 ? 7.5 : 5.5}
                />
              );
            })}
          </svg>

          <button
            ref={padRef}
            type="button"
            onClick={tap}
            className="count-btn absolute inset-[12.5%]"
            style={{ boxShadow: "var(--shadow-float)" }}
            aria-label={`Hitung ${preset.latin}. Sekarang ${tasbih.count}${tasbih.target ? ` dari ${tasbih.target}` : ""}`}
          >
            <span ref={rippleRef} className="count-ripple" aria-hidden="true" />
            <span className="flex flex-col items-center">
              <span ref={numberRef} className="font-display tabular block text-[5rem] font-medium leading-none">
                {tasbih.count}
              </span>
              <span className="mt-2 text-sm font-bold opacity-80">
                {tasbih.target ? `dari ${tasbih.target}` : "ketuk untuk menghitung"}
              </span>
            </span>
          </button>
        </div>
        <p className="sr-only-live" role="status" aria-live="polite">
          {tasbih.count}
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-4 px-5" data-reveal="fade-up" data-reveal-delay="0.34">
        <Segmented value={tasbih.target} options={TARGETS} onChange={(target) => setTasbih({ target, count: 0 })} label="Target hitungan" />

        <div className="grid grid-cols-2 gap-3">
          <div className="card px-4 py-4">
            <p className="font-display tabular text-[1.75rem] font-semibold leading-none text-ink">{tasbih.rounds}</p>
            <p className="mt-1.5 text-xs font-bold text-ink-3">putaran selesai</p>
          </div>
          <div className="card px-4 py-4">
            <p className="font-display tabular text-[1.75rem] font-semibold leading-none text-ink">{todayTaps}</p>
            <p className="mt-1.5 text-xs font-bold text-ink-3">hitungan hari ini</p>
          </div>
        </div>
      </div>
    </main>
  );
}
