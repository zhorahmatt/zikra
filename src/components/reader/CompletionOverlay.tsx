"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/ui/Icon";
import { getBadge, type BadgeId } from "@/lib/badges";
import { prefersReducedMotion, useLenis } from "@/components/motion/MotionProvider";

/** The quiet "Alhamdulillah" moment after the last dzikir of a session. */
export default function CompletionOverlay({
  title,
  itemCount,
  streak,
  badges,
  onClose,
}: {
  title: string;
  itemCount: number;
  streak: number;
  badges: BadgeId[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const getLenis = useLenis();

  useEffect(() => {
    const scroller = getLenis();
    document.documentElement.classList.add("sheet-open");
    scroller?.stop();
    ref.current?.focus({ preventScroll: true });
    return () => {
      document.documentElement.classList.remove("sheet-open");
      scroller?.start();
    };
  }, [getLenis]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.fromTo(ref.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "power2.out" })
        .fromTo("[data-c='mark']", { scale: 0.8, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9 }, 0.1)
        .fromTo("[data-c='word']", { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.07 }, 0.25)
        .fromTo("[data-c='item']", { y: 22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.09 }, 0.55);
    },
    { scope: ref }
  );

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-title"
      tabIndex={-1}
      className="fixed inset-0 z-50 overflow-y-auto bg-bg outline-none"
      data-lenis-prevent
    >
      <div className="app-column flex min-h-dvh flex-col items-center justify-center px-6 py-10 text-center">
        <span data-c="mark" className="grid h-20 w-20 place-items-center rounded-[34%] bg-brand-soft text-brand">
          <Icon name="confetti" size={44} />
        </span>

        <p data-c="item" className="eyebrow mt-7">
          {title} selesai
        </p>
        <h2 id="completion-title" className="font-display mt-2 text-[3rem] font-medium leading-none text-ink" aria-label="Alhamdulillah">
          <span className="motion-word-mask" aria-hidden="true">
            <span data-c="word" className="motion-word">
              Alhamdulillah
            </span>
          </span>
        </h2>
        <p data-c="item" className="mt-4 max-w-[18rem] text-[0.9375rem] leading-relaxed text-ink-2">
          Semoga Allah menerima dzikirmu hari ini dan menjaga hatimu tetap tenang.
        </p>

        <div data-c="item" className="mt-8 grid w-full max-w-sm grid-cols-2 gap-3">
          <div className="card px-4 py-5">
            <Icon name="fire" size={30} className="mx-auto text-ember" />
            <p className="font-display tabular mt-2 text-[2rem] font-semibold leading-none text-ink">{streak}</p>
            <p className="mt-1.5 text-xs font-bold text-ink-3">hari berturut-turut</p>
          </div>
          <div className="card px-4 py-5">
            <Icon name="book" size={30} className="mx-auto text-brand-2" />
            <p className="font-display tabular mt-2 text-[2rem] font-semibold leading-none text-ink">{itemCount}</p>
            <p className="mt-1.5 text-xs font-bold text-ink-3">bacaan dituntaskan</p>
          </div>
        </div>

        {badges.length > 0 ? (
          <div data-c="item" className="mt-3 w-full max-w-sm">
            {badges.map((id) => {
              const badge = getBadge(id);
              return (
                <div key={id} className="card mt-3 flex items-center gap-3 p-3 text-left">
                  <span className="badge-medal w-12 shrink-0" data-tone={badge.tone}>
                    <Icon name={badge.icon} size={26} />
                  </span>
                  <span>
                    <span className="eyebrow block" style={{ color: "var(--ember)" }}>
                      Lencana baru
                    </span>
                    <span className="block text-[0.9375rem] font-bold text-ink">{badge.name}</span>
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        <div data-c="item" className="mt-9 flex w-full max-w-sm flex-col gap-2.5">
          <Link href="/" className="btn btn-primary w-full">
            Kembali ke beranda
            <Icon name="arrow-right" size={20} className="btn-arrow" />
          </Link>
          <button type="button" onClick={onClose} className="btn btn-ghost w-full">
            Lihat bacaan lagi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
