"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Icon from "@/components/ui/Icon";
import ShareActions from "@/components/ui/ShareActions";
import { getBadge, type BadgeId } from "@/lib/badges";
import { prefersReducedMotion, useLenis } from "@/components/motion/MotionProvider";

/** The "Alhamdulillah" moment after the last dzikir of a session, in the reading's own colour. */
export default function CompletionOverlay({
  title,
  sharePath,
  accent,
  itemCount,
  streak,
  badges,
  onClose,
}: {
  title: string;
  /** Path of the reading, for the share buttons. */
  sharePath: string;
  accent?: string;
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
      data-accent={accent}
      className="on-fill fixed inset-0 z-50 overflow-y-auto text-white outline-none"
      style={{ background: "var(--fill)" }}
      data-lenis-prevent
    >
      <div className="app-column flex min-h-dvh flex-col items-center justify-center px-6 py-10 text-center">
        <span data-c="mark" className="mark-edge grid h-24 w-24 place-items-center rounded-[30%] bg-white text-[color:var(--fill)]">
          <Icon name="check-line" size={52} />
        </span>

        <p data-c="item" className="mt-8 text-base font-semibold text-white/90">
          {title} selesai
        </p>
        <h2 id="completion-title" className="font-display mt-1 text-[clamp(2.25rem,11.5vw,3.25rem)] leading-none" aria-label="Alhamdulillah">
          <span className="motion-word-mask" aria-hidden="true">
            <span data-c="word" className="motion-word">
              Alhamdulillah
            </span>
          </span>
        </h2>
        <p data-c="item" className="mt-4 max-w-[18rem] text-base leading-snug text-white/90">
          Semoga Allah menerima dzikirmu hari ini dan menjaga hatimu tetap tenang.
        </p>

        <div data-c="item" className="mt-7 grid w-full max-w-sm grid-cols-2 gap-3">
          <div className="rounded-[1.25rem] bg-black/15 px-4 py-5">
            <Icon name="fire" size={30} className="mx-auto text-[#ffc857]" />
            <p className="font-display tabular mt-2 text-[2.25rem] leading-none">{streak}</p>
            <p className="mt-1.5 text-[0.875rem] font-medium text-white/90">hari berturut-turut</p>
          </div>
          <div className="rounded-[1.25rem] bg-black/15 px-4 py-5">
            <Icon name="book" size={30} className="mx-auto text-white" />
            <p className="font-display tabular mt-2 text-[2.25rem] leading-none">{itemCount}</p>
            <p className="mt-1.5 text-[0.875rem] font-medium text-white/90">bacaan dituntaskan</p>
          </div>
        </div>

        {badges.length > 0 ? (
          <div data-c="item" className="mt-3 w-full max-w-sm">
            {badges.map((id) => {
              const badge = getBadge(id);
              return (
                <div key={id} className="mt-3 flex items-center gap-3 rounded-[1.25rem] bg-white p-3 text-left">
                  <span className="badge-medal w-12 shrink-0" data-tone={badge.tone}>
                    <Icon name={badge.icon} size={26} />
                  </span>
                  <span>
                    <span className="block text-[0.8125rem] font-bold text-[#c23c0a]">Lencana baru</span>
                    <span className="block text-base font-bold text-[#1f1a3d]">{badge.name}</span>
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        <div data-c="item" className="mt-7 w-full max-w-sm">
          <ShareActions title={title} path={sharePath} tone="light" />
        </div>

        <div data-c="item" className="mt-6 flex w-full max-w-sm flex-col items-center gap-2">
          <Link href="/" className="btn btn-light w-full">
            Kembali ke beranda
            <Icon name="arrow-right" size={20} className="btn-arrow" />
          </Link>
          <button type="button" onClick={onClose} className="min-h-11 px-4 text-[0.9375rem] font-semibold text-white underline underline-offset-4">
            Lihat bacaan lagi
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
