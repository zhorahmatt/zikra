"use client";

import { useRef, type RefObject } from "react";
import gsap from "gsap";
import Icon from "@/components/ui/Icon";
import ProgressRing from "@/components/ui/ProgressRing";
import { prefersReducedMotion } from "@/components/motion/MotionProvider";

interface CounterDockProps {
  index: number;
  total: number;
  title: string;
  count: number;
  target: number;
  done: boolean;
  allDone: boolean;
  onCount: () => void;
  onPrev: () => void;
  onNext: () => void;
  buttonRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Thumb-zone control for the reading screen: one big counter for the dzikir
 * in focus, with previous / next beside it.
 */
export default function CounterDock({
  index,
  total,
  title,
  count,
  target,
  done,
  allDone,
  onCount,
  onPrev,
  onNext,
  buttonRef,
}: CounterDockProps) {
  const rippleRef = useRef<HTMLSpanElement>(null);
  const faceRef = useRef<HTMLSpanElement>(null);
  const repeats = target > 1;

  const press = () => {
    onCount();
    if (prefersReducedMotion()) return;
    gsap.fromTo(buttonRef.current, { scale: 0.93 }, { scale: 1, duration: 0.55, ease: "power3.out", overwrite: true });
    gsap.fromTo(
      rippleRef.current,
      { scale: 1, opacity: 0.75 },
      { scale: 1.55, opacity: 0, duration: 0.75, ease: "power2.out", overwrite: true }
    );
    gsap.fromTo(faceRef.current, { yPercent: 28, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: "power3.out", overwrite: true });
  };

  const hint = allDone
    ? "Semua selesai"
    : done
      ? "Ketuk untuk lanjut"
      : repeats
        ? `Ketuk · ${target - count} lagi`
        : "Ketuk bila selesai";

  return (
    <div className="dock-wrap">
      <div className="dock">
        <div className="min-w-0 pl-1.5">
          <p className="tabular text-[0.6875rem] font-bold uppercase tracking-wider text-ink-3">
            {index + 1} dari {total}
          </p>
          <p className="truncate text-sm font-bold leading-tight text-ink">{title}</p>
          <p className="truncate text-xs text-ink-3">{hint}</p>
        </div>

        <ProgressRing
          value={done ? 1 : repeats ? count / target : 0}
          size={84}
          stroke={5}
          fillClassName="ring-fill"
        >
          <button
            ref={buttonRef}
            type="button"
            onClick={press}
            data-done={done}
            className="count-btn h-[66px] w-[66px]"
            aria-label={
              done
                ? "Lanjut ke dzikir berikutnya"
                : repeats
                  ? `Hitung, ${count} dari ${target}`
                  : "Tandai selesai"
            }
          >
            <span ref={rippleRef} className="count-ripple" aria-hidden="true" />
            <span ref={faceRef} className="grid place-items-center">
              {done ? (
                <Icon name={allDone ? "check-line" : "arrow-right"} size={28} />
              ) : repeats ? (
                <span className="font-display tabular text-[1.75rem] font-semibold leading-none">{count}</span>
              ) : (
                <Icon name="check-line" size={30} />
              )}
            </span>
          </button>
        </ProgressRing>

        <div className="flex items-center justify-end gap-1.5">
          <button type="button" onClick={onPrev} disabled={index === 0} className="icon-btn disabled:opacity-35" aria-label="Dzikir sebelumnya">
            <Icon name="chevron-up" size={20} />
          </button>
          <button type="button" onClick={onNext} disabled={index >= total - 1} className="icon-btn disabled:opacity-35" aria-label="Dzikir berikutnya">
            <Icon name="chevron-down" size={20} />
          </button>
        </div>
      </div>
      <p className="sr-only-live" role="status" aria-live="polite">
        {done ? `${title} selesai` : repeats ? `${count} dari ${target}` : ""}
      </p>
    </div>
  );
}
